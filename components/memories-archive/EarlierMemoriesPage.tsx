"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Download, Film, Heart, Lock, Maximize2, Play } from "lucide-react";
import { earlierMemoriesContent } from "@/config/content";
import { getEarlierMemoryPhotos, getFinalPortraitPhotos } from "@/config/photos";
import { getArchiveVideos } from "@/config/videos";
import type { RiverPhoto } from "@/types/photo";
import type { RiverVideo } from "@/types/video";
import { IS_STATIC_PREVIEW, getMediaUrl } from "@/lib/media-url";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import {
  ProtectedVideoPlayer,
  ProtectedVideoPoster
} from "@/components/shared/ProtectedVideoPlayer";

interface EarlierMemoriesPageProps {
  onVideoPlayStateChange?: (isPlaying: boolean) => void;
}

function formatDuration(sec: number): string {
  const t = Math.max(0, Math.round(sec));
  return `${Math.floor(t / 60)}:${(t % 60).toString().padStart(2, "0")}`;
}

/**
 * Separate "2025 & Earlier Memories" Experience:
 * Keeps 2025 birthday photos/videos, handwritten love sketches, earlier gifts,
 * and River's curated Final Photos portraits distinctly organized apart from Dec 2026.
 */
export function EarlierMemoriesPage({ onVideoPlayStateChange }: EarlierMemoriesPageProps) {
  const archivePhotos = useMemo(() => getEarlierMemoryPhotos(), []);
  const finalPortraits = useMemo(() => getFinalPortraitPhotos(), []);
  const archiveVideos = useMemo(() => getArchiveVideos(), []);

  const allViewablePhotos = useMemo(
    () => [...archivePhotos, ...finalPortraits],
    [archivePhotos, finalPortraits]
  );

  const categories = useMemo(() => {
    const groups = Array.from(
      new Set(archivePhotos.map((p) => p.memoryGroup).filter((g): g is string => Boolean(g)))
    );
    return ["All", ...groups];
  }, [archivePhotos]);

  const [selectedGroup, setSelectedGroup] = useState<string>("All");
  const [activeVideo, setActiveVideo] = useState<RiverVideo | null>(archiveVideos[0] ?? null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filteredPhotos = useMemo(() => {
    if (selectedGroup === "All") return archivePhotos;
    return archivePhotos.filter((p) => p.memoryGroup === selectedGroup);
  }, [archivePhotos, selectedGroup]);

  function openLightbox(photo: RiverPhoto) {
    const idx = allViewablePhotos.findIndex((p) => p.id === photo.id);
    if (idx >= 0) setLightboxIdx(idx);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-24 pt-24 text-ivory sm:px-8 md:pt-28"
    >
      <FloralEnvironment variant="magnolia-drift" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/85">
            {earlierMemoriesContent.eyebrow}
          </p>
          <h1 className="text-shadow-gold mt-3 font-title text-4xl text-ivory sm:text-5xl">
            {earlierMemoriesContent.heading}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-xl">
            {earlierMemoriesContent.subheading}
          </p>
        </div>

        {/* Archive Category Filter */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedGroup(cat)}
              className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.18em] transition ${
                selectedGroup === cat
                  ? "border-gold bg-gold font-medium text-burgundy"
                  : "border-gold/40 bg-darkRose/45 text-blush hover:border-gold"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Categorized Archive Photo Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo, idx) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ delay: Math.min(idx * 0.03, 0.3), duration: 0.45 }}
              className="group flex flex-col overflow-hidden rounded-2xl border-2 border-gold/45 bg-gradient-to-b from-ivory to-magnolia p-2.5 text-burgundy shadow-xl shadow-black/50"
            >
              <div
                onClick={() => openLightbox(photo)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") openLightbox(photo);
                }}
                className="relative h-64 cursor-pointer overflow-hidden rounded-xl border border-gold/40 bg-[#1e0710]"
              >
                <AuthedImage
                  imageKey={photo.imageKey}
                  alt={photo.title}
                  variant="medium"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                {photo.year && (
                  <span className="absolute left-3 top-3 rounded-full border border-gold/45 bg-burgundy/85 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-gold">
                    {photo.year}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between px-2 pb-1 pt-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-velvet">
                    {photo.memoryGroup ?? "Archive"}
                  </p>
                  <h3 className="mt-1 font-title text-lg text-burgundy">{photo.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-darkRose/80">{photo.caption}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-gold/25 pt-2.5">
                  <button
                    type="button"
                    onClick={() => openLightbox(photo)}
                    className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-velvet hover:text-burgundy"
                  >
                    <Maximize2 size={12} />
                    <span>Expand</span>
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

        {/* 2025 Birthday & Earlier Videos */}
        {archiveVideos.length > 0 && (
          <section className="mt-20 border-t border-gold/30 pt-14">
            <div className="mb-8 flex items-center gap-3">
              <Film size={20} className="text-gold" />
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-gold/80">
                  August & December 2025
                </p>
                <h2 className="font-title text-3xl text-ivory">Earlier Memory Videos</h2>
              </div>
            </div>

            {activeVideo && (
              <div className="mb-8 rounded-2xl border-2 border-gold/50 bg-black/45 p-4 sm:p-6">
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="flex justify-center rounded-xl border border-gold/35 bg-black p-1 lg:col-span-7">
                    <ProtectedVideoPlayer
                      key={activeVideo.videoKey}
                      video={activeVideo}
                      onPlay={() => onVideoPlayStateChange?.(true)}
                      onPause={() => onVideoPlayStateChange?.(false)}
                      onEnded={() => onVideoPlayStateChange?.(false)}
                      className={
                        activeVideo.orientation === "portrait"
                          ? "max-h-[460px] w-auto max-w-full rounded-lg object-contain"
                          : "aspect-video w-full rounded-lg object-contain"
                      }
                    />
                  </div>
                  <div className="space-y-4 lg:col-span-5">
                    <span className="inline-block rounded-full border border-gold/45 bg-darkRose/70 px-3 py-0.5 text-[10px] uppercase tracking-[0.22em] text-gold">
                      {activeVideo.shortLabel}
                    </span>
                    <h3 className="font-title text-2xl text-ivory">{activeVideo.title}</h3>
                    <p className="font-cinematic text-lg text-blush/90">
                      {activeVideo.description}
                    </p>
                    {IS_STATIC_PREVIEW ? (
                      <span className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-burgundy/60 px-4 py-2 text-xs uppercase tracking-[0.16em] text-gold/80">
                        <Lock size={13} />
                        <span>Protected Stream (Server Only)</span>
                      </span>
                    ) : (
                      <a
                        href={getMediaUrl(activeVideo.videoKey, "video-web", {
                          download: true,
                          filename: activeVideo.downloadFilename
                        })}
                        download={activeVideo.downloadFilename}
                        className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-burgundy/80 px-5 py-2 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy"
                      >
                        <Download size={14} />
                        <span>Download ({activeVideo.webSizeMb} MB)</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {archiveVideos.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-gold/40 bg-ivory p-2.5 text-burgundy shadow-lg"
                >
                  <div
                    onClick={() => {
                      onVideoPlayStateChange?.(false);
                      setActiveVideo(v);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setActiveVideo(v);
                    }}
                    className="group relative flex h-44 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-black"
                  >
                    <ProtectedVideoPoster
                      video={v}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] text-ivory">
                      <Clock size={10} />
                      {formatDuration(v.durationSeconds)}
                    </span>
                    <div className="absolute flex h-11 w-11 items-center justify-center rounded-full border border-gold bg-burgundy/85 text-gold transition group-hover:bg-gold group-hover:text-burgundy">
                      <Play size={18} className="ml-0.5" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between px-1.5 pt-3">
                    <div>
                      <h4 className="font-title text-base text-burgundy">{v.title}</h4>
                      <p className="mt-1 text-xs text-darkRose/80">{v.description}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-gold/25 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveVideo(v)}
                        className="text-xs font-medium uppercase tracking-[0.16em] text-velvet"
                      >
                        Play Above
                      </button>
                      {IS_STATIC_PREVIEW ? (
                        <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-darkRose/75">
                          <Lock size={11} />
                          <span>Protected</span>
                        </span>
                      ) : (
                        <a
                          href={getMediaUrl(v.videoKey, "video-web", {
                            download: true,
                            filename: v.downloadFilename
                          })}
                          download={v.downloadFilename}
                          className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.14em] text-burgundy hover:text-velvet"
                        >
                          <Download size={12} />
                          <span>Download</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Curated Final Photos Collection */}
        {finalPortraits.length > 0 && (
          <section className="mt-20 border-t border-gold/30 pt-14">
            <div className="mb-8 flex items-center gap-3">
              <Heart size={18} className="fill-rose text-rose" />
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-gold/80">
                  Final Photos Collection
                </p>
                <h2 className="font-title text-3xl text-ivory">
                  Timeless Curated Portraits of River
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {finalPortraits.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openLightbox(p)}
                  className="group overflow-hidden rounded-xl border border-gold/45 bg-ivory/95 p-1.5 shadow-lg transition hover:-translate-y-1 hover:border-gold"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-lg bg-[#1d060f]">
                    <AuthedImage
                      imageKey={p.imageKey}
                      alt={p.title}
                      variant="thumb"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-1.5 truncate px-1 text-center font-cinematic text-xs text-burgundy">
                    {p.title}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <PhotoLightbox
        photos={allViewablePhotos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={(next) => setLightboxIdx(next)}
      />
    </motion.div>
  );
}
