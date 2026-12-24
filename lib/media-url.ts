import type { MediaVariant } from "@/lib/storage/types";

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

/**
 * Always resolves media through the session-authenticated `/api/media` gateway.
 * Direct storage/CDN/Drive URLs are NEVER exposed to client JavaScript.
 */
export function getMediaUrl(
  key: string,
  variant: MediaVariant,
  options?: { download?: boolean; filename?: string }
): string {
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
