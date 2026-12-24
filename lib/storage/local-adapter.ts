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

interface ReconciledManifestFile {
  photos?: Record<string, { organizedRelPath?: string; sourceRelPath?: string }>;
  videos?: Record<string, { organizedRelPath?: string; sourceRelPath?: string }>;
}

const SAFE_KEY_RE = /^[a-zA-Z0-9_-]+$/;

/**
 * Local private-media storage adapter with zero-copy file path resolution for streaming.
 * Resolves from `private-media/` first and falls back seamlessly to sibling `A WORLD FOR RIVER/`
 * (`09-Web-Optimized-Cache` and `01..07` organized folders) plus raw local project sources.
 * Delivered ONLY through the session-authenticated `/api/media` route.
 */
export class LocalMediaStorageAdapter implements MediaStorageAdapter {
  private readonly projectRoot: string;
  private readonly privateRoot: string;
  private readonly driveBackupRoot: string;
  private readonly driveCacheRoot: string;

  constructor(privateDir = path.join(process.cwd(), "private-media")) {
    this.privateRoot = path.resolve(privateDir);
    this.projectRoot = path.resolve(this.privateRoot, "..");
    this.driveBackupRoot = path.resolve(this.projectRoot, "..", "A WORLD FOR RIVER");
    this.driveCacheRoot = path.join(this.driveBackupRoot, "09-Web-Optimized-Cache");
  }

  private async loadJsonSafe<T>(absPath: string): Promise<T | null> {
    try {
      const raw = await readFile(absPath, "utf8");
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

    const reconciled =
      (await this.loadJsonSafe<ReconciledManifestFile>(
        path.join(this.privateRoot, "reconciled-media-manifest.json")
      )) ??
      (await this.loadJsonSafe<ReconciledManifestFile>(
        path.join(this.driveBackupRoot, "reconciled-media-manifest.json")
      ));

    if (variant === "video-poster") {
      return {
        candidates: [
          path.join(this.privateRoot, "video-posters", `${cleanKey}.jpg`),
          path.join(this.privateRoot, "video-posters", `${cleanKey}.webp`),
          path.join(this.driveCacheRoot, "video-posters", `${cleanKey}.jpg`),
          path.join(this.driveCacheRoot, "video-posters", `${cleanKey}.webp`)
        ]
      };
    }

    if (variant === "video-web" || variant === "video") {
      const vManifest =
        (await this.loadJsonSafe<{ items?: ManifestVideoItem[] }>(
          path.join(this.privateRoot, "video-manifest.json")
        )) ??
        (await this.loadJsonSafe<{ items?: ManifestVideoItem[] }>(
          path.join(this.driveCacheRoot, "video-manifest.json")
        ));
      const videoItem = vManifest?.items?.find(
        (v) => v.videoKey === cleanKey || v.id === cleanKey
      );
      const recVideo = reconciled?.videos?.[cleanKey];
      const candidates: string[] = [];

      if (variant === "video-web") {
        if (videoItem?.webRelPath) {
          candidates.push(path.join(this.privateRoot, videoItem.webRelPath));
          candidates.push(path.join(this.driveCacheRoot, videoItem.webRelPath));
        }
        candidates.push(
          path.join(this.privateRoot, "video-web", `${cleanKey}.mp4`),
          path.join(this.driveCacheRoot, "video-web", `${cleanKey}.mp4`)
        );
        if (recVideo?.organizedRelPath) {
          candidates.push(path.join(this.driveBackupRoot, recVideo.organizedRelPath));
        }
        if (videoItem?.sourceRelPath) {
          candidates.push(path.join(this.projectRoot, videoItem.sourceRelPath));
        }
      } else {
        if (videoItem?.sourceRelPath) {
          candidates.push(path.join(this.projectRoot, videoItem.sourceRelPath));
        }
        if (recVideo?.organizedRelPath) {
          candidates.push(path.join(this.driveBackupRoot, recVideo.organizedRelPath));
        }
        if (videoItem?.webRelPath) {
          candidates.push(path.join(this.privateRoot, videoItem.webRelPath));
          candidates.push(path.join(this.driveCacheRoot, videoItem.webRelPath));
        }
        candidates.push(
          path.join(this.privateRoot, "video", `${cleanKey}.mp4`),
          path.join(this.privateRoot, "video", `${cleanKey}.mov`),
          path.join(this.privateRoot, "video", `${cleanKey}.webm`),
          path.join(this.privateRoot, "video-web", `${cleanKey}.mp4`),
          path.join(this.driveCacheRoot, "video-web", `${cleanKey}.mp4`)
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

    const pManifest =
      (await this.loadJsonSafe<{ items?: ManifestPhotoItem[] }>(
        path.join(this.privateRoot, "media-manifest.json")
      )) ??
      (await this.loadJsonSafe<{ items?: ManifestPhotoItem[] }>(
        path.join(this.driveCacheRoot, "media-manifest.json")
      ));
    const photoItem = pManifest?.items?.find(
      (p) => p.mediaKey === cleanKey || p.id === cleanKey
    );
    const recPhoto = reconciled?.photos?.[cleanKey];

    if (variant === "original") {
      const vManifest =
        (await this.loadJsonSafe<{ items?: ManifestVideoItem[] }>(
          path.join(this.privateRoot, "video-manifest.json")
        )) ??
        (await this.loadJsonSafe<{ items?: ManifestVideoItem[] }>(
          path.join(this.driveCacheRoot, "video-manifest.json")
        ));
      const videoItem = vManifest?.items?.find(
        (v) => v.videoKey === cleanKey || v.id === cleanKey
      );
      const recVideo = reconciled?.videos?.[cleanKey];

      const candidates: string[] = [];
      if (videoItem?.sourceRelPath) candidates.push(path.join(this.projectRoot, videoItem.sourceRelPath));
      if (recVideo?.organizedRelPath) candidates.push(path.join(this.driveBackupRoot, recVideo.organizedRelPath));
      if (photoItem?.sourceRelPath) candidates.push(path.join(this.projectRoot, photoItem.sourceRelPath));
      if (recPhoto?.organizedRelPath) candidates.push(path.join(this.driveBackupRoot, recPhoto.organizedRelPath));

      candidates.push(
        path.join(this.privateRoot, "original", `${cleanKey}.png`),
        path.join(this.privateRoot, "original", `${cleanKey}.jpg`),
        path.join(this.privateRoot, "original", `${cleanKey}.jpeg`),
        path.join(this.privateRoot, "original", `${cleanKey}.webp`),
        path.join(this.privateRoot, "optimized", "full", `${cleanKey}.webp`),
        path.join(this.driveCacheRoot, "optimized", "full", `${cleanKey}.webp`)
      );
      return {
        candidates,
        downloadFilename: videoItem?.downloadFilename
      };
    }

    const candidates = [
      path.join(this.privateRoot, "optimized", variant, `${cleanKey}.webp`),
      path.join(this.privateRoot, "optimized", "full", `${cleanKey}.webp`),
      path.join(this.privateRoot, "optimized", "medium", `${cleanKey}.webp`),
      path.join(this.driveCacheRoot, "optimized", variant, `${cleanKey}.webp`),
      path.join(this.driveCacheRoot, "optimized", "full", `${cleanKey}.webp`),
      path.join(this.driveCacheRoot, "optimized", "medium", `${cleanKey}.webp`)
    ];
    if (recPhoto?.organizedRelPath) {
      candidates.push(path.join(this.driveBackupRoot, recPhoto.organizedRelPath));
    }
    if (photoItem?.sourceRelPath) {
      candidates.push(path.join(this.projectRoot, photoItem.sourceRelPath));
    }
    return { candidates };
  }

  private isWithinAllowedRoots(resolved: string): boolean {
    const roots = [this.projectRoot, this.driveBackupRoot];
    return roots.some((root) => resolved === root || resolved.startsWith(root + path.sep));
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

      if (!this.isWithinAllowedRoots(resolved)) {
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
