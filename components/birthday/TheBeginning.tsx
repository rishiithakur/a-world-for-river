"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, RotateCcw, Maximize2 } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";
import { beginningContent, surpriseInteractionsContent } from "@/config/content";
import { getOpeningRevealPhotos } from "@/config/photos";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { SecretFloralDiscovery } from "@/components/floral/SurpriseInteractions";

/**
 * Scene 03 — December 25, 2001 & Opening Photo Reveal:
 * Dramatic oversized birthdate reveal followed by a gentle one-by-one
 * opening photograph discovery (starting with Little Irmak centered,
 * then revealing Then & Now ~1s later).
 */
export function TheBeginning({ onContinue }: { onContinue: () => void }) {
  const { day, month, year } = birthdayConfig.birthDate;
  const openingPhotos = useMemo(() => getOpeningRevealPhotos(), []);

  const [introReady, setIntroReady] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIntroReady(true), 2800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!introReady || paused || lightboxIdx !== null || revealedCount >= openingPhotos.length) {
      return;
    }
    const delay = revealedCount === 0 ? 500 : 1100;
    const timer = setTimeout(() => setRevealedCount((c) => c + 1), delay);
    return () => clearTimeout(timer);
  }, [introReady, paused, lightboxIdx, revealedCount, openingPhotos.length]);

  function replay() {
    setRevealedCount(0);
    setPaused(false);
    setIntroReady(false);
    setTimeout(() => setIntroReady(true), 400);
  }

  const allRevealed = openingPhotos.length === 0 || revealedCount >= openingPhotos.length;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-6 pb-20 pt-28 text-center"
    >
      <FloralEnvironment variant="magnolia-drift" />

      <div className="relative z-10 flex max-w-5xl flex-col items-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9 }}
          className="text-xs uppercase tracking-[0.42em] text-dustyRose"
        >
          {beginningContent.eyebrow}
        </motion.p>

        <motion.span
          initial={{ opacity: 0, scale: 1.25 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="text-shadow-gold mt-3 font-title text-[7rem] font-bold leading-none text-gold sm:text-[10rem] md:text-[12rem]"
        >
          {day}
        </motion.span>
        <motion.span
          initial={{ opacity: 0, letterSpacing: "0.12em" }}
          animate={{ opacity: 1, letterSpacing: "0.45em" }}
          transition={{ delay: 0.7, duration: 1 }}
          className="mt-2 font-body text-sm uppercase text-blush sm:text-base"
        >
          {month}
        </motion.span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 1 }}
          className="mt-1 font-cinematic text-3xl italic text-dustyRose sm:text-4xl"
        >
          {year}
        </motion.span>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6, duration: 1 }}
          className="mt-9 max-w-2xl font-cinematic text-xl leading-relaxed text-ivory/95 sm:text-2xl"
        >
          {beginningContent.dayLine1}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.2, duration: 1 }}
          className="mt-3 max-w-2xl font-cinematic text-xl italic leading-relaxed text-gold/95 sm:text-2xl"
        >
          {beginningContent.dayLine2}
        </motion.p>

        {/* Opening Photo Reveal — one by one centered showcase */}
        {openingPhotos.length > 0 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-10">
            {openingPhotos.map((photo, idx) => {
              if (idx >= revealedCount) return null;
              const tilt = idx % 2 === 0 ? -1.5 : 1.5;
              return (
                <motion.button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  initial={{ opacity: 0, scale: 1.08, y: 20, rotate: tilt * 2 }}
                  animate={{ opacity: 1, scale: 1, y: 0, rotate: tilt }}
                  whileHover={{ scale: 1.02, rotate: 0 }}
                  transition={{ duration: 1.1, ease: "easeOut" }}
                  className="group relative max-w-sm rounded-2xl border border-gold/45 bg-magnolia p-3.5 pb-5 text-left text-burgundy shadow-2xl shadow-black/60"
                >
                  <FloralFrameAccent />
                  <div
                    className="relative overflow-hidden rounded-xl bg-burgundy/10"
                    style={{
                      width: "min(76vw, 310px)",
                      aspectRatio: String(photo.aspectRatio ?? 0.8)
                    }}
                  >
                    <AuthedImage
                      imageKey={photo.imageKey}
                      alt={photo.title}
                      variant="medium"
                      lazy={false}
                      className="h-full w-full object-contain transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-burgundy/80 p-1.5 text-gold opacity-0 transition group-hover:opacity-100">
                      <Maximize2 size={14} />
                    </span>
                  </div>
                  <p className="mt-3 font-title text-lg font-medium text-burgundy">{photo.title}</p>
                  {photo.caption && (
                    <p className="mt-1 font-cinematic text-base italic leading-snug text-darkRose">
                      {photo.caption}
                    </p>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}

        {openingPhotos.length > 0 && (
          <div className="mt-8 flex items-center gap-3">
            {!allRevealed && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="flex items-center gap-1.5 rounded-full border border-gold/45 px-4 py-1.5 text-xs uppercase tracking-widest text-gold/85 transition hover:text-gold"
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
                {paused ? "Resume" : "Pause"}
              </button>
            )}
            <button
              type="button"
              onClick={replay}
              className="flex items-center gap-1.5 rounded-full border border-gold/30 px-4 py-1.5 text-xs uppercase tracking-widest text-gold/75 transition hover:text-gold"
            >
              <RotateCcw size={13} />
              Replay
            </button>
          </div>
        )}

        {allRevealed && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="mt-10 flex flex-col items-center gap-6"
          >
            <SecretFloralDiscovery
              icon="strawberry"
              label={surpriseInteractionsContent.strawberryNote.label}
              title={surpriseInteractionsContent.strawberryNote.title}
              message={surpriseInteractionsContent.strawberryNote.message}
            />

            <button
              type="button"
              onClick={onContinue}
              className="mt-2 rounded-full border border-gold/60 bg-gold/10 px-10 py-3 font-title text-xs uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-burgundy"
            >
              Continue
            </button>
          </motion.div>
        )}
      </div>

      <PhotoLightbox
        photos={openingPhotos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </motion.section>
  );
}
