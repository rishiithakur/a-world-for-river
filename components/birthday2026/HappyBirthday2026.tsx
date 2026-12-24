"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Images,
  Lock,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX
} from "lucide-react";
import { happyBirthday2026Content } from "@/config/content";
import { getBirthday2026Photos } from "@/config/photos";
import type { RiverPhoto } from "@/types/photo";
import { IS_STATIC_PREVIEW, getMediaUrl } from "@/lib/media-url";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { ChristmasFamilySection } from "@/components/christmas/ChristmasFamilySection";

interface HappyBirthday2026Props {
  musicMuted: boolean;
  onToggleMusic: () => void;
  onVideoPlayStateChange?: (isPlaying: boolean) => void;
  onNavigateVideos: () => void;
  onNavigateMemories2025: () => void;
  onStartStory: () => void;
}

/**
 * Primary New Page — "Happy Birthday – 2026":
 * Showcases December 2026 birthday photos, celebration, cake, printed love letter,
 * and gifts in an animated 2-second auto-advancing luxury portrait frame with
 * "View All Photos" expandable gallery + separate Christmas & Family section below.
 */
export function HappyBirthday2026({
  musicMuted,
  onToggleMusic,
  onVideoPlayStateChange,
  onNavigateVideos,
  onNavigateMemories2025,
  onStartStory
}: HappyBirthday2026Props) {
  const photos = useMemo(() => getBirthday2026Photos(), []);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showAllGallery, setShowAllGallery] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Strict 2-second automatic photo advance unless paused or lightbox is open
  useEffect(() => {
    if (paused || lightboxIdx !== null || photos.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % photos.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [paused, lightboxIdx, photos.length]);

  const groups = useMemo(() => {
    const uniq = Array.from(
      new Set(photos.map((p) => p.memoryGroup).filter((g): g is string => Boolean(g)))
    );
    return ["All", ...uniq];
  }, [photos]);

  const filteredGalleryPhotos = useMemo(() => {
    if (selectedGroup === "All") return photos;
    return photos.filter((p) => p.memoryGroup === selectedGroup);
  }, [photos, selectedGroup]);

  const currentPhoto = photos[activeIdx];

  function openLightbox(photo: RiverPhoto) {
    const idx = photos.findIndex((p) => p.id === photo.id);
    if (idx >= 0) setLightboxIdx(idx);
  }

  function stepPrev() {
    if (photos.length === 0) return;
    setActiveIdx((i) => (i - 1 + photos.length) % photos.length);
  }

  function stepNext() {
    if (photos.length === 0) return;
    setActiveIdx((i) => (i + 1) % photos.length);
  }

  function handleViewAllPhotos() {
    setShowAllGallery(true);
    setTimeout(() => {
      document.getElementById("birthday-2026-all-photos")?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      className="min-h-screen bg-burgundy text-ivory"
    >
      {/* Hero + Cinematic 2-Second Slideshow */}
      <section className="garden-vignette relative overflow-hidden px-4 pb-16 pt-24 sm:px-8 md:pb-24 md:pt-28">
        <FloralEnvironment variant="golden-aura" />

        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.38em] text-gold/85">
              {happyBirthday2026Content.eyebrow}
            </p>
            <h1 className="text-shadow-gold mt-3 font-title text-4xl tracking-wide text-ivory sm:text-6xl">
              {happyBirthday2026Content.heading}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-xl">
              {happyBirthday2026Content.subheading}
            </p>

            {/* Quick actions bar including Music mute/unmute */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onToggleMusic}
                className="inline-flex items-center gap-2 rounded-full border border-gold/55 bg-darkRose/70 px-4 py-2 text-xs uppercase tracking-[0.2em] text-gold backdrop-blur-sm transition hover:bg-gold hover:text-burgundy"
              >
                {musicMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>{musicMuted ? "Unmute Birthday Music" : "Music Playing · Mute"}</span>
              </button>
              <button
                type="button"
                onClick={onNavigateVideos}
                className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-gold/15 px-4 py-2 text-xs uppercase tracking-[0.2em] text-ivory transition hover:bg-gold hover:text-burgundy"
              >
                <Film size={14} />
                <span>Watch Video Messages</span>
              </button>
            </div>
          </div>

          {/* Luxury Framed Cinematic Reel */}
          {currentPhoto && (
            <div className="mt-10 rounded-[28px] border-2 border-gold/60 bg-gradient-to-b from-darkRose/55 via-burgundy/85 to-darkRose/65 p-2 shadow-2xl shadow-black/75 sm:p-4">
              <div className="relative rounded-[22px] border border-gold/40 bg-burgundy/60 p-4 sm:p-7">
                <FloralFrameAccent />

                {/* Top Reel Controls */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-gold/85">
                    <Sparkles size={14} />
                    <span>
                      Moment {activeIdx + 1} of {photos.length}
                    </span>
                    {currentPhoto.memoryGroup && (
                      <span className="hidden rounded-full border border-gold/35 bg-darkRose/50 px-2.5 py-0.5 text-[10px] text-blush sm:inline-block">
                        {currentPhoto.memoryGroup}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={stepPrev}
                      aria-label="Previous photograph"
                      className="rounded-full border border-gold/45 bg-burgundy/80 p-2 text-gold transition hover:bg-gold hover:text-burgundy"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaused((p) => !p)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-darkRose/75 px-3.5 py-1.5 text-xs uppercase tracking-[0.18em] text-gold transition hover:bg-gold hover:text-burgundy"
                    >
                      {paused ? <Play size={13} /> : <Pause size={13} />}
                      <span>{paused ? "Play Reel" : "Pause"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stepNext}
                      aria-label="Next photograph"
                      className="rounded-full border border-gold/45 bg-burgundy/80 p-2 text-gold transition hover:bg-gold hover:text-burgundy"
                    >
                      <ChevronRight size={16} />
                    </button>
                    {!IS_STATIC_PREVIEW && (
                      <a
                        href={getMediaUrl(currentPhoto.imageKey, "full", {
                          download: true,
                          filename: `${currentPhoto.id}.webp`
                        })}
                        download={`${currentPhoto.id}.webp`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-burgundy/80 px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-ivory/90 transition hover:bg-gold hover:text-burgundy"
                      >
                        <Download size={13} />
                        <span className="hidden sm:inline">Save Photo</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Inner Framed Photo Viewport */}
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <div
                      onClick={() => openLightbox(currentPhoto)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") openLightbox(currentPhoto);
                      }}
                      className="group relative flex h-[380px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-gold/50 bg-[#1a060e] p-2 shadow-inner sm:h-[480px]"
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentPhoto.id}
                          initial={{ opacity: 0, scale: 1.02 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.99 }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                          className="relative flex h-full w-full items-center justify-center"
                        >
                          <AuthedImage
                            imageKey={currentPhoto.imageKey}
                            alt={currentPhoto.title}
                            variant="full"
                            lazy={false}
                            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
                          />
                        </motion.div>
                      </AnimatePresence>

                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-burgundy/85 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-gold opacity-85 transition group-hover:opacity-100">
                        <Maximize2 size={12} />
                        <span>Expand</span>
                      </span>
                    </div>
                  </div>

                  {/* Right Side Romantic Caption & Navigation Preview */}
                  <div className="flex flex-col justify-between space-y-5 lg:col-span-4">
                    <div className="ivory-paper rounded-2xl border border-gold/60 p-6 text-burgundy shadow-xl">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-velvet">
                        {currentPhoto.memoryGroup ?? "Birthday 2026"}
                      </p>
                      <h2 className="mt-2 font-title text-2xl text-burgundy">
                        {currentPhoto.title}
                      </h2>
                      <p className="mt-3 font-cinematic text-lg leading-relaxed text-burgundy/90">
                        {currentPhoto.caption}
                      </p>
                      <p className="mt-4 border-t border-gold/30 pt-3 text-xs text-darkRose/75">
                        {happyBirthday2026Content.slideshowNote}
                      </p>
                    </div>

                    {/* Mini Interactive Filmstrip */}
                    <div className="rounded-2xl border border-gold/35 bg-black/30 p-3">
                      <p className="mb-2 text-[10px] uppercase tracking-[0.26em] text-gold/80">
                        Jump to Any Celebration Moment
                      </p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {photos.slice(0, 12).map((p, idx) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setActiveIdx(idx);
                              setPaused(true);
                            }}
                            className={`overflow-hidden rounded-md border transition ${
                              idx === activeIdx
                                ? "border-gold ring-2 ring-gold/60"
                                : "border-gold/25 opacity-70 hover:opacity-100"
                            }`}
                          >
                            <AuthedImage
                              imageKey={p.imageKey}
                              alt={p.title}
                              variant="thumb"
                              className="h-11 w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleViewAllPhotos}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-gold bg-gradient-to-r from-velvet via-darkRose to-velvet px-6 py-3.5 text-xs font-medium uppercase tracking-[0.25em] text-ivory shadow-lg shadow-black/50 transition hover:scale-[1.01] hover:border-ivory"
                    >
                      <Images size={16} className="text-gold" />
                      <span>View All Photos ({photos.length})</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Complete Expandable Photo Gallery */}
          {showAllGallery && (
            <motion.div
              id="birthday-2026-all-photos"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mt-14"
            >
              <div className="mb-8 flex flex-col items-center justify-between gap-4 border-b border-gold/30 pb-6 md:flex-row">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-gold/80">
                    Complete 2026 Collection
                  </p>
                  <h2 className="mt-1 font-title text-3xl text-ivory">
                    Every Photograph From Your Celebration
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {groups.map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setSelectedGroup(grp)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs uppercase tracking-[0.18em] transition ${
                        selectedGroup === grp
                          ? "border-gold bg-gold text-burgundy font-medium"
                          : "border-gold/40 bg-darkRose/45 text-blush hover:border-gold"
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredGalleryPhotos.map((photo, idx) => (
                  <motion.div
                    key={photo.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ delay: Math.min(idx * 0.03, 0.3), duration: 0.5 }}
                    className="group flex flex-col overflow-hidden rounded-2xl border-2 border-gold/45 bg-gradient-to-b from-ivory to-magnolia p-2.5 text-burgundy shadow-xl shadow-black/50"
                  >
                    <div
                      onClick={() => openLightbox(photo)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") openLightbox(photo);
                      }}
                      className="relative flex h-64 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-gold/40 bg-[#220912]"
                    >
                      <AuthedImage
                        imageKey={photo.imageKey}
                        alt={photo.title}
                        variant="medium"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between px-2 pb-1 pt-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.22em] text-velvet">
                          {photo.memoryGroup ?? "Birthday 2026"}
                        </p>
                        <h3 className="mt-1 font-title text-lg text-burgundy">{photo.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-darkRose/80">
                          {photo.caption}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-gold/25 pt-2.5">
                        <button
                          type="button"
                          onClick={() => openLightbox(photo)}
                          className="text-xs font-medium uppercase tracking-[0.16em] text-velvet hover:text-burgundy"
                        >
                          View Full Size
                        </button>
                        {IS_STATIC_PREVIEW ? (
                          <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-darkRose/75">
                            <Lock size={11} />
                            <span>Protected</span>
                          </span>
                        ) : (
                          <a
                            href={getMediaUrl(photo.imageKey, "full", {
                              download: true,
                              filename: `${photo.id}.webp`
                            })}
                            download={`${photo.id}.webp`}
                            className="inline-flex items-center gap-1 rounded-full border border-gold/55 px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-burgundy transition hover:bg-burgundy hover:text-gold"
                          >
                            <Download size={12} />
                            <span>Save</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Separate Festive Christmas Theme & Message for River's Family */}
      <ChristmasFamilySection onMediaPlayStateChange={onVideoPlayStateChange} />

      {/* Gentle Footer Navigation */}
      <section className="border-t border-gold/25 bg-burgundy px-4 py-14 text-center">
        <p className="text-xs uppercase tracking-[0.32em] text-gold/80">Continue Exploring</p>
        <h3 className="mt-2 font-title text-2xl text-ivory sm:text-3xl">
          There Is Still More Waiting For You, River
        </h3>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onNavigateVideos}
            className="rounded-full border-2 border-gold bg-gold/15 px-7 py-3 text-xs uppercase tracking-[0.24em] text-gold transition hover:bg-gold hover:text-burgundy"
          >
            Birthday Videos & Messages
          </button>
          <button
            type="button"
            onClick={onNavigateMemories2025}
            className="rounded-full border border-gold/55 bg-darkRose/55 px-7 py-3 text-xs uppercase tracking-[0.24em] text-ivory transition hover:border-gold hover:bg-darkRose"
          >
            2025 & Earlier Memories
          </button>
          <button
            type="button"
            onClick={onStartStory}
            className="rounded-full border border-rose/45 bg-transparent px-7 py-3 text-xs uppercase tracking-[0.24em] text-blush transition hover:border-gold hover:text-gold"
          >
            Read Our Story Journey
          </button>
        </div>
      </section>

      <PhotoLightbox
        photos={photos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={(next) => setLightboxIdx(next)}
      />
    </motion.div>
  );
}
