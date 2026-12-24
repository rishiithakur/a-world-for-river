import { readFile, stat } from "fs/promises";
import path from "path";
import type {
  MediaAssetResult,
  MediaStorageAdapter,
  MediaVariant,
  ResolvedMediaFile
} from "./types";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".tiff": "image/tiff",
  ".tif": "image/tiff",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4"
};

interface ManifestPhotoItem {
  id: string;
  mediaKey: string;
  originalExt?: string;
  sourceRelPath?: string;
}

interface ManifestVideoItem {
  id: string;
  videoKey: string;
  sourceRelPath?: string;
  webRelPath?: string;
  posterRelPath?: string;
  downloadFilename?: string;
}

const SAFE_KEY_RE = /^[a-zA-Z0-9_-]+$/;

/**
 * Local private-media storage adapter with zero-copy file path resolution for streaming.
 * Files live outside /public inside private-media/ and source folders, delivered ONLY
 * through the session-authenticated /api/media route.
 */
export class LocalMediaStorageAdapter implements MediaStorageAdapter {
  private readonly projectRoot: string;
  private readonly privateRoot: string;

  constructor(privateDir = path.join(process.cwd(), "private-media")) {
    this.privateRoot = path.resolve(privateDir);
    this.projectRoot = path.resolve(this.privateRoot, "..");
  }

  private async loadJsonSafe<T>(relPath: string): Promise<T | null> {
    try {
      const raw = await readFile(path.join(this.privateRoot, relPath), "utf8");
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  private async statIfExists(filePath: string): Promise<number | null> {
    try {
      const info = await stat(filePath);
      return info.isFile() ? info.size : null;
    } catch {
      return null;
    }
  }

  private async resolveCandidatePaths(
    mediaKey: string,
    variant: MediaVariant
  ): Promise<{ candidates: string[]; downloadFilename?: string }> {
    const cleanKey = path.basename(mediaKey);
    if (!SAFE_KEY_RE.test(cleanKey)) {
      return { candidates: [] };
    }

    if (variant === "video-poster") {
      return {
        candidates: [
          path.join(this.privateRoot, "video-posters", `${cleanKey}.jpg`),
          path.join(this.privateRoot, "video-posters", `${cleanKey}.webp`)
        ]
      };
    }

    if (variant === "video-web" || variant === "video") {
      const vManifest = await this.loadJsonSafe<{ items?: ManifestVideoItem[] }>("video-manifest.json");
      const videoItem = vManifest?.items?.find(
        (v) => v.videoKey === cleanKey || v.id === cleanKey
      );
      const candidates: string[] = [];

      if (variant === "video-web") {
        if (videoItem?.webRelPath) {
          candidates.push(path.join(this.privateRoot, videoItem.webRelPath));
        }
        candidates.push(path.join(this.privateRoot, "video-web", `${cleanKey}.mp4`));
        if (videoItem?.sourceRelPath) {
          candidates.push(path.join(this.projectRoot, videoItem.sourceRelPath));
        }
      } else {
        if (videoItem?.sourceRelPath) {
          candidates.push(path.join(this.projectRoot, videoItem.sourceRelPath));
        }
        if (videoItem?.webRelPath) {
          candidates.push(path.join(this.privateRoot, videoItem.webRelPath));
        }
        candidates.push(
          path.join(this.privateRoot, "video", `${cleanKey}.mp4`),
          path.join(this.privateRoot, "video", `${cleanKey}.mov`),
          path.join(this.privateRoot, "video", `${cleanKey}.webm`),
          path.join(this.privateRoot, "video-web", `${cleanKey}.mp4`)
        );
      }

      return {
        candidates,
        downloadFilename: videoItem?.downloadFilename
      };
    }

    if (variant === "audio") {
      return {
        candidates: [
          path.join(this.privateRoot, "audio", `${cleanKey}.mp3`),
          path.join(this.privateRoot, "audio", `${cleanKey}.m4a`)
        ]
      };
    }

    if (variant === "original") {
      const pManifest = await this.loadJsonSafe<{ items?: ManifestPhotoItem[] }>("media-manifest.json");
      const photoItem = pManifest?.items?.find(
        (p) => p.mediaKey === cleanKey || p.id === cleanKey
      );
      const vManifest = await this.loadJsonSafe<{ items?: ManifestVideoItem[] }>("video-manifest.json");
      const videoItem = vManifest?.items?.find(
        (v) => v.videoKey === cleanKey || v.id === cleanKey
      );

      const candidates: string[] = [];
      if (videoItem?.sourceRelPath) {
        candidates.push(path.join(this.projectRoot, videoItem.sourceRelPath));
      }
      if (photoItem?.sourceRelPath) {
        candidates.push(path.join(this.projectRoot, photoItem.sourceRelPath));
      }
      candidates.push(
        path.join(this.privateRoot, "original", `${cleanKey}.png`),
        path.join(this.privateRoot, "original", `${cleanKey}.jpg`),
        path.join(this.privateRoot, "original", `${cleanKey}.jpeg`),
        path.join(this.privateRoot, "original", `${cleanKey}.webp`),
        path.join(this.privateRoot, "optimized", "full", `${cleanKey}.webp`)
      );
      return {
        candidates,
        downloadFilename: videoItem?.downloadFilename
      };
    }

    return {
      candidates: [
        path.join(this.privateRoot, "optimized", variant, `${cleanKey}.webp`),
        path.join(this.privateRoot, "optimized", "full", `${cleanKey}.webp`),
        path.join(this.privateRoot, "optimized", "medium", `${cleanKey}.webp`)
      ]
    };
  }

  async resolveMediaFile(
    mediaKey: string,
    variant: MediaVariant = "medium"
  ): Promise<ResolvedMediaFile | null> {
    const { candidates, downloadFilename } = await this.resolveCandidatePaths(mediaKey, variant);
    const seen = new Set<string>();

    for (const candidate of candidates) {
      const resolved = path.resolve(candidate);
      if (seen.has(resolved)) continue;
      seen.add(resolved);

      // Security: stay strictly within projectRoot
      if (resolved !== this.projectRoot && !resolved.startsWith(this.projectRoot + path.sep)) {
        continue;
      }

      const size = await this.statIfExists(resolved);
      if (size !== null) {
        const ext = path.extname(resolved).toLowerCase();
        return {
          filePath: resolved,
          contentType: CONTENT_TYPES[ext] ?? "application/octet-stream",
          size,
          downloadFilename: downloadFilename ?? path.basename(resolved)
        };
      }
    }
    return null;
  }

  async getMedia(mediaKey: string, variant: MediaVariant = "medium"): Promise<MediaAssetResult | null> {
    const resolved = await this.resolveMediaFile(mediaKey, variant);
    if (!resolved) return null;
    try {
      const buffer = await readFile(resolved.filePath);
      return { buffer, contentType: resolved.contentType };
    } catch {
      return null;
    }
  }
}
