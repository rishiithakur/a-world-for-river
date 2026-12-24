import type { MediaAssetResult, MediaStorageAdapter, MediaVariant } from "./types";

/**
 * Server-side private remote storage adapter (Google Drive proxy / Cloudflare R2 / S3).
 * Activated when `STORAGE_PROVIDER=remote`.
 *
 * All upstream URLs and bearer credentials stay strictly in server-side
 * environment variables (`PRIVATE_STORAGE_BASE_URL` and `PRIVATE_STORAGE_TOKEN`),
 * and bytes are returned only through `app/api/media/route.ts` after verifying
 * the visitor's HttpOnly JWT session cookie.
 */
export class PrivateRemoteMediaStorageAdapter implements MediaStorageAdapter {
  private readonly baseUrl: string;
  private readonly bearerToken: string;

  constructor() {
    this.baseUrl = (process.env.PRIVATE_STORAGE_BASE_URL ?? "").replace(/\/+$/, "");
    this.bearerToken = process.env.PRIVATE_STORAGE_TOKEN ?? "";
  }

  private resolveObjectPath(mediaKey: string, variant: MediaVariant): string | null {
    if (!this.baseUrl) return null;
    if (variant === "video-poster") {
      return `${this.baseUrl}/video-posters/${encodeURIComponent(mediaKey)}.jpg`;
    }
    if (variant === "video-web" || variant === "video") {
      return `${this.baseUrl}/video-web/${encodeURIComponent(mediaKey)}.mp4`;
    }
    if (variant === "thumb" || variant === "medium" || variant === "full") {
      return `${this.baseUrl}/optimized/${variant}/${encodeURIComponent(mediaKey)}.webp`;
    }
    return null;
  }

  async getMedia(mediaKey: string, variant: MediaVariant = "medium"): Promise<MediaAssetResult | null> {
    const url = this.resolveObjectPath(mediaKey, variant);
    if (!url) return null;

    const headers: Record<string, string> = {};
    if (this.bearerToken) {
      headers.Authorization = `Bearer ${this.bearerToken}`;
    }

    try {
      const res = await fetch(url, { headers, cache: "no-store" });
      if (!res.ok) return null;
      const arrBuf = await res.arrayBuffer();
      return {
        buffer: Buffer.from(arrBuf),
        contentType: res.headers.get("content-type") ?? "application/octet-stream"
      };
    } catch {
      return null;
    }
  }
}
