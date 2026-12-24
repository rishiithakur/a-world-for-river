"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Maximize2, RotateCcw } from "lucide-react";
import { getFinalRevealPhotos } from "@/config/photos";
import { heartbeatContent } from "@/config/content";
import { birthdayConfig } from "@/config/birthday";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";

/**
 * Scene 08 — The Heartbeat & Grand Portrait Mosaic Reveal:
 * Realistic double-pulse heartbeat ("lub-dub") synchronized with audio,
 * followed by a cinematic editorial portrait mosaic (intentionally distinct
 * from Scene 04's one-time heart formation).
 */
export function HeartbeatReveal({ onContinue }: { onContinue: () => void }) {
  const [phase, setPhase] = useState<"beat" | "reveal">("beat");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const photos = useMemo(() => getFinalRevealPhotos(), []);

  useEffect(() => {
    if (phase !== "beat") return;
    audioRef.current?.play().catch(() => {});
    const timer = setTimeout(() => setPhase("reveal"), 3600);
    return () => clearTimeout(timer);
  }, [phase]);

  function replay() {
    setPhase("beat");
  }

  // Pick a tall hero portrait as centerpiece (index 4: river-013 Rose & Velvet),
  // surrounded symmetrically by the remaining 8 portraits.
  const centerIdx = photos.length > 4 ? 4 : 0;
  const centerPhoto = photos[centerIdx];
  const leftWing = photos.filter((_, idx) => idx !== centerIdx).slice(0, 4);
  const rightWing = photos.filter((_, idx) => idx !== centerIdx).slice(4, 8);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-5 py-20 text-center"
    >
      <FloralEnvironment variant="petal-shower" />
      <audio ref={audioRef} src={birthdayConfig.music.heartbeatTrack} />

      <div className="relative z-10 flex w-full max-w-6xl flex-col items-center">
        {phase === "beat" && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center">
            <p className="text-xs uppercase tracking-[0.42em] text-gold/85">{heartbeatContent.eyebrow}</p>
            <p className="mt-4 max-w-md font-cinematic text-2xl italic text-blush">
              {heartbeatContent.preBeatLine}
            </p>

            {/* Double-pulse lub-dub heartbeat */}
            <motion.div
              animate={{ scale: [1, 1.24, 1.04, 1.32, 1, 1] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", times: [0, 0.14, 0.28, 0.42, 0.65, 1] }}
              className="relative mt-14"
            >
              <div className="absolute -inset-8 rounded-full bg-velvet/45 blur-3xl animate-pulseGlow" />
              <div className="absolute -inset-4 rounded-full bg-gold/25 blur-2xl" />
              <Heart size={108} className="relative fill-velvet text-gold drop-shadow-[0_0_24px_rgba(201,166,107,0.55)]" />
            </motion.div>
          </div>
        )}

        {phase === "reveal" && (
          <>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9 }}
              className="text-xs uppercase tracking-[0.42em] text-gold/85"
            >
              {heartbeatContent.eyebrow}
            </motion.p>

            {/* Editorial Portrait Mosaic: 1 col phone -> 2 cols tablet -> 3-column architectural triptych on laptop */}
            <div className="mt-10 grid w-full grid-cols-1 items-center gap-6 md:grid-cols-2 lg:grid-cols-12">
              {/* Left 2x2 gallery wing */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-4">
                {leftWing.map((photo, i) => {
                  const globalIdx = photos.findIndex((p) => p.id === photo.id);
                  return (
                    <motion.button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIdx(globalIdx)}
                      initial={{ opacity: 0, x: -24, scale: 0.92 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ delay: 0.15 + i * 0.14, duration: 0.8 }}
                      whileHover={{ scale: 1.03 }}
                      className="group relative overflow-hidden rounded-xl border border-gold/45 bg-magnolia p-1.5 shadow-xl shadow-black/50"
                    >
                      <div
                        className="relative w-full overflow-hidden rounded-lg bg-burgundy/10"
                        style={{ aspectRatio: "3 / 4" }}
                      >
                        <AuthedImage
                          imageKey={photo.imageKey}
                          alt={photo.title}
                          variant="medium"
                          progressive={true}
                          lazy={false}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                        <span className="absolute right-2 top-2 rounded-full bg-burgundy/75 p-1 text-gold opacity-0 transition group-hover:opacity-100">
                          <Maximize2 size={12} />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Grand Central Hero Portrait */}
              {centerPhoto && (
                <motion.button
                  type="button"
                  onClick={() => setLightboxIdx(centerIdx)}
                  initial={{ opacity: 0, scale: 0.88, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 1.1, ease: "easeOut" }}
                  whileHover={{ scale: 1.02 }}
                  className="group relative mx-auto w-full max-w-xs rounded-2xl border-2 border-gold/75 bg-magnolia p-3 pb-5 text-burgundy shadow-[0_0_55px_rgba(201,166,107,0.28)] sm:max-w-sm md:col-span-2 lg:col-span-4"
                >
                  <FloralFrameAccent />
                  <div
                    className="relative w-full overflow-hidden rounded-xl bg-burgundy/10"
                    style={{ aspectRatio: String(centerPhoto.aspectRatio ?? 0.75) }}
                  >
                    <AuthedImage
                      imageKey={centerPhoto.imageKey}
                      alt={centerPhoto.title}
                      variant="full"
                      progressive={true}
                      lazy={false}
                      className="h-full w-full object-contain transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-burgundy/80 p-1.5 text-gold opacity-0 transition group-hover:opacity-100">
                      <Maximize2 size={14} />
                    </span>
                  </div>
                  <p className="mt-3 font-title text-lg font-semibold text-burgundy">{centerPhoto.title}</p>
                </motion.button>
              )}

              {/* Right 2x2 gallery wing */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:col-span-2 lg:col-span-4">
                {rightWing.map((photo, i) => {
                  const globalIdx = photos.findIndex((p) => p.id === photo.id);
                  return (
                    <motion.button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIdx(globalIdx)}
                      initial={{ opacity: 0, x: 24, scale: 0.92 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ delay: 0.25 + i * 0.14, duration: 0.8 }}
                      whileHover={{ scale: 1.03 }}
                      className="group relative overflow-hidden rounded-xl border border-gold/45 bg-magnolia p-1.5 shadow-xl shadow-black/50"
                    >
                      <div
                        className="relative w-full overflow-hidden rounded-lg bg-burgundy/10"
                        style={{ aspectRatio: "3 / 4" }}
                      >
                        <AuthedImage
                          imageKey={photo.imageKey}
                          alt={photo.title}
                          variant="medium"
                          progressive={true}
                          lazy={false}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                        <span className="absolute right-2 top-2 rounded-full bg-burgundy/75 p-1 text-gold opacity-0 transition group-hover:opacity-100">
                          <Maximize2 size={12} />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 1 }}
              className="text-shadow-gold mt-12 font-title text-4xl font-bold tracking-wide text-gold sm:text-6xl md:text-7xl"
            >
              {heartbeatContent.finalHeading}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.45, duration: 0.9 }}
              className="mt-3 font-script text-4xl text-ivory sm:text-5xl"
            >
              {heartbeatContent.turkishLine}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.65, duration: 1 }}
              className="mt-5 max-w-2xl font-cinematic text-xl leading-relaxed text-blush/95 sm:text-2xl"
            >
              {heartbeatContent.finalMessage}
            </motion.p>

            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={replay}
                className="flex items-center gap-2 rounded-full border border-gold/40 px-6 py-2.5 text-xs uppercase tracking-widest text-gold/85 transition hover:text-gold"
              >
                <RotateCcw size={13} />
                Replay Heartbeat
              </button>
              <button
                type="button"
                onClick={onContinue}
                className="rounded-full border border-gold/75 bg-gold/15 px-10 py-2.5 font-title text-xs uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-burgundy"
              >
                Final Chapter
              </button>
            </div>
          </>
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
