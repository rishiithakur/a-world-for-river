"use client";

import { motion } from "framer-motion";
import { Download, Heart, Sparkles } from "lucide-react";
import { recoveredWrittenMessages } from "@/config/personal-messages";
import { getAllVideos } from "@/config/videos";
import { IS_STATIC_PREVIEW, getMediaUrl, hasDirectDriveMedia } from "@/lib/media-url";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { ProtectedVideoPlayer } from "@/components/shared/ProtectedVideoPlayer";

const FUTURE_MESSAGE_IDS = new Set([
  "intro-commitments",
  "feelings-and-truth",
  "dreams-of-future"
]);

/**
 * Dedicated Page — "Dreams of Our Future":
 * Brings together Rishii's heartfelt words and recorded messages about
 * commitments, honest feelings, future together, and dreams of their little family.
 */
export function DreamsOfFuturePage() {
  const sections = recoveredWrittenMessages.filter((m) => FUTURE_MESSAGE_IDS.has(m.id));
  const videos = getAllVideos();

  return (
    <section className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-20 pt-24 text-ivory sm:px-8 md:pt-28">
      <FloralEnvironment variant="golden-aura" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/85">
            Promises, Prayers &amp; Tomorrow
          </p>
          <h1 className="text-shadow-gold mt-3 font-title text-4xl text-ivory sm:text-5xl">
            Dreams of Our Future
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-xl">
            My promises, honest feelings, and every little dream I pray for us and the family we
            hope to build one day.
          </p>
        </div>

        <div className="mt-10 space-y-10">
          {sections.map((msg, idx) => {
            const linkedVideo = msg.videoKey
              ? videos.find((v) => v.videoKey === msg.videoKey)
              : undefined;
            return (
              <motion.article
                key={msg.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ delay: idx * 0.08, duration: 0.6 }}
                className="relative rounded-3xl border-2 border-gold/55 bg-darkRose/45 p-6 shadow-2xl shadow-black/60 backdrop-blur-sm sm:p-10"
              >
                <FloralFrameAccent />
                <div className="grid items-center gap-8 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-gold">
                      <Sparkles size={13} />
                      <span>{msg.eyebrow}</span>
                    </div>
                    <h2 className="font-title text-2xl text-ivory sm:text-3xl">{msg.title}</h2>
                    <div className="space-y-3">
                      {msg.paragraphs.map((p, i) => (
                        <p
                          key={i}
                          className="font-cinematic text-lg leading-relaxed text-ivory/95 sm:text-xl"
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                    {msg.highlight && (
                      <p className="flex items-center gap-2 border-t border-gold/25 pt-4 font-cinematic text-xl italic text-gold">
                        <Heart size={15} className="fill-rose text-rose" />
                        <span>{msg.highlight}</span>
                      </p>
                    )}
                  </div>

                  {linkedVideo && (
                    <div className="space-y-3 lg:col-span-5">
                      <div className="flex justify-center overflow-hidden rounded-2xl border border-gold/45 bg-black p-1 shadow-xl">
                        <ProtectedVideoPlayer
                          video={linkedVideo}
                          className="max-h-[380px] w-auto max-w-full rounded-xl object-contain"
                        />
                      </div>
                      {(!IS_STATIC_PREVIEW || hasDirectDriveMedia(linkedVideo.videoKey)) && (
                        <div className="text-center">
                          <a
                            href={getMediaUrl(linkedVideo.videoKey, "video-web", {
                              download: true,
                              filename: linkedVideo.downloadFilename
                            })}
                            download={linkedVideo.downloadFilename}
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-gold/55 bg-burgundy/80 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-gold transition hover:bg-gold hover:text-burgundy"
                          >
                            <Download size={13} />
                            <span>Download Video</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
