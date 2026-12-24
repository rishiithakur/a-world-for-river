"use client";

import { forwardRef, useEffect, useState } from "react";
import { Film } from "lucide-react";
import {
  IS_STATIC_PREVIEW,
  getDirectDriveVideoPosterUrl,
  getDirectDriveVideoPreviewUrl,
  getDirectDriveVideoStreamUrl,
  getMediaUrl
} from "@/lib/media-url";
import { useDriveSession } from "@/components/drive/DriveSessionProvider";
import type { RiverVideo } from "@/types/video";

interface ProtectedVideoPlayerProps {
  video: RiverVideo;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  className?: string;
}

/**
 * Plays video seamlessly via `/api/media` in Node server mode, authorized Drive OAuth
 * when signed in, OR direct Drive byte-range MP4 / embed preview fallback on GitHub Pages.
 */
export const ProtectedVideoPlayer = forwardRef<HTMLVideoElement, ProtectedVideoPlayerProps>(
  function ProtectedVideoPlayer({ video, onPlay, onPause, onEnded, className }, ref) {
    const drive = useDriveSession();
    const [driveVideoUrl, setDriveVideoUrl] = useState<string | null>(null);
    const [drivePosterUrl, setDrivePosterUrl] = useState<string | null>(null);
    const [loadingVideo, setLoadingVideo] = useState(false);
    const [videoError, setVideoError] = useState<string | null>(null);
    const [useIframeFallback, setUseIframeFallback] = useState(false);

    const directStreamUrl = getDirectDriveVideoStreamUrl(video.videoKey);
    const directPosterUrl = getDirectDriveVideoPosterUrl(video.videoKey);
    const directPreviewUrl = getDirectDriveVideoPreviewUrl(video.videoKey);

    useEffect(() => {
      setDriveVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setDrivePosterUrl(null);
      setVideoError(null);
      setUseIframeFallback(false);
      if (!drive?.connected) return;
      let cancelled = false;
      const urls: string[] = [];

      drive
        .fetchDriveMediaBlob(video.videoKey, "video-poster")
        .then((blob) => {
          if (!cancelled && blob) {
            const u = URL.createObjectURL(blob);
            urls.push(u);
            setDrivePosterUrl(u);
          }
        })
        .catch(() => {});

      return () => {
        cancelled = true;
        for (const u of urls) URL.revokeObjectURL(u);
      };
    }, [video.videoKey, drive]);

    async function handleLoadDriveVideo() {
      if (!drive?.connected || loadingVideo) return;
      setLoadingVideo(true);
      setVideoError(null);
      try {
        const blob =
          (await drive.fetchDriveMediaBlob(video.videoKey, "video-web")) ??
          (await drive.fetchDriveMediaBlob(video.videoKey, "original"));
        if (blob) {
          setDriveVideoUrl(URL.createObjectURL(blob));
        } else if (directStreamUrl) {
          setDriveVideoUrl(directStreamUrl);
        } else {
          setVideoError("This video memory is gently preparing.");
        }
      } catch {
        if (directStreamUrl) {
          setDriveVideoUrl(directStreamUrl);
        } else {
          setVideoError("Unable to load this video right now.");
        }
      } finally {
        setLoadingVideo(false);
      }
    }

    if (IS_STATIC_PREVIEW && drive?.connected) {
      if (driveVideoUrl) {
        return (
          <video
            ref={ref}
            controls
            playsInline
            poster={drivePosterUrl ?? directPosterUrl ?? undefined}
            src={driveVideoUrl}
            onPlay={onPlay}
            onPause={onPause}
            onEnded={onEnded}
            className={className}
          />
        );
      }
      return (
        <div
          className={`relative flex min-h-[260px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-gold/40 bg-black ${className ?? ""}`}
        >
          {(drivePosterUrl ?? directPosterUrl) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={drivePosterUrl ?? directPosterUrl ?? undefined}
              alt={video.title}
              referrerPolicy="no-referrer"
              className="h-full max-h-[460px] w-full object-contain opacity-85"
            />
          )}
          <button
            type="button"
            onClick={handleLoadDriveVideo}
            disabled={loadingVideo}
            className="absolute rounded-full border-2 border-gold bg-burgundy/90 px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-gold shadow-xl transition hover:bg-gold hover:text-burgundy disabled:opacity-60"
          >
            {loadingVideo ? "Loading Video..." : "Load & Play Video"}
          </button>
          {videoError && (
            <p className="absolute bottom-3 rounded-full bg-black/80 px-4 py-1 text-xs text-blush">
              {videoError}
            </p>
          )}
        </div>
      );
    }

    if (IS_STATIC_PREVIEW) {
      if (useIframeFallback && directPreviewUrl) {
        return (
          <iframe
            src={directPreviewUrl}
            title={video.title}
            allow="autoplay; fullscreen"
            allowFullScreen
            className={`aspect-video w-full rounded-xl border-0 bg-black ${className ?? ""}`}
          />
        );
      }

      if (directStreamUrl) {
        return (
          <video
            key={video.videoKey}
            ref={ref}
            controls
            preload="metadata"
            playsInline
            poster={directPosterUrl ?? undefined}
            src={directStreamUrl}
            onPlay={onPlay}
            onPause={onPause}
            onEnded={onEnded}
            onError={() => {
              if (directPreviewUrl) setUseIframeFallback(true);
            }}
            className={className}
          />
        );
      }

      return (
        <div
          className={`flex min-h-[260px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-gold/40 bg-gradient-to-br from-[#2d0917] via-[#481327] to-[#1a050c] px-6 py-10 text-center text-ivory ${className ?? ""}`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-gold/65 bg-burgundy/80 text-gold shadow-lg">
            <Film size={24} />
          </div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold/85">{video.section}</p>
          <h3 className="max-w-md font-title text-xl text-ivory sm:text-2xl">{video.title}</h3>
          <p className="max-w-md font-cinematic text-base text-blush/90">{video.description}</p>
        </div>
      );
    }

    return (
      <video
        ref={ref}
        controls
        preload="none"
        playsInline
        poster={getMediaUrl(video.videoKey, "video-poster")}
        src={getMediaUrl(video.videoKey, "video-web")}
        onPlay={onPlay}
        onPause={onPause}
        onEnded={onEnded}
        className={className}
      />
    );
  }
);

interface ProtectedVideoPosterProps {
  video: RiverVideo;
  className?: string;
}

export function ProtectedVideoPoster({ video, className }: ProtectedVideoPosterProps) {
  const drive = useDriveSession();
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterFailed, setPosterFailed] = useState(false);
  const directPosterUrl = getDirectDriveVideoPosterUrl(video.videoKey);

  useEffect(() => {
    setPosterFailed(false);
    if (!IS_STATIC_PREVIEW || !drive?.connected) {
      setPosterUrl(null);
      return;
    }
    let cancelled = false;
    let revoked: string | null = null;
    drive
      .fetchDriveMediaBlob(video.videoKey, "video-poster")
      .then((blob) => {
        if (!cancelled && blob) {
          revoked = URL.createObjectURL(blob);
          setPosterUrl(revoked);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [video.videoKey, drive]);

  if (IS_STATIC_PREVIEW) {
    const resolvedPoster = posterUrl ?? (!posterFailed ? directPosterUrl : null);
    if (resolvedPoster) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={resolvedPoster}
          alt={video.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setPosterFailed(true)}
          className={className}
        />
      );
    }
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#340a1a] via-[#54162d] to-[#1b050d] px-4 text-center ${className ?? ""}`}
      >
        <Film size={22} className="text-gold/85" />
        <p className="line-clamp-2 font-title text-sm text-ivory">{video.title}</p>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={getMediaUrl(video.videoKey, "video-poster")}
      alt={video.title}
      loading="lazy"
      className={className}
    />
  );
}
