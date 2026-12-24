"use client";

import type { MediaVariant } from "@/lib/storage/types";
import type { ReconciledManifest } from "@/lib/storage/browser-gdrive";

export interface LocalMediaIndex {
  variantFiles: Map<string, File>;
  filenameFiles: Map<string, File>;
  manifest: ReconciledManifest | null;
  discoveredFiles: number;
  folderName: string;
}

interface DirectoryHandleLike {
  name: string;
  kind: "directory" | "file";
  values?: () => AsyncIterable<DirectoryHandleLike | FileHandleLike>;
}

interface FileHandleLike {
  name: string;
  kind: "file";
  getFile: () => Promise<File>;
}

/**
 * Indexes a user-selected local backup folder (`A WORLD FOR RIVER`, `private-media`,
 * or `1 RIVER BRITHDAY FRAMES`) purely inside browser memory (`File` / `Blob` objects).
 * Zero files are uploaded anywhere. Resolves optimized WebPs & MP4s first, falling
 * back via reconciled-media-manifest.json to organized (01..07) and original raw files.
 */
export async function indexLocalFileEntries(
  entries: Array<{ relPath: string; file: File }>,
  folderName: string
): Promise<LocalMediaIndex> {
  const variantFiles = new Map<string, File>();
  const filenameFiles = new Map<string, File>();

  let reconciledFile: File | null = null;
  let mediaManifestFile: File | null = null;
  let videoManifestFile: File | null = null;

  for (const { relPath, file } of entries) {
    const norm = relPath.replace(/\\/g, "/");
    const lower = file.name.toLowerCase();
    const stem = file.name.replace(/\.[^.]+$/, "");

    if (lower === "reconciled-media-manifest.json") {
      reconciledFile = file;
    } else if (lower === "video-manifest.json") {
      videoManifestFile = file;
    } else if (lower === "media-manifest.json" && (norm.includes("09-Web-Optimized-Cache") || !mediaManifestFile)) {
      mediaManifestFile = file;
    }

    if (norm.includes("/optimized/thumb/") || norm.startsWith("optimized/thumb/")) {
      variantFiles.set(`${stem}::thumb`, file);
    } else if (norm.includes("/optimized/medium/") || norm.startsWith("optimized/medium/")) {
      variantFiles.set(`${stem}::medium`, file);
    } else if (norm.includes("/optimized/full/") || norm.startsWith("optimized/full/")) {
      variantFiles.set(`${stem}::full`, file);
    } else if (norm.includes("/video-posters/") || norm.startsWith("video-posters/")) {
      variantFiles.set(`${stem}::video-poster`, file);
    } else if (norm.includes("/video-web/") || norm.startsWith("video-web/")) {
      variantFiles.set(`${stem}::video-web`, file);
    } else if (!norm.includes("/08-Website-Source-Backup/")) {
      if (!filenameFiles.has(lower)) {
        filenameFiles.set(lower, file);
      }
    }
  }

  let manifest: ReconciledManifest | null = null;
  if (reconciledFile) {
    try {
      manifest = JSON.parse(await reconciledFile.text()) as ReconciledManifest;
    } catch {
      manifest = null;
    }
  }
  if (!manifest && (mediaManifestFile || videoManifestFile)) {
    try {
      const pm = mediaManifestFile ? JSON.parse(await mediaManifestFile.text()) : { items: [] };
      const vm = videoManifestFile ? JSON.parse(await videoManifestFile.text()) : { items: [] };
      const photos: NonNullable<ReconciledManifest["photos"]> = {};
      const videos: NonNullable<ReconciledManifest["videos"]> = {};
      for (const p of pm.items ?? []) {
        if (!p.mediaKey) continue;
        const src = String(p.sourceRelPath ?? "").split(/[\\/]/).pop() ?? "";
        photos[p.mediaKey] = {
          mediaKey: p.mediaKey,
          optimizedBasename: `${p.mediaKey}.webp`,
          sourceFilename: src || undefined
        };
      }
      for (const v of vm.items ?? []) {
        if (!v.videoKey) continue;
        const src = String(v.sourceRelPath ?? "").split(/[\\/]/).pop() ?? "";
        videos[v.videoKey] = {
          videoKey: v.videoKey,
          webFilename: `${v.videoKey}.mp4`,
          posterFilename: `${v.videoKey}.jpg`,
          sourceFilename: src || undefined
        };
      }
      manifest = { photos, videos };
    } catch {
      manifest = null;
    }
  }

  return {
    variantFiles,
    filenameFiles,
    manifest,
    discoveredFiles: entries.length,
    folderName
  };
}

export async function readDirectoryPickerEntries(dirHandle: unknown): Promise<{
  entries: Array<{ relPath: string; file: File }>;
  folderName: string;
}> {
  const root = dirHandle as DirectoryHandleLike;
  const collected: Array<{ relPath: string; file: File }> = [];

  async function walk(handle: DirectoryHandleLike, prefix: string, depth = 0) {
    if (depth > 6 || !handle.values) return;
    for await (const entry of handle.values()) {
      if (entry.kind === "directory") {
        if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".next" || entry.name === "08-Website-Source-Backup") {
          continue;
        }
        await walk(entry as DirectoryHandleLike, `${prefix}${entry.name}/`, depth + 1);
      } else if (entry.kind === "file") {
        const fh = entry as FileHandleLike;
        const lower = fh.name.toLowerCase();
        if (
          /\.(webp|jpg|jpeg|png|mp4|mov|webm|json)$/i.test(lower)
        ) {
          const file = await fh.getFile();
          collected.push({ relPath: `${prefix}${fh.name}`, file });
        }
      }
    }
  }

  await walk(root, "");
  return { entries: collected, folderName: root.name || "Local Media Backup" };
}

export function resolveLocalMediaFile(
  index: LocalMediaIndex | null,
  key: string,
  variant: MediaVariant
): File | null {
  if (!index) return null;

  const direct = index.variantFiles.get(`${key}::${variant}`);
  if (direct) return direct;

  if (variant === "medium") {
    const opt =
      index.variantFiles.get(`${key}::full`) ??
      index.variantFiles.get(`${key}::thumb`);
    if (opt) return opt;
  } else if (variant === "thumb") {
    const opt =
      index.variantFiles.get(`${key}::medium`) ??
      index.variantFiles.get(`${key}::full`);
    if (opt) return opt;
  } else if (variant === "full" || variant === "original") {
    const opt =
      index.variantFiles.get(`${key}::medium`) ??
      index.variantFiles.get(`${key}::thumb`);
    if (opt && variant !== "original") return opt;
  } else if (variant === "video") {
    const opt = index.variantFiles.get(`${key}::video-web`);
    if (opt) return opt;
  }

  if (index.manifest) {
    const photoEntry = index.manifest.photos?.[key];
    if (photoEntry && variant !== "video" && variant !== "video-web" && variant !== "video-poster") {
      if (photoEntry.organizedFilename) {
        const f = index.filenameFiles.get(photoEntry.organizedFilename.toLowerCase());
        if (f) return f;
      }
      if (photoEntry.sourceFilename) {
        const f = index.filenameFiles.get(photoEntry.sourceFilename.toLowerCase());
        if (f) return f;
      }
    }

    const videoEntry = index.manifest.videos?.[key];
    if (videoEntry && (variant === "video" || variant === "video-web" || variant === "original")) {
      if (videoEntry.organizedFilename) {
        const f = index.filenameFiles.get(videoEntry.organizedFilename.toLowerCase());
        if (f) return f;
      }
      if (videoEntry.sourceFilename) {
        const f = index.filenameFiles.get(videoEntry.sourceFilename.toLowerCase());
        if (f) return f;
      }
    }
  }

  return null;
}
