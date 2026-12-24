"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";
import { getHeartSequencePhotos } from "@/config/photos";
import { heartMemoriesContent } from "@/config/content";
import { generateHeartLayout, getHeartTileSizePercent } from "@/lib/utils/heart-layout";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";

/**
 * Scene 04 — A Heart Full of Memories:
 * Dedicated ONE-TIME progressive heart formation using `heartSequence`
 * photos only. Stops permanently once the final photograph settles into
 * its calculated heart position — never rebuilt in any later scene.
 */
export function HeartMemories({ onContinue }: { onContinue: () => void }) {
  const photos = useMemo(() => getHeartSequencePhotos(), []);
  const layout = useMemo(() => generateHeartLayout(photos.length), [photos.length]);
  const tileSize = useMemo(() => getHeartTileSizePercent(photos.length), [photos.length]);

  const [revealedCount, setRevealedCount] = useState(() => Math.min(6, photos.length));
  const [paused, setPaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const complete = revealedCount >= photos.length && photos.length > 0;

  useEffect(() => {
    if (complete || paused || lightboxIdx !== null) return;
    const timer = setTimeout(() => setRevealedCount((c) => Math.min(c + 1, photos.length)), 450);
    return () => clearTimeout(timer);
  }, [revealedCount, paused, lightboxIdx, photos.length, complete]);

  function replay() {
    setRevealedCount(0);
    setPaused(false);
  }

  const progressPct = photos.length > 0 ? Math.round((revealedCount / photos.length) * 100) : 0;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-4 pb-16 pt-24 text-center md:pt-28"
    >
      <FloralEnvironment variant="golden-aura" />

      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
        <p className="text-xs uppercase tracking-[0.42em] text-gold/85">{heartMemoriesContent.eyebrow}</p>
        <h2 className="text-shadow-gold mt-2 font-title text-3xl text-ivory sm:text-5xl">
          {heartMemoriesContent.heading}
        </h2>
        <p className="mt-3 max-w-xl font-cinematic text-lg italic text-blush/85 sm:text-xl">
          {heartMemoriesContent.intro}
        </p>

        <div className="relative mx-auto mt-6 aspect-square w-[92vw] max-w-[360px] sm:max-w-xl md:max-w-2xl">
          {/* Gentle golden heart center emblem when heart silhouette forms */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: complete ? 0.95 : 0.45, scale: complete ? 1 : 0.96 }}
            transition={{ duration: 1.2 }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-16 text-center"
          >
            <div className="absolute h-44 w-44 rounded-full bg-velvet/35 blur-3xl" />
            <p className="relative font-script text-3xl text-gold/90 sm:text-5xl">
              My River
            </p>
            <p className="relative mt-1 text-[10px] uppercase tracking-[0.32em] text-blush/70 sm:text-xs">
              25 December
            </p>
          </motion.div>

          {photos.map((photo, i) => {
            const point = layout[i];
            const isRevealed = i < revealedCount;
            return (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => isRevealed && setLightboxIdx(i)}
                disabled={!isRevealed}
                aria-label={`View ${photo.title}`}
                initial={{ opacity: 0, scale: 0.25, y: 24 }}
                animate={
                  isRevealed
                    ? { opacity: 1, scale: point.scale, y: 0, rotate: point.rotation }
                    : { opacity: 0, scale: 0.25, y: 24 }
                }
                whileHover={isRevealed ? { scale: point.scale * 1.22, zIndex: 30, rotate: 0 } : undefined}
                transition={{ duration: 0.65, ease: "easeOut" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                style={{
                  left: `${point.x}%`,
                  top: `${point.y}%`,
                  width: `${tileSize}%`,
                  height: `${tileSize}%`
                }}
              >
                <AuthedImage
                  imageKey={photo.imageKey}
                  alt={photo.title}
                  variant="thumb"
                  progressive={true}
                  lazy={false}
                  className="h-full w-full rounded-xl border-2 border-gold/65 object-cover object-top shadow-xl shadow-black/60"
                />
              </motion.button>
            );
          })}
        </div>

        {photos.length > 0 && (
          <div className="mt-4 flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="h-1 w-40 overflow-hidden rounded-full bg-gold/20">
                <div
                  className="h-full rounded-full bg-gold transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[11px] uppercase tracking-[0.25em] text-gold/80">
                {revealedCount} / {photos.length}
              </span>
            </div>

            {!complete && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="flex items-center gap-2 rounded-full border border-gold/45 px-5 py-1.5 text-xs uppercase tracking-widest text-gold/85 transition hover:text-gold"
                >
                  {paused ? <Play size={13} /> : <Pause size={13} />}
                  {paused ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  onClick={replay}
                  className="flex items-center gap-2 rounded-full border border-gold/30 px-5 py-1.5 text-xs uppercase tracking-widest text-gold/75 transition hover:text-gold"
                >
                  <RotateCcw size={13} />
                  Replay
                </button>
              </div>
            )}
          </div>
        )}

        {complete && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="mt-8 flex flex-col items-center gap-5"
          >
            <p className="text-shadow-gold font-title text-2xl italic text-gold sm:text-3xl">
              &ldquo;{heartMemoriesContent.closingLine}&rdquo;
            </p>
            <div className="mt-2 flex items-center gap-4">
              <button
                type="button"
                onClick={replay}
                className="flex items-center gap-2 rounded-full border border-gold/35 px-5 py-2.5 text-xs uppercase tracking-widest text-gold/80 transition hover:text-gold"
              >
                <RotateCcw size={13} />
                Replay Heart
              </button>
              <button
                type="button"
                onClick={onContinue}
                className="rounded-full border border-gold/70 bg-gold/15 px-10 py-2.5 font-title text-xs uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-burgundy"
              >
                Continue Her Journey
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <PhotoLightbox
        photos={photos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </motion.section>
  );
}
