"use client";

import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import type { MediaVariant } from "@/lib/storage/types";
import {
  IS_STATIC_PREVIEW,
  getDirectDriveImageSrcSet,
  getDirectDriveImageUrl,
  getMediaUrl
} from "@/lib/media-url";
import { useDriveSession } from "@/components/drive/DriveSessionProvider";

interface AuthedImageProps {
  imageKey: string;
  alt: string;
  variant?: MediaVariant;
  progressive?: boolean;
  lazy?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Displays River's photographs at maximum Retina/original sharpness while keeping
 * mobile loading instant via native browser `srcSet`, `decoding="async"`, and lazy loading.
 */
export function AuthedImage({
  imageKey,
  alt,
  variant = "medium",
  progressive = true,
  lazy = true,
  className,
  style
}: AuthedImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(!lazy);
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const drive = useDriveSession();

  const directDriveUrl = getDirectDriveImageUrl(imageKey, variant);
  const directSrcSet = variant === "full" || variant === "original" ? undefined : getDirectDriveImageSrcSet(imageKey);
  const sizesAttr =
    variant === "thumb"
      ? "(max-width: 640px) 28vw, 220px"
      : variant === "medium"
        ? "(max-width: 640px) 94vw, (max-width: 1200px) 48vw, 900px"
        : "100vw";

  // Server/OAuth mode lazy observer (static mode renders native <img loading="lazy"> directly without JS delay)
  useEffect(() => {
    if ((IS_STATIC_PREVIEW && !drive?.connected) || !lazy || inView) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazy, inView, drive?.connected]);

  useEffect(() => {
    const canReadOAuthOrLocal = Boolean(drive?.connected);
    if (IS_STATIC_PREVIEW && !canReadOAuthOrLocal) {
      setFailed(false);
      return;
    }
    if (!inView) return;

    let cancelled = false;
    const urls: string[] = [];

    const isHighDensity = typeof window !== "undefined" && (window.devicePixelRatio || 1) > 1.25;
    const targetVariant: MediaVariant =
      variant === "medium" && isHighDensity ? "full" : variant;

    const loadVariant = async (v: MediaVariant): Promise<string> => {
      if (canReadOAuthOrLocal && drive) {
        const blob = await drive.fetchDriveMediaBlob(imageKey, v);
        if (!blob) {
          const direct = getDirectDriveImageUrl(imageKey, v);
          if (direct) return direct;
          throw new Error("Media unavailable");
        }
        const url = URL.createObjectURL(blob);
        urls.push(url);
        return url;
      }
      const res = await fetch(getMediaUrl(imageKey, v), { credentials: "include" });
      if (!res.ok) throw new Error(`media fetch failed (${res.status})`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      urls.push(url);
      return url;
    };

    async function run() {
      try {
        setFailed(false);
        if (progressive && targetVariant !== "thumb") {
          try {
            const thumbUrl = await loadVariant("thumb");
            if (!cancelled) setSrc(thumbUrl);
          } catch {
            // Continue directly to requested variant
          }
        }
        const hiUrl = await loadVariant(targetVariant);
        if (!cancelled) setSrc(hiUrl);
      } catch {
        if (!cancelled) {
          if (directDriveUrl) {
            setSrc(directDriveUrl);
          } else {
            setFailed(true);
          }
        }
      }
    }

    run();

    return () => {
      cancelled = true;
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, [imageKey, variant, progressive, inView, drive, directDriveUrl]);

  // Instant static rendering path — zero JS IntersectionObserver stall on mobile!
  if (IS_STATIC_PREVIEW && !drive?.connected) {
    if (!directDriveUrl || failed) {
      const compact = variant === "thumb";
      return (
        <div
          ref={containerRef}
          aria-label={alt}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border border-gold/35 bg-gradient-to-br from-[#3b0e20] via-[#591831] to-[#270815] text-center text-blush/90 ${
            compact ? "p-1.5" : "p-4 gap-2"
          } ${className ?? ""}`}
          style={style}
        >
          <div
            className={`flex items-center justify-center rounded-full border border-gold/50 bg-burgundy/80 text-gold ${
              compact ? "h-7 w-7" : "h-9 w-9"
            }`}
          >
            <Heart size={compact ? 12 : 14} className="fill-rose/70 text-gold" />
          </div>
          {!compact && (
            <p className="line-clamp-2 font-cinematic text-sm italic text-ivory/90">{alt}</p>
          )}
        </div>
      );
    }

    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={directDriveUrl}
        srcSet={directSrcSet}
        sizes={sizesAttr}
        alt={alt}
        loading={lazy ? "lazy" : "eager"}
        decoding="async"
        fetchPriority={lazy ? "auto" : "high"}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
        style={style}
        draggable={false}
      />
    );
  }

  if (failed) {
    return (
      <div
        ref={containerRef}
        className={`flex items-center justify-center bg-darkRose/30 ${className ?? ""}`}
        style={style}
      />
    );
  }

  if (!src) {
    return <div ref={containerRef} className={`animate-pulse bg-blush/15 ${className ?? ""}`} style={style} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (directDriveUrl && src !== directDriveUrl) {
          setSrc(directDriveUrl);
        } else {
          setFailed(true);
        }
      }}
      className={className}
      style={style}
      draggable={false}
    />
  );
}
