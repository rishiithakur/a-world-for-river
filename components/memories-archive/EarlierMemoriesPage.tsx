"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Download, Film, Maximize2, Play } from "lucide-react";
import { getEarlierMemoryPhotos } from "@/config/photos";
import { getArchiveVideos } from "@/config/videos";
import type { RiverPhoto } from "@/types/photo";
import type { RiverVideo } from "@/types/video";
import { IS_STATIC_PREVIEW, getMediaUrl, hasDirectDriveMedia } from "@/lib/media-url";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import {
  ProtectedVideoPlayer,
  ProtectedVideoPoster
} from "@/components/shared/ProtectedVideoPlayer";
import { useDriveSession } from "@/components/drive/DriveSessionProvider";
import { DownloadQueueBar } from "@/components/shared/DownloadQueueBar";
import { useSequentialDownload } from "@/hooks/useSequentialDownload";

interface EarlierMemoriesPageProps {
  era: "2025" | "early-2026";
}

function formatDuration(sec: number): string {
  const t = Math.max(0, Math.round(sec));
  return `${Math.floor(t / 60)}:${(t % 60).toString().padStart(2, "0")}`;
}

/**
 * Separated Archive Pages:
 * - era="2025": December & August 2025 birthday celebrations, necklaces, sketches, & 6 archive videos
 * - era="early-2026": Feb 2026 red roses/penguin/chocolates gifts & May 2026 handwritten notes/snapshots
 * Includes sequential "Download All Photos" & "Download All Videos" queues without ZIP archives.
 */
export function EarlierMemoriesPage({ era }: EarlierMemoriesPageProps) {
  const targetYear = era === "2025" ? 2025 : 2026;
  const archivePhotos = useMemo(
    () => getEarlierMemoryPhotos().filter((p) => (p.year ?? 2025) === targetYear),
    [targetYear]
  );
  const archiveVideos = useMemo(
    () => (era === "2025" ? getArchiveVideos() : []),
    [era]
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
  const drive = useDriveSession();
  const canDownload =
    !IS_STATIC_PREVIEW ||
    Boolean(drive?.connected) ||
    archivePhotos.some((p) => hasDirectDriveMedia(p.imageKey)) ||
    archiveVideos.some((v) => hasDirectDriveMedia(v.videoKey));
  const { state: dlState, startQueue, cancel: cancelDl, dismiss: dismissDl } = useSequentialDownload();

  const filteredPhotos = useMemo(() => {
    if (selectedGroup === "All") return archivePhotos;
    return archivePhotos.filter((p) => p.memoryGroup === selectedGroup);
  }, [archivePhotos, selectedGroup]);

  function openLightbox(photo: RiverPhoto) {
    const idx = archivePhotos.findIndex((p) => p.id === photo.id);
    if (idx >= 0) setLightboxIdx(idx);
  }

  function handleDownloadAllPhotos() {
    startQueue(
      filteredPhotos.map((p) => ({
        id: p.id,
        mediaKey: p.imageKey,
        variant: "original",
        url: getMediaUrl(p.imageKey, "original", {
          download: true,
          filename: `${p.id}.jpg`
        }),
        filename: `${p.id}.jpg`,
        label: p.title
      }))
    );
  }

  function handleDownloadAllVideos() {
    startQueue(
      archiveVideos.map((v) => ({
        id: v.id,
        mediaKey: v.videoKey,
        variant: "video-web",
        url: getMediaUrl(v.videoKey, "video-web", {
          download: true,
          filename: v.downloadFilename
        }),
        filename: v.downloadFilename,
        label: v.title
      }))
    );
  }

  const header =
    era === "2025"
      ? {
          eyebrow: "2025 — The Memories That Started It All",
          heading: "Our 2025 Memories",
          subheading:
            "Original 2025 photographs and videos — last December's birthday celebration, custom 'River' & 'Irmak' necklaces, and handwritten notes."
        }
      : {
          eyebrow: "2026 — More Moments, More Memories",
          heading: "Our 2026 Memories",
          subheading:
            "Roses, penguin keepsakes, handwritten drawings, and birthday preparation memories from throughout the year."
        };

  return (
    <section className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-20 pt-24 text-ivory sm:px-8 md:pt-28">
      <FloralEnvironment variant="magnolia-drift" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/85">{header.eyebrow}</p>
          <h1 className="text-shadow-gold mt-3 font-title text-4xl text-ivory sm:text-5xl">
            {header.heading}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-xl">
            {header.subheading}
          </p>
        </div>

        {/* Category Filter & Download All Photos */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-5">
          <div className="flex flex-wrap items-center gap-2">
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

          {canDownload && filteredPhotos.length > 0 && (
            <button
              type="button"
              onClick={handleDownloadAllPhotos}
              disabled={dlState.active}
              className="inline-flex items-center gap-2 rounded-full border-2 border-gold bg-gold/15 px-5 py-2 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy disabled:opacity-50"
            >
              <Download size={14} />
              <span>Download All Photos ({filteredPhotos.length})</span>
            </button>
          )}
        </div>

        {/* Photos Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo, idx) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ delay: Math.min(idx * 0.03, 0.25), duration: 0.45 }}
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
                    {photo.memoryGroup ?? "Memory"}
                  </p>
                  <h2 className="mt-1 font-title text-lg text-burgundy">{photo.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-darkRose/80">{photo.caption}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-gold/25 pt-2.5">
                  <button
                    type="button"
                    onClick={() => openLightbox(photo)}
                    className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-velvet hover:text-burgundy"
                  >
                    <Maximize2 size={12} />
                    <span>Full Screen</span>
                  </button>
                  {!IS_STATIC_PREVIEW ? (
                    <a
                      href={getMediaUrl(photo.imageKey, "full", {
                        download: true,
                        filename: `${photo.id}.webp`
                      })}
                      download={`${photo.id}.webp`}
                      className="inline-flex items-center gap-1 rounded-full border border-gold/55 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-burgundy transition hover:bg-burgundy hover:text-gold"
                    >
                      <Download size={12} />
                      <span>Download</span>
                    </a>
                  ) : hasDirectDriveMedia(photo.imageKey) || drive?.connected ? (
                    <button
                      type="button"
                      onClick={() =>
                        startQueue([
                          {
                            id: photo.id,
                            mediaKey: photo.imageKey,
                            variant: "original",
                            url: getMediaUrl(photo.imageKey, "original", {
                              download: true,
                              filename: `${photo.id}.jpg`
                            }),
                            filename: `${photo.id}.jpg`,
                            label: photo.title
                          }
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-gold/55 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-burgundy transition hover:bg-burgundy hover:text-gold"
                    >
                      <Download size={12} />
                      <span>Download</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 2025 Videos */}
        {archiveVideos.length > 0 && (
          <div className="mt-20 border-t border-gold/30 pt-14">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Film size={20} className="text-gold" />
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-gold/80">
                    August &amp; December 2025
                  </p>
                  <h2 className="font-title text-3xl text-ivory">2025 Memory Videos</h2>
                </div>
              </div>

              {canDownload && (
                <button
                  type="button"
                  onClick={handleDownloadAllVideos}
                  disabled={dlState.active}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-gold bg-gold/15 px-5 py-2 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy disabled:opacity-50"
                >
                  <Download size={14} />
                  <span>Download All 2025 Videos ({archiveVideos.length})</span>
                </button>
              )}
            </div>

            {activeVideo && (
              <div className="mb-8 rounded-2xl border-2 border-gold/50 bg-black/45 p-4 sm:p-6">
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="flex justify-center rounded-xl border border-gold/35 bg-black p-1 lg:col-span-7">
                    <ProtectedVideoPlayer
                      key={activeVideo.videoKey}
                      video={activeVideo}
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
                    <p className="font-cinematic text-lg text-blush/90">{activeVideo.description}</p>
                    {(!IS_STATIC_PREVIEW || hasDirectDriveMedia(activeVideo.videoKey)) && (
                      <a
                        href={getMediaUrl(activeVideo.videoKey, "video-web", {
                          download: true,
                          filename: activeVideo.downloadFilename
                        })}
                        download={activeVideo.downloadFilename}
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-burgundy/80 px-5 py-2 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy"
                      >
                        <Download size={14} />
                        <span>Download Video</span>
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
                    onClick={() => setActiveVideo(v)}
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
                      {(!IS_STATIC_PREVIEW || hasDirectDriveMedia(v.videoKey)) && (
                        <a
                          href={getMediaUrl(v.videoKey, "video-web", {
                            download: true,
                            filename: v.downloadFilename
                          })}
                          download={v.downloadFilename}
                          rel="noopener noreferrer"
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
          </div>
        )}
      </div>

      <PhotoLightbox
        photos={archivePhotos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={(next) => setLightboxIdx(next)}
      />

      <DownloadQueueBar state={dlState} onCancel={cancelDl} onDismiss={dismissDl} />
    </section>
  );
}
