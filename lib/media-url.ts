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

/**
 * Resolves photographs at crisp high resolution:
 * - `thumb`: 800px (crisp on Retina mobile & heart collage)
 * - `medium`: 1800px (full HD clarity across desktop/tablet/TV grids)
 * - `full` / `original`: `=s0` (uncapped true original resolution from Drive)
 */
export function getDirectDriveImageUrl(key: string, variant: MediaVariant = "medium"): string | null {
  const fileId = drivePhotoFileIds[key];
  if (!fileId) return null;
  if (variant === "full" || variant === "original") {
    return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=s0`;
  }
  const width = variant === "thumb" ? 800 : 1800;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w${width}`;
}

/**
 * Responsive srcSet so phones download optimal fast Retina bytes while desktops/TVs
 * and full-screen viewers seamlessly receive maximum resolution up to `=s0`.
 */
export function getDirectDriveImageSrcSet(key: string): string | undefined {
  const fileId = drivePhotoFileIds[key];
  if (!fileId) return undefined;
  const enc = encodeURIComponent(fileId);
  return [
    `https://lh3.googleusercontent.com/d/${enc}=w600 600w`,
    `https://lh3.googleusercontent.com/d/${enc}=w1200 1200w`,
    `https://lh3.googleusercontent.com/d/${enc}=w2000 2000w`,
    `https://lh3.googleusercontent.com/d/${enc}=s0 3200w`
  ].join(", ");
}

export function getDirectDriveVideoPosterUrl(key: string): string | null {
  const fileId = driveVideoFileIds[key];
  if (!fileId) return null;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w1600`;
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
 * or directly through Drive max-quality media URLs in static GitHub Pages mode.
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
