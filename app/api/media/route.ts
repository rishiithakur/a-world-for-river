import { createReadStream } from "fs";
import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth/session";
import { birthdayConfig } from "@/config/birthday";
import { getAllPhotoKeys } from "@/config/photos";
import { getMediaStorage } from "@/lib/storage";
import { GoogleDriveMediaStorageAdapter } from "@/lib/storage/gdrive-adapter";
import { HybridMediaStorageAdapter } from "@/lib/storage/hybrid-adapter";
import type { MediaVariant } from "@/lib/storage/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_VARIANTS = new Set<MediaVariant>([
  "thumb",
  "medium",
  "full",
  "original",
  "video",
  "video-web",
  "video-poster",
  "audio"
]);

const LEGACY_VIDEO_KEYS = [
  "birthday-video",
  "birthday-video-2",
  "birthday-video-3",
  "birthday-video-4"
];
const KEY_FORMAT_RE = /^[a-zA-Z0-9_-]{2,80}$/;

function nodeStreamToWeb(stream: ReturnType<typeof createReadStream>): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      stream.on("data", (chunk: Buffer | string) => {
        controller.enqueue(typeof chunk === "string" ? Buffer.from(chunk) : new Uint8Array(chunk));
      });
      stream.on("end", () => controller.close());
      stream.on("error", (err) => controller.error(err));
    },
    cancel() {
      stream.destroy();
    }
  });
}

function sanitizeDownloadFilename(name: string): string {
  return name.replace(/["\\\r\n;]/g, "_");
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get(birthdayConfig.session.cookieName)?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const storage = getMediaStorage();

  // Lightweight probe used by MultimediaChapter so missing optional legacy tracks don't throw 404s.
  const check = req.nextUrl.searchParams.get("check");
  if (check === "personal") {
    const videos: string[] = [];
    for (const k of LEGACY_VIDEO_KEYS) {
      if (storage.resolveMediaFile) {
        if (await storage.resolveMediaFile(k, "video")) videos.push(k);
      } else if (await storage.getMedia(k, "video")) {
        videos.push(k);
      }
    }
    const voice = storage.resolveMediaFile
      ? !!(await storage.resolveMediaFile("voice-note", "audio"))
      : !!(await storage.getMedia("voice-note", "audio"));
    return NextResponse.json({ videos, voice });
  }

  const mediaKey = req.nextUrl.searchParams.get("key") ?? "";
  const rawVariant = (req.nextUrl.searchParams.get("variant") ?? "medium") as MediaVariant;

  if (!ALLOWED_VARIANTS.has(rawVariant) || !KEY_FORMAT_RE.test(mediaKey)) {
    return new NextResponse("Bad request", { status: 400 });
  }

  const isKnownPhoto = getAllPhotoKeys().has(mediaKey);
  const isVideoVariant =
    rawVariant === "video" ||
    rawVariant === "video-web" ||
    rawVariant === "video-poster" ||
    rawVariant === "original";
  const isKnownMedia =
    isKnownPhoto ||
    LEGACY_VIDEO_KEYS.includes(mediaKey) ||
    mediaKey === "voice-note" ||
    (isVideoVariant && mediaKey.startsWith("vid-"));

  if (!isKnownMedia) {
    return new NextResponse("Not found", { status: 404 });
  }

  const wantsDownload = req.nextUrl.searchParams.get("download") === "1";
  const customFilename = req.nextUrl.searchParams.get("filename");

  // Stream via authenticated Google Drive API v3 proxy when STORAGE_PROVIDER=gdrive or hybrid (before local fallback)
  if (
    storage instanceof GoogleDriveMediaStorageAdapter ||
    storage instanceof HybridMediaStorageAdapter
  ) {
    const driveRes =
      storage instanceof HybridMediaStorageAdapter
        ? await storage.streamDriveFirst(mediaKey, rawVariant, req.headers.get("range"))
        : await storage.streamDriveFile(mediaKey, rawVariant, req.headers.get("range"));

    if (driveRes && driveRes.body) {
      const headers: Record<string, string> = {
        "Content-Type": driveRes.headers.get("content-type") ?? "application/octet-stream",
        "Cache-Control": "private, max-age=3600",
        "Accept-Ranges": "bytes",
        "X-Content-Type-Options": "nosniff"
      };
      const cr = driveRes.headers.get("content-range");
      const cl = driveRes.headers.get("content-length");
      if (cr) headers["Content-Range"] = cr;
      if (cl) headers["Content-Length"] = cl;
      if (wantsDownload) {
        const downloadName = sanitizeDownloadFilename(customFilename || `${mediaKey}.bin`);
        headers["Content-Disposition"] = `attachment; filename="${downloadName}"`;
      }
      return new NextResponse(driveRes.body, { status: driveRes.status, headers });
    }
    if (storage instanceof GoogleDriveMediaStorageAdapter) {
      return new NextResponse("Not found", { status: 404 });
    }
  }

  // Stream via fs.createReadStream when resolveMediaFile is supported (avoids buffering large videos in RAM)
  if (storage.resolveMediaFile) {
    const resolved = await storage.resolveMediaFile(mediaKey, rawVariant);
    if (!resolved) {
      return new NextResponse("Not found", { status: 404 });
    }

    const total = resolved.size;
    const downloadName = sanitizeDownloadFilename(customFilename || resolved.downloadFilename || `${mediaKey}.bin`);
    const baseHeaders: Record<string, string> = {
      "Content-Type": resolved.contentType,
      "Cache-Control": "private, max-age=3600",
      "Accept-Ranges": "bytes",
      "X-Content-Type-Options": "nosniff"
    };
    if (wantsDownload) {
      baseHeaders["Content-Disposition"] = `attachment; filename="${downloadName}"`;
    }

    const range = req.headers.get("range");
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
        if (start < total && end >= start) {
          const stream = nodeStreamToWeb(createReadStream(resolved.filePath, { start, end }));
          return new NextResponse(stream, {
            status: 206,
            headers: {
              ...baseHeaders,
              "Content-Range": `bytes ${start}-${end}/${total}`,
              "Content-Length": String(end - start + 1)
            }
          });
        }
        return new NextResponse(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${total}` }
        });
      }
    }

    const stream = nodeStreamToWeb(createReadStream(resolved.filePath));
    return new NextResponse(stream, {
      status: 200,
      headers: {
        ...baseHeaders,
        "Content-Length": String(total)
      }
    });
  }

  const media = await storage.getMedia(mediaKey, rawVariant);
  if (!media) {
    return new NextResponse("Not found", { status: 404 });
  }
  return new NextResponse(new Uint8Array(media.buffer), {
    status: 200,
    headers: {
      "Content-Type": media.contentType,
      "Cache-Control": "private, max-age=3600",
      "Content-Length": String(media.buffer.byteLength),
      "X-Content-Type-Options": "nosniff"
    }
  });
}
