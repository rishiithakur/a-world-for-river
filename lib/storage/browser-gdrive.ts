"use client";

import type { MediaVariant } from "@/lib/storage/types";

export interface ReconciledPhotoEntry {
  mediaKey: string;
  optimizedBasename?: string;
  organizedFilename?: string;
  sourceFilename?: string;
}

export interface ReconciledVideoEntry {
  videoKey: string;
  webFilename?: string;
  posterFilename?: string;
  organizedFilename?: string;
  sourceFilename?: string;
}

export interface ReconciledManifest {
  photos?: Record<string, ReconciledPhotoEntry>;
  videos?: Record<string, ReconciledVideoEntry>;
}

export interface DriveMediaIndex {
  /** Maps key::variant -> Drive file ID */
  variantFileIds: Map<string, string>;
  /** Maps lowercased filename (organized OR original source) -> Drive file ID */
  filenameIds: Map<string, string>;
  /** Reconciled manifest loaded straight from Drive at runtime (never hardcoded in repo) */
  manifest: ReconciledManifest | null;
  /** Total discovered media files */
  discoveredFiles: number;
  folderName: string;
}

interface DriveApiFile {
  id: string;
  name: string;
  mimeType: string;
}

const DRIVE_API = "https://www.googleapis.com/drive/v3/files";
const FOLDER_MIME = "application/vnd.google-apps.folder";

async function driveJson<T>(url: string, token: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    throw new Error(`Drive API error (${res.status})`);
  }
  return (await res.json()) as T;
}

async function listFolderChildren(folderId: string, token: string): Promise<DriveApiFile[]> {
  const files: DriveApiFile[] = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false`,
      fields: "nextPageToken,files(id,name,mimeType)",
      pageSize: "500"
    });
    if (pageToken) params.set("pageToken", pageToken);
    const data = await driveJson<{ nextPageToken?: string; files?: DriveApiFile[] }>(
      `${DRIVE_API}?${params.toString()}`,
      token
    );
    if (data.files) files.push(...data.files);
    pageToken = data.nextPageToken ?? "";
  } while (pageToken);
  return files;
}

function buildManifestFromCacheFiles(
  photoItems: Array<{ mediaKey?: string; sourceRelPath?: string }> = [],
  videoItems: Array<{ videoKey?: string; sourceRelPath?: string }> = []
): ReconciledManifest {
  const photos: Record<string, ReconciledPhotoEntry> = {};
  const videos: Record<string, ReconciledVideoEntry> = {};
  for (const p of photoItems) {
    if (!p.mediaKey) continue;
    const rawName = (p.sourceRelPath ?? "").split(/[\\/]/).pop() ?? "";
    photos[p.mediaKey] = {
      mediaKey: p.mediaKey,
      optimizedBasename: `${p.mediaKey}.webp`,
      sourceFilename: rawName || undefined
    };
  }
  for (const v of videoItems) {
    if (!v.videoKey) continue;
    const rawName = (v.sourceRelPath ?? "").split(/[\\/]/).pop() ?? "";
    videos[v.videoKey] = {
      videoKey: v.videoKey,
      webFilename: `${v.videoKey}.mp4`,
      posterFilename: `${v.videoKey}.jpg`,
      sourceFilename: rawName || undefined
    };
  }
  return { photos, videos };
}

/**
 * Searches authorized Google Drive (no hardcoded folder IDs in public code)
 * for `"A WORLD FOR RIVER"` (or `"1 RIVER BIRTHDAY FULL FOLDER"`) and automatically
 * indexes web-optimized cache, organized folders (01..07), raw source folders,
 * and Drive-resident manifests so partially uploaded libraries still work cleanly.
 */
export async function discoverAuthorizedDriveLibrary(token: string): Promise<DriveMediaIndex> {
  const targetNames = ["A WORLD FOR RIVER", "1 RIVER BIRTHDAY FULL FOLDER"];
  let rootFolder: DriveApiFile | null = null;

  for (const name of targetNames) {
    const q = `name = '${name}' and mimeType = '${FOLDER_MIME}' and trashed = false`;
    const params = new URLSearchParams({
      q,
      fields: "files(id,name,mimeType)",
      pageSize: "10"
    });
    const res = await driveJson<{ files?: DriveApiFile[] }>(`${DRIVE_API}?${params.toString()}`, token);
    if (res.files && res.files.length > 0) {
      rootFolder = res.files[0];
      break;
    }
  }

  if (!rootFolder) {
    throw new Error("Could not find an authorized 'A WORLD FOR RIVER' folder in your Google Drive.");
  }

  const indexMap = new Map<string, string>();
  const filenameIds = new Map<string, string>();
  let totalFiles = 0;

  let reconciledId: string | null = null;
  let cacheMediaManifestId: string | null = null;
  let cacheVideoManifestId: string | null = null;

  async function walk(folderId: string, prefix: string, depth = 0) {
    if (depth > 6) return;
    const items = await listFolderChildren(folderId, token);
    for (const item of items) {
      if (item.mimeType === FOLDER_MIME) {
        if (item.name === "08-Website-Source-Backup") continue;
        await walk(item.id, `${prefix}${item.name}/`, depth + 1);
        continue;
      }

      totalFiles += 1;
      const lower = item.name.toLowerCase();
      const stem = item.name.replace(/\.[^.]+$/, "");

      if (lower === "reconciled-media-manifest.json") {
        reconciledId = item.id;
      } else if (lower === "video-manifest.json") {
        cacheVideoManifestId = item.id;
      } else if (lower === "media-manifest.json" && prefix.includes("09-Web-Optimized-Cache")) {
        cacheMediaManifestId = item.id;
      }

      if (prefix.includes("optimized/thumb/")) {
        indexMap.set(`${stem}::thumb`, item.id);
      } else if (prefix.includes("optimized/medium/")) {
        indexMap.set(`${stem}::medium`, item.id);
      } else if (prefix.includes("optimized/full/")) {
        indexMap.set(`${stem}::full`, item.id);
      } else if (prefix.includes("video-posters/")) {
        indexMap.set(`${stem}::video-poster`, item.id);
      } else if (prefix.includes("video-web/")) {
        indexMap.set(`${stem}::video-web`, item.id);
      } else {
        if (!filenameIds.has(lower)) {
          filenameIds.set(lower, item.id);
        }
      }
    }
  }

  const topChildren = await listFolderChildren(rootFolder.id, token);

  // If user selected parent "1 RIVER BIRTHDAY FULL FOLDER", walk A WORLD FOR RIVER first,
  // then index the original uploaded sibling folders as automatic raw fallbacks.
  const nestedWorld = topChildren.find(
    (c) => c.name === "A WORLD FOR RIVER" && c.mimeType === FOLDER_MIME
  );
  if (nestedWorld) {
    await walk(nestedWorld.id, "A WORLD FOR RIVER/", 0);
  }

  const cacheFolder = topChildren.find(
    (c) => c.name === "09-Web-Optimized-Cache" && c.mimeType === FOLDER_MIME
  );
  if (cacheFolder) {
    await walk(cacheFolder.id, "09-Web-Optimized-Cache/", 1);
  }

  for (const child of topChildren) {
    if (
      child.mimeType === FOLDER_MIME &&
      child.id !== cacheFolder?.id &&
      child.id !== nestedWorld?.id &&
      child.name !== "08-Website-Source-Backup"
    ) {
      await walk(child.id, `${child.name}/`, 1);
    } else if (child.mimeType !== FOLDER_MIME) {
      const lower = child.name.toLowerCase();
      if (lower === "reconciled-media-manifest.json") reconciledId = child.id;
    }
  }

  let manifest: ReconciledManifest | null = null;
  if (reconciledId) {
    try {
      const blob = await fetchAuthorizedDriveBlob(reconciledId, token);
      manifest = JSON.parse(await blob.text()) as ReconciledManifest;
    } catch {
      manifest = null;
    }
  }
  if (!manifest && (cacheMediaManifestId || cacheVideoManifestId)) {
    try {
      const pm = cacheMediaManifestId
        ? JSON.parse(await (await fetchAuthorizedDriveBlob(cacheMediaManifestId, token)).text())
        : { items: [] };
      const vm = cacheVideoManifestId
        ? JSON.parse(await (await fetchAuthorizedDriveBlob(cacheVideoManifestId, token)).text())
        : { items: [] };
      manifest = buildManifestFromCacheFiles(pm.items ?? [], vm.items ?? []);
    } catch {
      manifest = null;
    }
  }

  return {
    variantFileIds: indexMap,
    filenameIds,
    manifest,
    discoveredFiles: totalFiles,
    folderName: rootFolder.name
  };
}

export function resolveDriveFileId(
  index: DriveMediaIndex | null,
  key: string,
  variant: MediaVariant
): string | null {
  if (!index) return null;

  const direct = index.variantFileIds.get(`${key}::${variant}`);
  if (direct) return direct;

  if (variant === "medium") {
    const opt =
      index.variantFileIds.get(`${key}::full`) ??
      index.variantFileIds.get(`${key}::thumb`);
    if (opt) return opt;
  } else if (variant === "thumb") {
    const opt =
      index.variantFileIds.get(`${key}::medium`) ??
      index.variantFileIds.get(`${key}::full`);
    if (opt) return opt;
  } else if (variant === "full" || variant === "original") {
    const opt =
      index.variantFileIds.get(`${key}::medium`) ??
      index.variantFileIds.get(`${key}::thumb`);
    if (opt && variant !== "original") return opt;
  } else if (variant === "video") {
    const opt = index.variantFileIds.get(`${key}::video-web`);
    if (opt) return opt;
  }

  // Fallback via reconciled manifest: resolve organized filename (01..07) OR original raw filename
  if (index.manifest) {
    const photoEntry = index.manifest.photos?.[key];
    if (photoEntry && variant !== "video" && variant !== "video-web" && variant !== "video-poster") {
      if (photoEntry.organizedFilename) {
        const orgId = index.filenameIds.get(photoEntry.organizedFilename.toLowerCase());
        if (orgId) return orgId;
      }
      if (photoEntry.sourceFilename) {
        const rawId = index.filenameIds.get(photoEntry.sourceFilename.toLowerCase());
        if (rawId) return rawId;
      }
    }

    const videoEntry = index.manifest.videos?.[key];
    if (videoEntry && (variant === "video" || variant === "video-web" || variant === "original")) {
      if (videoEntry.organizedFilename) {
        const orgId = index.filenameIds.get(videoEntry.organizedFilename.toLowerCase());
        if (orgId) return orgId;
      }
      if (videoEntry.sourceFilename) {
        const rawId = index.filenameIds.get(videoEntry.sourceFilename.toLowerCase());
        if (rawId) return rawId;
      }
    }
  }

  return null;
}

export async function fetchAuthorizedDriveBlob(
  fileId: string,
  token: string,
  signal?: AbortSignal
): Promise<Blob> {
  const url = `${DRIVE_API}/${encodeURIComponent(fileId)}?alt=media`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal
  });
  if (!res.ok) {
    throw new Error(`Drive download failed (${res.status})`);
  }
  return res.blob();
}
