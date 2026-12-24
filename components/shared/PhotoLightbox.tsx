"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import type { RiverPhoto } from "@/types/photo";
import {
  IS_STATIC_PREVIEW,
  getDirectDriveImageUrl,
  getMediaUrl,
  hasDirectDriveMedia
} from "@/lib/media-url";
import { useDriveSession } from "@/components/drive/DriveSessionProvider";
import { AuthedImage } from "@/components/shared/AuthedImage";

interface PhotoLightboxProps {
  photos: RiverPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

/**
 * Full-screen photo moment viewer with progressive Full-HD loading,
 * keyboard navigation (Escape / Left / Right), and aspect-ratio preservation.
 */
export function PhotoLightbox({ photos, activeIndex, onClose, onChangeIndex }: PhotoLightboxProps) {
  const drive = useDriveSession();
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length;
  const activePhoto = isOpen ? photos[activeIndex] : null;

  async function handleStaticSingleDownload(e: React.MouseEvent) {
    e.stopPropagation();
    if (!activePhoto) return;
    let blob: Blob | null = null;
    if (drive?.connected) {
      blob = await drive.fetchDriveMediaBlob(activePhoto.imageKey, "full");
    }
    if (!blob) {
      const direct = getDirectDriveImageUrl(activePhoto.imageKey, "original");
      if (!direct) return;
      const res = await fetch(direct, { referrerPolicy: "no-referrer" });
      if (!res.ok) return;
      blob = await res.blob();
    }
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = `${activePhoto.id}.webp`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(u), 1500);
  }

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && activeIndex !== null && activeIndex < photos.length - 1) {
        onChangeIndex(activeIndex + 1);
      } else if (e.key === "ArrowLeft" && activeIndex !== null && activeIndex > 0) {
        onChangeIndex(activeIndex - 1);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, activeIndex, photos.length, onClose, onChangeIndex]);

  return (
    <AnimatePresence>
      {isOpen && activePhoto && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md md:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close full-screen photo"
            className="absolute right-5 top-5 z-20 rounded-full border border-gold/40 bg-burgundy/80 p-2.5 text-gold transition hover:bg-gold hover:text-burgundy"
          >
            <X size={20} />
          </button>

          {activeIndex > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeIndex(activeIndex - 1);
              }}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-gold/40 bg-burgundy/80 p-2.5 text-gold transition hover:bg-gold hover:text-burgundy md:left-6"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          {activeIndex < photos.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeIndex(activeIndex + 1);
              }}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-gold/40 bg-burgundy/80 p-2.5 text-gold transition hover:bg-gold hover:text-burgundy md:right-6"
            >
              <ChevronRight size={22} />
            </button>
          )}

          <motion.div
            key={activePhoto.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
            className="relative flex max-h-[90vh] max-w-5xl flex-col items-center"
          >
            <div className="overflow-hidden rounded-xl border border-gold/40 bg-burgundy/50 shadow-2xl shadow-black/70">
              <AuthedImage
                imageKey={activePhoto.imageKey}
                alt={activePhoto.title}
                variant="full"
                progressive={true}
                lazy={false}
                className="max-h-[76vh] w-auto max-w-[90vw] object-contain"
              />
            </div>

            <div className="mt-4 text-center">
              <p className="font-title text-lg text-gold">{activePhoto.title}</p>
              {activePhoto.caption && (
                <p className="mt-1 font-cinematic text-base italic text-blush/90">{activePhoto.caption}</p>
              )}
              <p className="mt-1 text-xs uppercase tracking-[0.25em] text-ivory/50">
                {activeIndex + 1} / {photos.length}
                {activePhoto.year ? ` · ${activePhoto.year}` : ""}
              </p>
              {!IS_STATIC_PREVIEW ? (
                <a
                  href={getMediaUrl(activePhoto.imageKey, "full", {
                    download: true,
                    filename: `${activePhoto.id}.webp`
                  })}
                  download={`${activePhoto.id}.webp`}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/65 bg-burgundy/90 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy"
                >
                  <Download size={13} />
                  <span>Download Photograph</span>
                </a>
              ) : drive?.connected || hasDirectDriveMedia(activePhoto.imageKey) ? (
                <button
                  type="button"
                  onClick={handleStaticSingleDownload}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/65 bg-burgundy/90 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy"
                >
                  <Download size={13} />
                  <span>Download Photograph</span>
                </button>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
