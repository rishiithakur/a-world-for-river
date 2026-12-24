"use client";

import { motion } from "framer-motion";
import { Download, Heart, Sparkles } from "lucide-react";
import { surpriseInteractionsContent, turkishCardContent } from "@/config/content";
import { getBirthdayCollectionVideos } from "@/config/videos";
import { IS_STATIC_PREVIEW, getMediaUrl, hasDirectDriveMedia } from "@/lib/media-url";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { ProtectedVideoPlayer } from "@/components/shared/ProtectedVideoPlayer";

/**
 * Dedicated Birthday Wishes Page:
 * Showcases the Turkish Birthday card, heartfelt personal wishes,
 * romantic surprise cards, and featured birthday-wish video messages.
 */
export function BirthdayWishesPage() {
  const wishVideos = getBirthdayCollectionVideos().filter(
    (v) => v.section === "Birthday Wishes"
  );

  return (
    <section className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-20 pt-24 text-ivory sm:px-8 md:pt-28">
      <FloralEnvironment variant="petal-shower" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/85">
            Warmest Wishes · 25 December
          </p>
          <h1 className="text-shadow-gold mt-3 font-title text-4xl text-ivory sm:text-5xl">
            Birthday Wishes for River
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-xl">
            Words written from the heart in English and Turkish, wishing you joy, light, and every happiness.
          </p>
        </div>

        {/* Turkish Birthday Surprise Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative mt-10 rounded-3xl border-2 border-gold/60 bg-gradient-to-br from-darkRose/70 via-burgundy/85 to-darkRose/65 p-7 shadow-2xl shadow-black/70 sm:p-11"
        >
          <FloralFrameAccent />
          <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-gold">
            <Heart size={14} className="fill-rose text-rose" />
            <span>{turkishCardContent.eyebrow}</span>
          </div>
          <p className="mt-5 text-center font-cinematic text-2xl italic leading-relaxed text-ivory sm:text-3xl">
            &ldquo;{turkishCardContent.text}&rdquo;
          </p>
          <p className="mx-auto mt-5 max-w-3xl border-t border-gold/30 pt-4 text-center font-cinematic text-lg text-blush/90">
            {turkishCardContent.meaning}
          </p>
        </motion.div>

        {/* Three Little Love Notes */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            surpriseInteractionsContent.roseWhisper,
            surpriseInteractionsContent.strawberryNote,
            surpriseInteractionsContent.goldenOrnamentNote
          ].map((note, idx) => (
            <motion.div
              key={note.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.08, duration: 0.6 }}
              className="ivory-paper rounded-2xl border border-gold/55 p-6 text-burgundy shadow-xl"
            >
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-velvet">
                <Sparkles size={13} />
                <span>{note.label}</span>
              </div>
              <h2 className="mt-2 font-title text-2xl text-burgundy">{note.title}</h2>
              <p className="mt-2 font-cinematic text-lg leading-relaxed text-burgundy/90">
                {note.message}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Birthday Wish Video Messages */}
        {wishVideos.length > 0 && (
          <div className="mt-12 space-y-6">
            <div className="border-b border-gold/30 pb-3 text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-gold/80">Video Letters</p>
              <h2 className="mt-1 font-title text-3xl text-ivory">
                Spoken Birthday Wishes
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {wishVideos.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-gold/45 bg-black/40 p-4 shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-3">
                      <span className="rounded-full border border-gold/45 bg-darkRose/70 px-3 py-0.5 text-[10px] uppercase tracking-[0.2em] text-gold">
                        {v.shortLabel}
                      </span>
                      {(!IS_STATIC_PREVIEW || hasDirectDriveMedia(v.videoKey)) && (
                        <a
                          href={getMediaUrl(v.videoKey, "video-web", {
                            download: true,
                            filename: v.downloadFilename
                          })}
                          download={v.downloadFilename}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-burgundy"
                        >
                          <Download size={12} />
                          <span>Download</span>
                        </a>
                      )}
                    </div>
                    <div className="flex justify-center overflow-hidden rounded-xl border border-gold/35 bg-black p-1">
                      <ProtectedVideoPlayer
                        video={v}
                        className="max-h-[400px] w-auto max-w-full rounded-lg object-contain"
                      />
                    </div>
                  </div>
                  <div className="pt-4">
                    <h3 className="font-title text-xl text-ivory">{v.title}</h3>
                    <p className="mt-1 font-cinematic text-base text-blush/90">{v.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
