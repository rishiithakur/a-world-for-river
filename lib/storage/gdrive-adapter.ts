import { readFile } from "fs/promises";
import path from "path";
import { SignJWT } from "jose";
import type { MediaAssetResult, MediaStorageAdapter, MediaVariant } from "./types";

interface DriveMapEntry {
  fileId: string;
  mimeType?: string;
}

/**
 * Server-side Google Drive API v3 Storage Adapter (`STORAGE_PROVIDER=gdrive`).
 *
 * Keeps all Google Drive folder IDs, file IDs, and OAuth credentials strictly on
 * the backend server:
 *   - `GDRIVE_SERVICE_ACCOUNT_JSON` (Service Account JSON string with Drive read access) OR
 *   - `GDRIVE_ACCESS_TOKEN` (short-lived OAuth bearer token)
 *   - `GDRIVE_ROOT_FOLDER_ID` (defaults to server env var only — never in frontend JS)
 *
 * Streams media bytes directly from Google Drive API `alt=media` ONLY after
 * `app/api/media/route.ts` verifies the visitor's HttpOnly session cookie.
 */
export class GoogleDriveMediaStorageAdapter implements MediaStorageAdapter {
  private cachedAccessToken: string | null = null;
  private tokenExpiresAt = 0;
  private fileMapCache: Record<string, DriveMapEntry> | null = null;

  private async getAccessToken(): Promise<string | null> {
    if (process.env.GDRIVE_ACCESS_TOKEN) {
      return process.env.GDRIVE_ACCESS_TOKEN;
    }

    const saRaw = process.env.GDRIVE_SERVICE_ACCOUNT_JSON;
    if (!saRaw) return null;

    if (this.cachedAccessToken && Date.now() < this.tokenExpiresAt - 30_000) {
      return this.cachedAccessToken;
    }

    try {
      const sa = JSON.parse(saRaw) as {
        client_email: string;
        private_key: string;
        token_uri?: string;
      };
      const now = Math.floor(Date.now() / 1000);
      const assertion = await new SignJWT({
        scope: "https://www.googleapis.com/auth/drive.readonly"
      })
        .setProtectedHeader({ alg: "RS256", typ: "JWT" })
        .setIssuer(sa.client_email)
        .setAudience(sa.token_uri ?? "https://oauth2.googleapis.com/token")
        .setIssuedAt(now)
        .setExpirationTime(now + 3600)
        .sign(await importPkcs8(sa.private_key));

      const body = new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion
      });
      const res = await fetch(sa.token_uri ?? "https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { access_token: string; expires_in?: number };
      this.cachedAccessToken = data.access_token;
      this.tokenExpiresAt = Date.now() + (data.expires_in ?? 3600) * 1000;
      return this.cachedAccessToken;
    } catch {
      return null;
    }
  }

  private async loadDriveMap(): Promise<Record<string, DriveMapEntry>> {
    if (this.fileMapCache) return this.fileMapCache;
    try {
      const p = path.join(process.cwd(), "private-media", "gdrive-map.json");
      const raw = await readFile(p, "utf8");
      this.fileMapCache = JSON.parse(raw) as Record<string, DriveMapEntry>;
      return this.fileMapCache;
    } catch {
      return {};
    }
  }

  async getMedia(mediaKey: string, variant: MediaVariant = "medium"): Promise<MediaAssetResult | null> {
    const token = await this.getAccessToken();
    const map = await this.loadDriveMap();
    const lookupKey = variant === "video-poster" ? `${mediaKey}:poster` : mediaKey;
    const entry = map[lookupKey] ?? map[mediaKey];
    if (!token || !entry?.fileId) return null;

    try {
      const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
        entry.fileId
      )}?alt=media`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store"
      });
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      return {
        buffer: Buffer.from(arr),
        contentType: entry.mimeType ?? res.headers.get("content-type") ?? "application/octet-stream"
      };
    } catch {
      return null;
    }
  }

  /**
   * Streams large videos straight from Google Drive API v3 with optional Byte-Range forwarding
   * so the visitor's browser can seek without exposing Drive URLs.
   */
  async streamDriveFile(
    mediaKey: string,
    variant: MediaVariant,
    rangeHeader: string | null
  ): Promise<Response | null> {
    const token = await this.getAccessToken();
    const map = await this.loadDriveMap();
    const lookupKey =
      variant === "video-poster"
        ? `${mediaKey}:poster`
        : variant === "video-web"
          ? `${mediaKey}:web`
          : mediaKey;
    const entry = map[lookupKey] ?? map[mediaKey];
    if (!token || !entry?.fileId) return null;

    const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      entry.fileId
    )}?alt=media`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`
    };
    if (rangeHeader) headers.Range = rangeHeader;

    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok && res.status !== 206) return null;
    return res;
  }
}

async function importPkcs8(pem: string): Promise<CryptoKey> {
  const clean = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  const binary = Buffer.from(clean, "base64");
  return crypto.subtle.importKey(
    "pkcs8",
    binary,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
}
