"use client";

import type { MediaVariant } from "@/lib/storage/types";

export interface DriveMediaIndex {
  /** Maps key::variant -> Drive file ID */
  variantFileIds: Map<string, string>;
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

/**
 * Searches authorized Google Drive (no hardcoded folder IDs in public code)
 * for `"A WORLD FOR RIVER"` (or fallback `"1 RIVER BIRTHDAY FULL FOLDER"`)
 * and automatically indexes web-optimized + original photo/video files.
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
  let totalFiles = 0;

  const topChildren = await listFolderChildren(rootFolder.id, token);

  // Recursively index 09-Web-Optimized-Cache first so fast WebP / faststart MP4s take priority
  async function walk(folderId: string, prefix: string) {
    const items = await listFolderChildren(folderId, token);
    for (const item of items) {
      if (item.mimeType === FOLDER_MIME) {
        await walk(item.id, `${prefix}${item.name}/`);
      } else {
        totalFiles += 1;
        const lower = item.name.toLowerCase();
        const stem = item.name.replace(/\.[^.]+$/, "");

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
        } else if (lower.endsWith(".mp4") || lower.endsWith(".mov")) {
          // Raw folder fallback mapping
          indexMap.set(`${item.name}::raw`, item.id);
        } else if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png") || lower.endsWith(".webp")) {
          indexMap.set(`${item.name}::raw`, item.id);
        }
      }
    }
  }

  // Prioritize 09-Web-Optimized-Cache, then walk other folders cleanly
  const cacheFolder = topChildren.find((c) => c.name === "09-Web-Optimized-Cache" && c.mimeType === FOLDER_MIME);
  if (cacheFolder) {
    await walk(cacheFolder.id, "09-Web-Optimized-Cache/");
  }

  for (const child of topChildren) {
    if (child.mimeType === FOLDER_MIME && child.id !== cacheFolder?.id && child.name !== "08-Website-Source-Backup") {
      await walk(child.id, `${child.name}/`);
    }
  }

  return {
    variantFileIds: indexMap,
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
    return (
      index.variantFileIds.get(`${key}::full`) ??
      index.variantFileIds.get(`${key}::thumb`) ??
      null
    );
  }
  if (variant === "thumb") {
    return index.variantFileIds.get(`${key}::medium`) ?? null;
  }
  if (variant === "full" || variant === "original") {
    return index.variantFileIds.get(`${key}::medium`) ?? null;
  }
  if (variant === "video") {
    return index.variantFileIds.get(`${key}::video-web`) ?? null;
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
