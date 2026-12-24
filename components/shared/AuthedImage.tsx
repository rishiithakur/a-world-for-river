"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, Lock } from "lucide-react";
import type { MediaVariant } from "@/lib/storage/types";
import { IS_STATIC_PREVIEW, getMediaUrl } from "@/lib/media-url";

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
 * Renders a photo by fetching it from /api/media (cookie-authenticated)
 * and turning the response into an object URL.
 * Supports progressive loading (thumbnail preview followed by medium/full WebP,
 * upgrading automatically on high-DPR displays) and intersection-based lazy loading.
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

  useEffect(() => {
    if (!lazy || inView) return;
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
      { rootMargin: "240px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazy, inView]);

  useEffect(() => {
    if (IS_STATIC_PREVIEW || !inView) return;
    let cancelled = false;
    const urls: string[] = [];

    const isHighDensity = typeof window !== "undefined" && (window.devicePixelRatio || 1) > 1.25;
    const targetVariant: MediaVariant =
      variant === "medium" && isHighDensity ? "full" : variant;

    const loadVariant = async (v: MediaVariant): Promise<string> => {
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
            // Ignore thumb error and still try full/target variant
          }
        }
        const hiUrl = await loadVariant(targetVariant);
        if (!cancelled) setSrc(hiUrl);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    run();

    return () => {
      cancelled = true;
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, [imageKey, variant, progressive, inView]);

  if (IS_STATIC_PREVIEW) {
    return (
      <div
        ref={containerRef}
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 rounded-lg border border-gold/30 bg-gradient-to-br from-[#3b0e20] via-[#591831] to-[#270815] p-4 text-center text-blush/90 ${className ?? ""}`}
        style={style}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/45 bg-burgundy/80 text-gold">
          <Heart size={15} className="fill-rose/60 text-gold" />
        </div>
        <p className="line-clamp-2 font-title text-xs text-ivory sm:text-sm">{alt}</p>
        <span className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-black/25 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-gold/85">
          <Lock size={9} />
          <span>Protected Photo · Private Server Only</span>
        </span>
      </div>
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

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} style={style} draggable={false} />;
}
