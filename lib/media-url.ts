import type { MediaVariant } from "@/lib/storage/types";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");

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
  return `${API_BASE}/api/media?${params.toString()}`;
}
