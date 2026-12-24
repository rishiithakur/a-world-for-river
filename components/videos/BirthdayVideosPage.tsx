"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Film,
  Heart,
  Pause,
  Play
} from "lucide-react";
import { getBirthdayCollectionVideos, getVideoSections } from "@/config/videos";
import { recoveredWrittenMessages } from "@/config/personal-messages";
import type { RiverVideo, VideoSection } from "@/types/video";
import { IS_STATIC_PREVIEW, getMediaUrl, hasDirectDriveMedia } from "@/lib/media-url";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import {
  ProtectedVideoPlayer,
  ProtectedVideoPoster
} from "@/components/shared/ProtectedVideoPlayer";
import { useDriveSession } from "@/components/drive/DriveSessionProvider";
import { DownloadQueueBar } from "@/components/shared/DownloadQueueBar";
import { useSequentialDownload } from "@/hooks/useSequentialDownload";

interface BirthdayVideosPageProps {
  mode: "personal" | "celebration";
}

const PERSONAL_SECTIONS = new Set<VideoSection>([
  "Personal Messages",
  "Birthday Wishes",
  "What I Love About You",
  "My Feelings and Promises",
  "Dreams of Our Future"
]);

const CELEBRATION_SECTIONS = new Set<VideoSection>([
  "Celebration & Special Memories",
  "Family Wishes & Christmas Love"
]);

function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Organized Video Experience separated cleanly by page purpose:
 * - "personal": Personal video letters from Rishii + Printed Letter reading
 * - "celebration": 25 December Celebration, Cake Song, All Gifts, & Family wishes
 * Includes fullscreen-capable theater player, custom thumbnails, individual downloads,
 * and sequential "Download All Videos" queue (zero ZIP archives).
 */
export function BirthdayVideosPage({ mode }: BirthdayVideosPageProps) {
  const videos = useMemo(() => {
    const allowed = mode === "personal" ? PERSONAL_SECTIONS : CELEBRATION_SECTIONS;
    return getBirthdayCollectionVideos().filter((v) => allowed.has(v.section));
  }, [mode]);

  const sections = useMemo(() => getVideoSections(videos), [videos]);
  const [activeSection, setActiveSection] = useState<"All" | VideoSection>("All");
  const [selectedVideoId, setSelectedVideoId] = useState<string>(videos[0]?.id ?? "");
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<HTMLVideoElement | null>(null);
  const drive = useDriveSession();
  const canDownload =
    !IS_STATIC_PREVIEW || Boolean(drive?.connected) || videos.some((v) => hasDirectDriveMedia(v.videoKey));
  const { state: dlState, startQueue, cancel: cancelDl, dismiss: dismissDl } = useSequentialDownload();

  const selectedIdx = useMemo(
    () => Math.max(0, videos.findIndex((v) => v.id === selectedVideoId)),
    [videos, selectedVideoId]
  );
  const activeVideo: RiverVideo | undefined = videos[selectedIdx] ?? videos[0];
  const activeWritten = activeVideo
    ? recoveredWrittenMessages.find((m) => m.videoKey === activeVideo.videoKey)
    : undefined;

  const displayedSections = useMemo(() => {
    if (activeSection === "All") return sections;
    return sections.filter((s) => s === activeSection);
  }, [sections, activeSection]);

  const filteredVideos = useMemo(() => {
    if (activeSection === "All") return videos;
    return videos.filter((v) => v.section === activeSection);
  }, [videos, activeSection]);

  function selectVideo(video: RiverVideo, autoScroll = true) {
    setIsPlaying(false);
    setSelectedVideoId(video.id);
    if (autoScroll) {
      setTimeout(() => {
        document.getElementById("video-letter-theater")?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  }

  function toggleTheaterPlayPause() {
    const el = playerRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }

  function stepVideo(delta: number) {
    if (videos.length === 0) return;
    const nextIdx = (selectedIdx + delta + videos.length) % videos.length;
    selectVideo(videos[nextIdx], false);
  }

  function handleDownloadAllVideos() {
    startQueue(
      filteredVideos.map((v) => ({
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

  const pageMeta =
    mode === "personal"
      ? {
          eyebrow: "Personal Video Letters & Promises",
          heading: "Messages I Recorded for You",
          subheading:
            "Each message recorded straight from my heart — good morning birthday wishes, what I love about you, my honest feelings, and our future."
        }
      : {
          eyebrow: "25 December 2026 · Your Special Day",
          heading: "Our Special Videos",
          subheading:
            "Your candlelit birthday song, our family's warm wishes, and every gift prepared for your day."
        };

  return (
    <section className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-20 pt-24 text-ivory sm:px-8 md:pt-28">
      <FloralEnvironment variant="petal-shower" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/85">{pageMeta.eyebrow}</p>
          <h1 className="text-shadow-gold mt-3 font-title text-4xl text-ivory sm:text-5xl">
            {pageMeta.heading}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-xl">
            {pageMeta.subheading}
          </p>
        </div>

        {/* Theater Player */}
        {activeVideo && (
          <div
            id="video-letter-theater"
            className="mt-10 rounded-[28px] border-2 border-gold/60 bg-gradient-to-b from-darkRose/55 via-burgundy/90 to-black/65 p-3 shadow-2xl shadow-black/75 sm:p-6"
          >
            <div className="grid items-center gap-7 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="relative flex justify-center overflow-hidden rounded-2xl border-2 border-gold/50 bg-black p-1 shadow-xl">
                  <ProtectedVideoPlayer
                    key={activeVideo.videoKey}
                    ref={playerRef}
                    video={activeVideo}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    className={
                      activeVideo.orientation === "portrait"
                        ? "max-h-[540px] w-auto max-w-full rounded-xl object-contain"
                        : "aspect-video w-full rounded-xl object-contain"
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-5 lg:col-span-5">
                <div className="ivory-paper rounded-2xl border border-gold/60 p-6 text-burgundy shadow-lg">
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.24em] text-velvet">
                    <span>{activeVideo.section}</span>
                    <span>
                      {selectedIdx + 1} / {videos.length}
                    </span>
                  </div>
                  <h2 className="mt-2 font-title text-2xl text-burgundy sm:text-3xl">
                    {activeVideo.title}
                  </h2>
                  <p className="mt-3 font-cinematic text-lg leading-relaxed text-burgundy/90">
                    {activeVideo.description}
                  </p>
                  {activeWritten && (
                    <div className="mt-4 space-y-2 border-t border-gold/30 pt-3">
                      {activeWritten.paragraphs.map((para, i) => (
                        <p key={i} className="font-cinematic text-base leading-relaxed text-burgundy/85">
                          {para}
                        </p>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gold/30 pt-3 text-xs text-darkRose/80">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} />
                      {formatDuration(activeVideo.durationSeconds)}
                    </span>
                    <span>·</span>
                    <span>{activeVideo.shortLabel}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!IS_STATIC_PREVIEW && (
                    <button
                      type="button"
                      onClick={toggleTheaterPlayPause}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-gold bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-burgundy transition hover:bg-ivory"
                    >
                      {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                      <span>{isPlaying ? "Pause Video" : "Play Video"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => stepVideo(-1)}
                    aria-label="Previous video"
                    className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-darkRose/70 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-gold transition hover:bg-gold hover:text-burgundy"
                  >
                    <ChevronLeft size={16} />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepVideo(1)}
                    aria-label="Next video"
                    className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-darkRose/70 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-gold transition hover:bg-gold hover:text-burgundy"
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>

                {(!IS_STATIC_PREVIEW || hasDirectDriveMedia(activeVideo.videoKey)) && (
                  <a
                    href={getMediaUrl(activeVideo.videoKey, "video-web", {
                      download: true,
                      filename: activeVideo.downloadFilename
                    })}
                    download={activeVideo.downloadFilename}
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-gold/55 bg-burgundy/80 px-4 py-2.5 text-xs uppercase tracking-[0.18em] text-gold transition hover:bg-gold hover:text-burgundy"
                  >
                    <Download size={14} />
                    <span>Download Video</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Filters + Sequential Download All Videos */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSection("All")}
              className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.2em] transition ${
                activeSection === "All"
                  ? "border-gold bg-gold font-medium text-burgundy"
                  : "border-gold/40 bg-darkRose/45 text-blush hover:border-gold"
              }`}
            >
              All ({videos.length})
            </button>
            {sections.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setActiveSection(sec)}
                className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.18em] transition ${
                  activeSection === sec
                    ? "border-gold bg-gold font-medium text-burgundy"
                    : "border-gold/40 bg-darkRose/45 text-blush hover:border-gold"
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          {canDownload && (
            <button
              type="button"
              onClick={handleDownloadAllVideos}
              disabled={dlState.active || filteredVideos.length === 0}
              className="inline-flex items-center gap-2 rounded-full border-2 border-gold bg-gold/15 px-5 py-2 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy disabled:opacity-50"
            >
              <Download size={14} />
              <span>Download All Videos ({filteredVideos.length})</span>
            </button>
          )}
        </div>

        {/* Organized Cards */}
        <div className="mt-10 space-y-12">
          {displayedSections.map((sec) => {
            const items = videos.filter((v) => v.section === sec);
            if (items.length === 0) return null;
            return (
              <div key={sec}>
                <div className="mb-5 flex items-center gap-3 border-b border-gold/30 pb-3">
                  <Heart size={16} className="fill-rose text-rose" />
                  <h2 className="font-title text-2xl text-ivory sm:text-3xl">{sec}</h2>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((video) => {
                    const isSelected = activeVideo?.id === video.id;
                    return (
                      <article
                        key={video.id}
                        className={`group flex flex-col overflow-hidden rounded-2xl border-2 p-2.5 shadow-xl shadow-black/50 transition ${
                          isSelected
                            ? "border-gold bg-gradient-to-b from-ivory to-blush/30 text-burgundy ring-2 ring-gold/50"
                            : "border-gold/45 bg-gradient-to-b from-ivory to-magnolia text-burgundy hover:border-gold"
                        }`}
                      >
                        <div
                          onClick={() => selectVideo(video, true)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") selectVideo(video, true);
                          }}
                          className="relative flex h-56 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-gold/40 bg-[#1a050c]"
                        >
                          <ProtectedVideoPoster
                            video={video}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                          <span className="absolute left-3 top-3 rounded-full border border-gold/50 bg-burgundy/85 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] text-gold">
                            {video.shortLabel}
                          </span>
                          <span className="absolute right-3 top-3 rounded-full border border-gold/35 bg-black/70 px-2.5 py-0.5 text-[11px] text-ivory">
                            {formatDuration(video.durationSeconds)}
                          </span>
                          <div className="absolute flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold bg-burgundy/85 text-gold shadow-lg transition group-hover:scale-110 group-hover:bg-gold group-hover:text-burgundy">
                            {isSelected && isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between px-2 pb-1 pt-4">
                          <div>
                            <h3 className="font-title text-xl text-burgundy">{video.title}</h3>
                            <p className="mt-2 font-cinematic text-base leading-relaxed text-burgundy/85">
                              {video.description}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gold/25 pt-3">
                            <button
                              type="button"
                              onClick={() => selectVideo(video, true)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-gold transition hover:bg-velvet hover:text-ivory"
                            >
                              <Film size={13} />
                              <span>{isSelected ? "Selected" : "Watch"}</span>
                            </button>

                            {(!IS_STATIC_PREVIEW || hasDirectDriveMedia(video.videoKey)) && (
                              <a
                                href={getMediaUrl(video.videoKey, "video-web", {
                                  download: true,
                                  filename: video.downloadFilename
                                })}
                                download={video.downloadFilename}
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 px-3.5 py-1.5 text-xs uppercase tracking-[0.16em] text-burgundy transition hover:bg-gold hover:text-burgundy"
                              >
                                <Download size={13} />
                                <span>Download</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <DownloadQueueBar state={dlState} onCancel={cancelDl} onDismiss={dismissDl} />
    </section>
  );
}
