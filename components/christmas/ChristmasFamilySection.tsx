"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Download, Gift, Heart, Lock, Pause, Play, Sparkles, TreePine } from "lucide-react";
import { christmasFamilyContent } from "@/config/content";
import { generatedRiverVideos } from "@/config/generated-videos";
import { IS_STATIC_PREVIEW, getMediaUrl } from "@/lib/media-url";
import { ProtectedVideoPlayer } from "@/components/shared/ProtectedVideoPlayer";

interface ChristmasFamilySectionProps {
  onMediaPlayStateChange?: (isPlaying: boolean) => void;
}

/**
 * Separate Festive Christmas 2026 Tribute Section for River & River's Family.
 * Visually distinct emerald-evergreen, warm ivory snow, and champagne-gold borders.
 */
export function ChristmasFamilySection({ onMediaPlayStateChange }: ChristmasFamilySectionProps) {
  const familyVideo = generatedRiverVideos.find((v) => v.videoKey === "vid-cele-family");
  const [playingFamilyVideo, setPlayingFamilyVideo] = useState(false);

  return (
    <section
      id="christmas-family-section"
      className="relative overflow-hidden border-y border-gold/40 bg-gradient-to-b from-[#0f291e] via-[#133527] to-[#0c2017] px-4 py-16 text-ivory sm:px-8 md:py-24"
    >
      {/* Subtle festive snowflakes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {[10, 22, 37, 51, 68, 82, 91].map((leftPct, i) => (
          <motion.span
            key={leftPct}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: ["0%", "105%"], opacity: [0, 0.55, 0] }}
            transition={{
              duration: 9 + (i % 4) * 2.5,
              repeat: Infinity,
              delay: i * 1.1,
              ease: "linear"
            }}
            style={{ left: `${leftPct}%` }}
            className="absolute top-0 text-xs text-gold/70"
          >
            ❄
          </motion.span>
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="rounded-[28px] border-2 border-gold/60 bg-gradient-to-br from-[#163a2b]/95 via-[#0f281d]/95 to-[#1a1316]/90 p-1.5 shadow-2xl shadow-black/70">
          <div className="rounded-[22px] border border-gold/35 bg-[radial-gradient(circle_at_top,rgba(201,166,107,0.12),transparent_65%)] px-6 py-10 sm:px-12 sm:py-14">
            {/* Corner ornaments */}
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-[#8B1E2B]/35 px-4 py-1.5 text-[11px] uppercase tracking-[0.28em] text-gold">
                <TreePine size={14} className="text-emerald-300" />
                <span>{christmasFamilyContent.badge}</span>
                <Sparkles size={14} className="text-gold" />
              </div>

              <h2 className="mt-5 font-title text-3xl text-ivory sm:text-5xl">
                {christmasFamilyContent.heading}
              </h2>
              <p className="mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-xl">
                {christmasFamilyContent.subheading}
              </p>

              <div className="my-7 flex items-center gap-3">
                <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-gold/70" />
                <Heart size={16} className="fill-rose text-rose" />
                <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-gold/70" />
              </div>
            </div>

            <div className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-gold/30 bg-ivory/95 px-6 py-8 text-burgundy shadow-xl sm:px-10">
              {christmasFamilyContent.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="font-cinematic text-lg leading-relaxed text-burgundy sm:text-[1.28rem]"
                >
                  {p}
                </p>
              ))}
              <p className="whitespace-pre-line pt-2 font-script text-2xl text-darkRose sm:text-3xl">
                {christmasFamilyContent.signature}
              </p>
            </div>

            {familyVideo && (
              <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-gold/45 bg-black/35 p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Gift size={18} className="text-gold" />
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.25em] text-gold/80">
                        Christmas & Birthday Wishes From Home
                      </p>
                      <h3 className="font-title text-xl text-ivory">{familyVideo.title}</h3>
                    </div>
                  </div>
                  {IS_STATIC_PREVIEW ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-burgundy/60 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] text-gold/85">
                      <Lock size={12} />
                      <span>Private Server Download Only</span>
                    </span>
                  ) : (
                    <a
                      href={getMediaUrl(familyVideo.videoKey, "video-web", {
                        download: true,
                        filename: familyVideo.downloadFilename
                      })}
                      download={familyVideo.downloadFilename}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-burgundy/70 px-3.5 py-1.5 text-xs uppercase tracking-[0.18em] text-gold transition hover:bg-gold hover:text-burgundy"
                    >
                      <Download size={13} />
                      <span>Download Video</span>
                    </a>
                  )}
                </div>

                <div className="overflow-hidden rounded-xl border border-gold/35 bg-black">
                  <ProtectedVideoPlayer
                    video={familyVideo}
                    onPlay={() => {
                      setPlayingFamilyVideo(true);
                      onMediaPlayStateChange?.(true);
                    }}
                    onPause={() => {
                      setPlayingFamilyVideo(false);
                      onMediaPlayStateChange?.(false);
                    }}
                    onEnded={() => {
                      setPlayingFamilyVideo(false);
                      onMediaPlayStateChange?.(false);
                    }}
                    className="aspect-video w-full object-contain"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-magnolia/75">
                  <span>{familyVideo.description}</span>
                  <span className="inline-flex items-center gap-1 text-gold">
                    {playingFamilyVideo ? <Pause size={12} /> : <Play size={12} />}
                    <span>{Math.round(familyVideo.durationSeconds)}s</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
