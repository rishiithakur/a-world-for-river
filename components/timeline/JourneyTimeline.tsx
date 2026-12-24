"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import {
  getAllCuratedPhotos,
  getGalleryPhotos,
  getTimelinePhotos
} from "@/config/photos";
import { surpriseInteractionsContent, timelineContent } from "@/config/content";
import type { RiverPhoto } from "@/types/photo";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { RoseBloom } from "@/components/floral/RoseBloom";
import { SecretFloralDiscovery } from "@/components/floral/SurpriseInteractions";

/**
 * Scene 05 — Happy 25th Birthday Milestone & Multi-Format Real Photo Galleries:
 * Introduces her "25th Birthday" celebration in the middle of the journey,
 * showcasing River's 18 real photographs in three distinct animated presentations
 * (Timeline Cards -> Golden Spotlight Reel -> Polaroid Memory Wall) plus ONLY
 * the 2 signature keepsakes (3D Birthday Tribute & River & Rishii Moonlit Magic).
 */
export function JourneyTimeline({ onContinue }: { onContinue: () => void }) {
  const timelinePhotos = useMemo(() => getTimelinePhotos(), []);
  const galleryPhotos = useMemo(() => getGalleryPhotos(), []);
  const allPhotos = useMemo(() => getAllCuratedPhotos(), []);

  // Real photos only (river-001..river-018) for the Spotlight & Polaroid Wall
  const realPhotos = useMemo(() => allPhotos.filter((p) => p.assetKind === "photo"), [allPhotos]);
  const signatureKeepsakes = useMemo(
    () => galleryPhotos.filter((p) => p.assetKind !== "photo"),
    [galleryPhotos]
  );

  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [spotlightPaused, setSpotlightPaused] = useState(false);

  const [revealedCount, setRevealedCount] = useState(2);
  const [paused, setPaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const totalWallCount = timelinePhotos.length + realPhotos.length + signatureKeepsakes.length;

  // Auto-advance Spotlight Reel (~2.4s per frame so each portrait shines)
  useEffect(() => {
    if (spotlightPaused || lightboxIdx !== null || realPhotos.length === 0) return;
    const timer = setInterval(() => {
      setSpotlightIdx((i) => (i + 1) % realPhotos.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [spotlightPaused, lightboxIdx, realPhotos.length]);

  // Progressive 1s reveal across Timeline & Polaroid Wall
  useEffect(() => {
    if (paused || lightboxIdx !== null || revealedCount >= totalWallCount) return;
    const timer = setTimeout(() => setRevealedCount((c) => Math.min(c + 1, totalWallCount)), 950);
    return () => clearTimeout(timer);
  }, [revealedCount, paused, lightboxIdx, totalWallCount]);

  function openPhoto(photo: RiverPhoto) {
    const idx = allPhotos.findIndex((p) => p.id === photo.id);
    if (idx >= 0) setLightboxIdx(idx);
  }

  function replay() {
    setRevealedCount(1);
    setPaused(false);
    setSpotlightIdx(0);
  }

  const progressPct =
    totalWallCount > 0 ? Math.round((Math.min(revealedCount, totalWallCount) / totalWallCount) * 100) : 100;

  const chapterMap = useMemo(
    () => [
      { chapter: timelineContent.chapters[0], photos: timelinePhotos.slice(0, 1) },
      { chapter: timelineContent.chapters[1], photos: timelinePhotos.slice(1, 3) },
      { chapter: timelineContent.chapters[2], photos: timelinePhotos.slice(3) }
    ],
    [timelinePhotos]
  );

  const currentSpotlight = realPhotos[spotlightIdx];
  let runningIndex = 0;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-16 pt-24 sm:px-6 md:px-10 md:pb-20 md:pt-28"
    >
      <FloralEnvironment variant="magnolia-drift" />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Middle-of-experience 25th Birthday Milestone Header */}
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <RoseBloom size={72} autoBloomDelay={0.15} />
          </div>
          <p className="text-[11px] uppercase tracking-[0.38em] text-gold/90 sm:text-xs">
            {timelineContent.eyebrow}
          </p>
          <h2 className="text-shadow-gold mt-3 font-title text-3xl text-ivory sm:text-5xl md:text-6xl">
            {timelineContent.heading}
          </h2>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            className="relative mx-auto mt-8 max-w-3xl rounded-3xl border-2 border-gold/55 bg-darkRose/40 px-5 py-7 shadow-2xl backdrop-blur-sm sm:px-10 sm:py-9"
          >
            <FloralFrameAccent />
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-gold/15 px-4 py-1 text-xs uppercase tracking-[0.26em] text-gold">
              <Sparkles size={13} />
              <span>Chapter 25</span>
            </div>
            <h3 className="mt-4 font-title text-2xl text-gold sm:text-3xl">
              {timelineContent.milestoneBannerTitle}
            </h3>
            <p className="mt-3 font-cinematic text-lg leading-relaxed text-ivory/95 sm:text-xl">
              {timelineContent.milestoneBannerText}
            </p>
          </motion.div>
        </div>

        {/* Sticky progressive reveal controls */}
        <div className="sticky top-4 z-30 mx-auto mt-10 flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-full border border-gold/45 bg-burgundy/90 px-4 py-2 shadow-2xl shadow-black/50 backdrop-blur-md sm:px-5 sm:py-2.5">
          <div className="flex items-center gap-3">
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gold/20 sm:w-36">
              <div
                className="h-full rounded-full bg-gold transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-gold/85">
              {Math.min(revealedCount, totalWallCount)} / {totalWallCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {revealedCount < totalWallCount && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="flex min-h-[36px] items-center gap-1.5 rounded-full border border-gold/45 px-3.5 py-1 text-[11px] uppercase tracking-widest text-gold/90 transition hover:bg-gold/10"
              >
                {paused ? <Play size={12} /> : <Pause size={12} />}
                {paused ? "Resume" : "Pause"}
              </button>
            )}
            <button
              type="button"
              onClick={replay}
              className="flex min-h-[36px] items-center gap-1.5 rounded-full border border-gold/30 px-3.5 py-1 text-[11px] uppercase tracking-widest text-gold/75 transition hover:bg-gold/10 hover:text-gold"
            >
              <RotateCcw size={12} />
              Replay
            </button>
          </div>
        </div>

        {/* Presentation Style 1: Chronological Life Chapters */}
        <div className="mt-16 space-y-20">
          {chapterMap.map(({ chapter, photos }, cIdx) => (
            <div key={chapter.id}>
              <div className="mb-8 text-center md:text-left">
                <p className="text-xs uppercase tracking-[0.35em] text-dustyRose">{chapter.subtitle}</p>
                <h3 className="mt-2 font-title text-2xl text-gold sm:text-4xl">{chapter.label}</h3>
                <p className="mt-3 max-w-2xl font-cinematic text-lg leading-relaxed text-blush/90 sm:text-xl">
                  {chapter.description}
                </p>
              </div>

              <div
                className={`grid grid-cols-1 gap-8 ${
                  photos.length === 1 ? "mx-auto max-w-sm md:mx-0" : "sm:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {photos.map((photo, pIdx) => {
                  const idx = runningIndex++;
                  const visible = idx < revealedCount;
                  const tilt = (cIdx + pIdx) % 2 === 0 ? "-rotate-1" : "rotate-1";
                  return (
                    <motion.div
                      key={photo.id}
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={
                        visible
                          ? { opacity: 1, y: 0, scale: 1 }
                          : { opacity: 0.12, y: 16, scale: 0.96 }
                      }
                      transition={{ duration: 0.85, ease: "easeOut" }}
                    >
                      <button
                        type="button"
                        onClick={() => openPhoto(photo)}
                        className={`group relative flex w-full flex-col rounded-2xl border-2 border-gold/55 bg-magnolia p-3 pb-5 text-left text-burgundy shadow-2xl shadow-black/55 transition duration-500 hover:-translate-y-1 hover:rotate-0 ${tilt}`}
                      >
                        <FloralFrameAccent />
                        <div
                          className="relative w-full overflow-hidden rounded-xl bg-burgundy/10"
                          style={{ aspectRatio: String(photo.aspectRatio ?? 0.75) }}
                        >
                          <AuthedImage
                            imageKey={photo.imageKey}
                            alt={photo.title}
                            variant="medium"
                            progressive={true}
                            lazy={true}
                            className="h-full w-full object-contain transition duration-700 group-hover:scale-[1.03]"
                          />
                          <span className="absolute right-2.5 top-2.5 rounded-full bg-burgundy/80 p-1.5 text-gold opacity-0 transition group-hover:opacity-100">
                            <Maximize2 size={14} />
                          </span>
                        </div>
                        <p className="mt-3.5 font-title text-lg font-medium text-burgundy">{photo.title}</p>
                        {photo.caption && (
                          <p className="mt-1 font-cinematic text-base italic leading-snug text-darkRose">
                            {photo.caption}
                          </p>
                        )}
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Presentation Style 2: Golden Spotlight Animated Carousel (Real Photos) */}
        {currentSpotlight && (
          <div className="mt-24 rounded-3xl border-2 border-gold/45 bg-darkRose/30 px-4 py-10 shadow-2xl backdrop-blur-sm sm:px-8 sm:py-12">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.35em] text-gold/85">Animated Memory Reel</p>
              <h3 className="mt-2 font-title text-3xl text-ivory sm:text-4xl">
                {timelineContent.spotlightHeading}
              </h3>
              <p className="mt-2 font-cinematic text-lg italic text-blush/85">
                {timelineContent.spotlightSubtitle}
              </p>
            </div>

            <div className="relative mx-auto mt-8 flex max-w-md flex-col items-center">
              <AnimatePresence mode="wait">
                <motion.button
                  key={currentSpotlight.id}
                  type="button"
                  onClick={() => openPhoto(currentSpotlight)}
                  initial={{ opacity: 0, scale: 0.94, rotate: -1.5 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 1.03, rotate: 1.5 }}
                  transition={{ duration: 0.65, ease: "easeOut" }}
                  className="group relative w-full rounded-2xl border-2 border-gold/75 bg-magnolia p-3.5 pb-5 text-left text-burgundy shadow-[0_0_45px_rgba(201,166,107,0.28)]"
                >
                  <FloralFrameAccent />
                  <div
                    className="relative mx-auto max-h-[420px] w-full overflow-hidden rounded-xl bg-burgundy/10"
                    style={{ aspectRatio: String(currentSpotlight.aspectRatio ?? 0.75) }}
                  >
                    <AuthedImage
                      imageKey={currentSpotlight.imageKey}
                      alt={currentSpotlight.title}
                      variant="full"
                      progressive={true}
                      lazy={false}
                      className="h-full w-full object-contain transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-burgundy/80 p-1.5 text-gold opacity-0 transition group-hover:opacity-100">
                      <Maximize2 size={14} />
                    </span>
                  </div>
                  <p className="mt-3 text-center font-title text-lg font-semibold text-burgundy">
                    {currentSpotlight.title}
                  </p>
                  <p className="mt-0.5 text-center font-cinematic text-base italic text-darkRose">
                    {currentSpotlight.caption}
                  </p>
                </motion.button>
              </AnimatePresence>

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setSpotlightIdx((i) => (i - 1 + realPhotos.length) % realPhotos.length)
                  }
                  aria-label="Previous spotlight photo"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-gold/50 text-gold transition hover:bg-gold hover:text-burgundy"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setSpotlightPaused((p) => !p)}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold/45 px-4 text-xs uppercase tracking-widest text-gold transition hover:bg-gold/10"
                >
                  {spotlightPaused ? <Play size={13} /> : <Pause size={13} />}
                  {spotlightIdx + 1} / {realPhotos.length}
                </button>
                <button
                  type="button"
                  onClick={() => setSpotlightIdx((i) => (i + 1) % realPhotos.length)}
                  aria-label="Next spotlight photo"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-gold/50 text-gold transition hover:bg-gold hover:text-burgundy"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hidden golden ornament secret */}
        <div className="mt-16 flex justify-center">
          <SecretFloralDiscovery
            icon="gold"
            label={surpriseInteractionsContent.goldenOrnamentNote.label}
            title={surpriseInteractionsContent.goldenOrnamentNote.title}
            message={surpriseInteractionsContent.goldenOrnamentNote.message}
          />
        </div>

        {/* Presentation Style 3: Golden Polaroid Wall of All 18 Real Photos */}
        <div className="mt-20">
          <div className="mb-10 border-b border-gold/30 pb-4 text-center md:text-left">
            <h3 className="font-title text-3xl text-gold sm:text-4xl">
              {timelineContent.polaroidHeading}
            </h3>
            <p className="mt-2 font-cinematic text-lg italic text-blush/85">
              {timelineContent.polaroidSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {realPhotos.map((photo, idx) => {
              const globalIdx = timelinePhotos.length + idx;
              const visible = globalIdx < revealedCount;
              const tilt = idx % 3 === 0 ? "-rotate-1" : idx % 3 === 1 ? "rotate-1" : "rotate-0";
              return (
                <motion.div
                  key={`wall-${photo.id}`}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  whileInView={visible ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0.15, y: 14 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.65 }}
                >
                  <button
                    type="button"
                    onClick={() => openPhoto(photo)}
                    className={`group relative flex w-full flex-col rounded-xl border-2 border-gold/55 bg-ivory p-2.5 pb-4 text-left text-burgundy shadow-2xl shadow-black/50 transition duration-500 hover:-translate-y-1.5 hover:rotate-0 ${tilt}`}
                  >
                    <FloralFrameAccent />
                    <div
                      className="relative w-full overflow-hidden rounded-lg bg-burgundy/10"
                      style={{ aspectRatio: String(photo.aspectRatio ?? 0.75) }}
                    >
                      <AuthedImage
                        imageKey={photo.imageKey}
                        alt={photo.title}
                        variant="medium"
                        progressive={true}
                        lazy={true}
                        className="h-full w-full object-contain transition duration-700 group-hover:scale-[1.03]"
                      />
                      <span className="absolute right-2 top-2 rounded-full bg-burgundy/80 p-1.5 text-gold opacity-0 transition group-hover:opacity-100">
                        <Maximize2 size={13} />
                      </span>
                    </div>
                    <p className="mt-2.5 font-title text-sm font-semibold text-burgundy">{photo.title}</p>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Two Signature Keepsakes ONLY (1 3D art + 1 River & Rishii) */}
        {signatureKeepsakes.length > 0 && (
          <div className="mt-24">
            <div className="mb-10 border-b border-gold/30 pb-4 text-center md:text-left">
              <h3 className="font-title text-3xl text-gold sm:text-4xl">
                {timelineContent.keepsakeHeading}
              </h3>
              <p className="mt-2 font-cinematic text-lg italic text-blush/85">
                {timelineContent.keepsakeSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {signatureKeepsakes.map((photo) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  onClick={() => openPhoto(photo)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.75 }}
                  className="group relative flex flex-col rounded-2xl border-2 border-gold/60 bg-darkRose/35 p-3.5 text-left shadow-2xl shadow-black/55"
                >
                  <FloralFrameAccent />
                  <div
                    className="relative w-full overflow-hidden rounded-xl bg-black/25"
                    style={{ aspectRatio: String(photo.aspectRatio ?? 1.5) }}
                  >
                    <AuthedImage
                      imageKey={photo.imageKey}
                      alt={photo.title}
                      variant="full"
                      progressive={true}
                      lazy={true}
                      className="h-full w-full object-contain transition duration-700 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-burgundy/80 p-1.5 text-gold opacity-0 transition group-hover:opacity-100">
                      <Maximize2 size={14} />
                    </span>
                  </div>
                  <p className="mt-3 font-title text-lg text-gold">{photo.title}</p>
                  {photo.caption && (
                    <p className="mt-1 font-cinematic text-base italic text-blush/85">{photo.caption}</p>
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 flex flex-col items-center gap-4">
          {revealedCount < totalWallCount && (
            <button
              type="button"
              onClick={() => setRevealedCount(totalWallCount)}
              className="text-xs uppercase tracking-[0.28em] text-blush/60 transition hover:text-gold"
            >
              Reveal all moments now
            </button>
          )}
          <button
            type="button"
            onClick={onContinue}
            className="min-h-[44px] rounded-full border border-gold/75 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-burgundy"
          >
            Continue to Her World
          </button>
        </div>
      </div>

      <PhotoLightbox
        photos={allPhotos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </motion.section>
  );
}
