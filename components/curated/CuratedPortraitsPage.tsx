"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Download, Heart, Maximize2 } from "lucide-react";
import { getAllCuratedPhotos, getFinalPortraitPhotos } from "@/config/photos";
import type { RiverPhoto } from "@/types/photo";
import { IS_STATIC_PREVIEW, getMediaUrl, hasDirectDriveMedia } from "@/lib/media-url";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { useDriveSession } from "@/components/drive/DriveSessionProvider";
import { DownloadQueueBar } from "@/components/shared/DownloadQueueBar";
import { useSequentialDownload } from "@/hooks/useSequentialDownload";

/**
 * Dedicated "Curated Portraits & Keepsakes" Page:
 * Displays all 18 Final Photos portraits (river-001..river-018) and
 * surviving signature keepsakes with fullscreen Lightbox and sequential download queue.
 */
export function CuratedPortraitsPage() {
  const portraits = useMemo(() => getFinalPortraitPhotos(), []);
  const keepsakes = useMemo(
    () =>
      getAllCuratedPhotos().filter(
        (p) => p.assetKind === "special_artwork" && !p.excludedFromShowcase
      ),
    []
  );
  const allDisplayed = useMemo(() => [...portraits, ...keepsakes], [portraits, keepsakes]);

  const [filter, setFilter] = useState<"all" | "portraits" | "keepsakes">("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const drive = useDriveSession();
  const canDownload =
    !IS_STATIC_PREVIEW || Boolean(drive?.connected) || allDisplayed.some((p) => hasDirectDriveMedia(p.imageKey));
  const { state: dlState, startQueue, cancel: cancelDl, dismiss: dismissDl } = useSequentialDownload();

  const displayed = useMemo(() => {
    if (filter === "portraits") return portraits;
    if (filter === "keepsakes") return keepsakes;
    return allDisplayed;
  }, [filter, portraits, keepsakes, allDisplayed]);

  function openLightbox(photo: RiverPhoto) {
    const idx = allDisplayed.findIndex((p) => p.id === photo.id);
    if (idx >= 0) setLightboxIdx(idx);
  }

  function handleDownloadAll() {
    startQueue(
      displayed.map((p) => ({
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

  return (
    <section className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-20 pt-24 text-ivory sm:px-8 md:pt-28">
      <FloralEnvironment variant="golden-aura" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/85">
            Final Photos &amp; Signature Keepsakes
          </p>
          <h1 className="text-shadow-gold mt-3 font-title text-4xl text-ivory sm:text-5xl">
            Curated Portraits of River
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-xl">
            Every selected portrait from childhood through today, alongside the bespoke keepsakes crafted for your birthday.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: `All (${allDisplayed.length})` },
              { id: "portraits", label: `Portraits (${portraits.length})` },
              { id: "keepsakes", label: `Gifts & Keepsakes (${keepsakes.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as "all" | "portraits" | "keepsakes")}
                className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.18em] transition ${
                  filter === tab.id
                    ? "border-gold bg-gold font-medium text-burgundy"
                    : "border-gold/40 bg-darkRose/45 text-blush hover:border-gold"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {canDownload && (
            <button
              type="button"
              onClick={handleDownloadAll}
              disabled={dlState.active || displayed.length === 0}
              className="inline-flex items-center gap-2 rounded-full border-2 border-gold bg-gold/15 px-5 py-2 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy disabled:opacity-50"
            >
              <Download size={14} />
              <span>Download All Photos ({displayed.length})</span>
            </button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((photo, idx) => (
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
                className="relative h-72 cursor-pointer overflow-hidden rounded-xl border border-gold/40 bg-[#1e0710]"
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
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-velvet">
                    <Heart size={10} className="fill-rose text-rose" />
                    <span>{photo.assetKind === "special_artwork" ? "Birthday Keepsake" : photo.category}</span>
                  </div>
                  <h2 className="mt-1 font-title text-lg text-burgundy">{photo.title}</h2>
                  {photo.caption && (
                    <p className="mt-1 text-xs leading-relaxed text-darkRose/80">{photo.caption}</p>
                  )}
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
      </div>

      <PhotoLightbox
        photos={allDisplayed}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={(next) => setLightboxIdx(next)}
      />

      <DownloadQueueBar state={dlState} onCancel={cancelDl} onDismiss={dismissDl} />
    </section>
  );
}
