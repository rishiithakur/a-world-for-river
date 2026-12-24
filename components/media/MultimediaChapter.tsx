"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Film, Mic } from "lucide-react";
import { multimediaContent } from "@/config/content";
import { IS_STATIC_PREVIEW } from "@/lib/media-url";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";

interface MediaAvailability {
  availableVideos: string[];
  audio: boolean;
}

/**
 * Scene 07 — Something I Want You to Hear and See:
 * Private authenticated multimedia chapter supporting one or multiple personal
 * birthday videos (birthday-video, birthday-video-2..4) and a personal voice
 * message, with graceful placeholders until files are supplied inside
 * /private-media/video/ and /private-media/audio/.
 */
export function MultimediaChapter({ onContinue }: { onContinue: () => void }) {
  const [availability, setAvailability] = useState<MediaAvailability>({
    availableVideos: [],
    audio: false
  });
  const [posterUrl, setPosterUrl] = useState<string | undefined>(undefined);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (IS_STATIC_PREVIEW) {
      setChecked(true);
      return;
    }
    let active = true;
    let revokedPoster: string | null = null;

    fetch("/api/media?check=personal")
      .then((r) => (r.ok ? r.json() : { availableVideos: [], audio: false }))
      .then((data) => {
        if (active) {
          const videos = Array.isArray(data.availableVideos)
            ? data.availableVideos
            : data.video
              ? ["birthday-video"]
              : [];
          setAvailability({ availableVideos: videos, audio: Boolean(data.audio) });
          setChecked(true);
        }
      })
      .catch(() => {
        if (active) setChecked(true);
      });

    fetch("/api/media?key=river-019&variant=medium")
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!active || !blob) return;
        revokedPoster = URL.createObjectURL(blob);
        setPosterUrl(revokedPoster);
      })
      .catch(() => {});

    return () => {
      active = false;
      if (revokedPoster) URL.revokeObjectURL(revokedPoster);
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-4 py-16 text-center sm:px-6 md:py-20"
    >
      <FloralEnvironment variant="golden-aura" />

      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center">
        <p className="text-[11px] uppercase tracking-[0.38em] text-gold/85 sm:text-xs">
          {multimediaContent.eyebrow}
        </p>
        <h2 className="text-shadow-gold mt-3 font-title text-3xl text-ivory sm:text-5xl md:text-6xl">
          {multimediaContent.heading}
        </h2>
        <p className="mt-4 max-w-2xl font-cinematic text-lg italic leading-relaxed text-blush/90 sm:text-xl">
          {multimediaContent.intro}
        </p>

        <div className="mt-12 grid w-full grid-cols-1 gap-8 md:grid-cols-2">
          {/* Personal Birthday Video(s) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className={`flex flex-col justify-between rounded-2xl border border-gold/45 bg-darkRose/35 p-5 text-left shadow-2xl shadow-black/50 backdrop-blur-sm sm:p-6 ${
              availability.availableVideos.length > 1 ? "md:col-span-2" : ""
            }`}
          >
            <div>
              <div className="flex items-center gap-3 text-gold">
                <Film size={20} />
                <h3 className="font-title text-2xl text-ivory">{multimediaContent.videoTitle}</h3>
              </div>

              {availability.availableVideos.length > 0 ? (
                <div
                  className={`mt-5 grid gap-5 ${
                    availability.availableVideos.length > 1 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  {availability.availableVideos.map((videoKey, idx) => (
                    <div key={videoKey} className="overflow-hidden rounded-xl border border-gold/40 bg-black/50">
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        poster={posterUrl}
                        src={`/api/media?key=${encodeURIComponent(videoKey)}&variant=video`}
                        className="aspect-video w-full object-contain"
                      />
                      {availability.availableVideos.length > 1 && (
                        <p className="px-3 py-2 font-cinematic text-sm italic text-blush">
                          Celebration Clip {idx + 1}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 flex aspect-video flex-col items-center justify-center rounded-xl border border-dashed border-gold/40 bg-burgundy/60 px-6 py-8 text-center">
                  <Film size={32} className="text-gold/65" />
                  <p className="mt-3 font-title text-lg text-gold">
                    {checked ? multimediaContent.videoPlaceholderTitle : "Opening…"}
                  </p>
                  <p className="mt-2 font-cinematic text-base italic leading-relaxed text-blush/85">
                    {multimediaContent.videoPlaceholderNote}
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Personal Voice Message */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.8 }}
            className="flex flex-col justify-between rounded-2xl border border-gold/45 bg-darkRose/35 p-5 text-left shadow-2xl shadow-black/50 backdrop-blur-sm sm:p-6"
          >
            <div>
              <div className="flex items-center gap-3 text-gold">
                <Mic size={20} />
                <h3 className="font-title text-2xl text-ivory">{multimediaContent.audioTitle}</h3>
              </div>

              {availability.audio ? (
                <div className="ivory-paper mt-5 flex aspect-video flex-col items-center justify-center rounded-xl border border-gold/50 px-6 py-6 text-center text-burgundy">
                  <Mic size={30} className="text-velvet" />
                  <p className="mt-3 font-title text-lg text-darkRose">Press play to listen</p>
                  <audio
                    controls
                    preload="metadata"
                    src="/api/media?key=voice-message&variant=audio"
                    className="mt-5 w-full max-w-xs"
                  />
                </div>
              ) : (
                <div className="mt-5 flex aspect-video flex-col items-center justify-center rounded-xl border border-dashed border-gold/40 bg-burgundy/60 px-6 py-8 text-center">
                  <Mic size={32} className="text-gold/65" />
                  <p className="mt-3 font-title text-lg text-gold">
                    {checked ? multimediaContent.audioPlaceholderTitle : "Opening…"}
                  </p>
                  <p className="mt-2 font-cinematic text-base italic leading-relaxed text-blush/85">
                    {multimediaContent.audioPlaceholderNote}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-14 min-h-[44px] rounded-full border border-gold/70 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-burgundy"
        >
          Continue
        </button>
      </div>
    </motion.section>
  );
}
