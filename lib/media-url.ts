import type { MediaVariant } from "@/lib/storage/types";
import { drivePhotoFileIds, driveVideoFileIds } from "@/config/drive-media-ids";

export const IS_STATIC_PREVIEW = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "true";

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");

/**
 * Prepends the configured repository basePath (e.g. `/a-world-for-river` on GitHub Pages)
 * to public static asset paths like `/decorative/...` or `/audio/...`.
 */
export function withBasePath(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  if (!BASE_PATH || assetPath.startsWith(`${BASE_PATH}/`)) return assetPath;
  const normalized = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return `${BASE_PATH}${normalized}`;
}

export function hasDirectDriveMedia(key: string): boolean {
  return Boolean(drivePhotoFileIds[key] || driveVideoFileIds[key]);
}

export function getDirectDriveImageUrl(key: string, variant: MediaVariant = "medium"): string | null {
  const fileId = drivePhotoFileIds[key];
  if (!fileId) return null;
  const widthMap: Record<string, number> = {
    thumb: 420,
    medium: 1200,
    full: 2048,
    original: 3000
  };
  const width = widthMap[variant] ?? 1200;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w${width}`;
}

export function getDirectDriveVideoPosterUrl(key: string): string | null {
  const fileId = driveVideoFileIds[key];
  if (!fileId) return null;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w1200`;
}

export function getDirectDriveVideoStreamUrl(key: string): string | null {
  const fileId = driveVideoFileIds[key];
  if (!fileId) return null;
  return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`;
}

export function getDirectDriveVideoPreviewUrl(key: string): string | null {
  const fileId = driveVideoFileIds[key];
  if (!fileId) return null;
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
}

/**
 * Resolves media through the session-authenticated `/api/media` gateway in Node server mode,
 * or directly through Drive media URLs in static GitHub Pages mode when downloaded individually.
 */
export function getMediaUrl(
  key: string,
  variant: MediaVariant,
  options?: { download?: boolean; filename?: string }
): string {
  if (IS_STATIC_PREVIEW) {
    if (variant === "video" || variant === "video-web" || (variant === "original" && driveVideoFileIds[key])) {
      return getDirectDriveVideoStreamUrl(key) ?? "";
    }
    if (variant === "video-poster") {
      return getDirectDriveVideoPosterUrl(key) ?? "";
    }
    return getDirectDriveImageUrl(key, variant) ?? "";
  }

  const params = new URLSearchParams({
    key,
    variant
  });
  if (options?.download) {
    params.set("download", "1");
    if (options.filename) {
      params.set("filename", options.filename);
    }
  }
  return `${API_BASE}${BASE_PATH}/api/media?${params.toString()}`;
}
