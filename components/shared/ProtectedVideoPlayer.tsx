"use client";

import { forwardRef } from "react";
import { Film } from "lucide-react";
import { IS_STATIC_PREVIEW, getMediaUrl } from "@/lib/media-url";
import type { RiverVideo } from "@/types/video";

interface ProtectedVideoPlayerProps {
  video: RiverVideo;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  className?: string;
}

/**
 * Streams authenticated MP4s in server mode (`preload="none"`, manual play only)
 * and renders a clean romantic memory frame when media APIs are not hosted.
 */
export const ProtectedVideoPlayer = forwardRef<HTMLVideoElement, ProtectedVideoPlayerProps>(
  function ProtectedVideoPlayer({ video, onPlay, onPause, onEnded, className }, ref) {
    if (IS_STATIC_PREVIEW) {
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
  if (IS_STATIC_PREVIEW) {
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
