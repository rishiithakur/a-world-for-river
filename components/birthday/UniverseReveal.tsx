"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Maximize2 } from "lucide-react";
import { universeRevealContent, surpriseInteractionsContent } from "@/config/content";
import { getBirthdayCakePhoto } from "@/config/photos";
import { AuthedImage } from "@/components/shared/AuthedImage";
import { PhotoLightbox } from "@/components/shared/PhotoLightbox";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { RoseBloom } from "@/components/floral/RoseBloom";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { FloatingBalloons } from "@/components/celebration/FloatingBalloons";
import { BirthdayCake } from "@/components/celebration/BirthdayCake";
import { ConfettiBurst } from "@/components/celebration/ConfettiBurst";

/**
 * Scene 02 — Surprise Birthday Reveal:
 * Opens with a gift-box surprise reveal, bursting into glossy 3D balloons,
 * celebratory confetti, framed birthday wishes, a large display of the
 * "Happy Birthday River" cake photo (swappable when the original cake photo
 * is supplied), and the interactive 3-tiered candle-blowing & cake-cutting cake.
 */
export function UniverseReveal({ onContinue }: { onContinue: () => void }) {
  const [opened, setOpened] = useState(false);
  const [confettiOn, setConfettiOn] = useState(false);
  const [cakeLightboxIdx, setCakeLightboxIdx] = useState<number | null>(null);
  const cakePhoto = useMemo(() => getBirthdayCakePhoto(), []);

  function triggerConfetti() {
    setConfettiOn(false);
    setTimeout(() => setConfettiOn(true), 40);
  }

  function openSurprise() {
    setOpened(true);
    triggerConfetti();
  }

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-4 py-16 text-center sm:px-6 md:py-20"
    >
      <FloralEnvironment variant="petal-shower" />
      {opened && <FloatingBalloons />}
      <ConfettiBurst active={confettiOn} />

      <div className="relative z-20 flex w-full max-w-4xl flex-col items-center">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="gift-box"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.12 }}
              transition={{ duration: 0.65 }}
              className="flex flex-col items-center px-4"
            >
              <p className="text-[11px] uppercase tracking-[0.38em] text-gold/85 sm:text-xs">
                {universeRevealContent.eyebrow}
              </p>

              <motion.button
                type="button"
                onClick={openSurprise}
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                animate={{ y: [0, -8, 0] }}
                transition={{ y: { duration: 3, repeat: Infinity, ease: "easeInOut" } }}
                className="relative mt-10 flex h-44 w-44 flex-col items-center justify-center rounded-3xl border-2 border-gold/75 bg-gradient-to-br from-velvet/70 via-darkRose/80 to-burgundy shadow-[0_0_60px_rgba(201,166,107,0.35)] sm:h-52 sm:w-52"
              >
                <FloralFrameAccent />
                <Gift size={56} className="text-gold drop-shadow" />
                <span className="mt-4 font-title text-sm uppercase tracking-[0.22em] text-ivory">
                  Tap to Open
                </span>
              </motion.button>

              <h1 className="text-shadow-gold mt-8 font-title text-3xl text-ivory sm:text-5xl">
                {universeRevealContent.unboxTitle}
              </h1>
              <p className="mt-3 max-w-md font-cinematic text-lg italic text-blush/85 sm:text-xl">
                {universeRevealContent.unboxSubtitle}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="celebration"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="flex w-full flex-col items-center"
            >
              <p className="text-[11px] uppercase tracking-[0.38em] text-gold/90 sm:text-xs">
                {universeRevealContent.eyebrow}
              </p>

              <motion.h1
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25, duration: 1, ease: "easeOut" }}
                className="text-shadow-gold mt-4 font-title text-4xl font-bold leading-tight tracking-wide text-gold sm:text-6xl md:text-7xl lg:text-8xl"
              >
                {universeRevealContent.heading}
              </motion.h1>

              {/* Golden-framed celebratory message card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65, duration: 0.9 }}
                className="relative mt-8 w-full max-w-3xl rounded-3xl border-2 border-gold/55 bg-darkRose/45 px-5 py-8 shadow-2xl shadow-black/60 backdrop-blur-sm sm:px-10 sm:py-11"
              >
                <FloralFrameAccent />
                <div className="space-y-4 sm:space-y-5">
                  {universeRevealContent.paragraphs.map((para, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + i * 0.3, duration: 0.8 }}
                      className="font-cinematic text-lg leading-relaxed text-ivory/95 sm:text-xl md:text-2xl"
                    >
                      {para}
                    </motion.p>
                  ))}
                </div>

                <p className="mt-7 font-title text-xl font-semibold italic text-gold sm:text-3xl">
                  {universeRevealContent.turkishHighlight}
                </p>

                <p className="mt-2 font-script text-3xl text-blush sm:text-5xl">
                  {universeRevealContent.closingHighlight}
                </p>
              </motion.div>

              {/* Large Featured "Happy Birthday River" Cake Photograph */}
              {cakePhoto && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.9 }}
                  className="mt-12 w-full max-w-xl"
                >
                  <button
                    type="button"
                    onClick={() => setCakeLightboxIdx(0)}
                    className="group relative flex w-full flex-col rounded-3xl border-2 border-gold/70 bg-magnolia p-3.5 pb-6 text-center text-burgundy shadow-[0_0_55px_rgba(201,166,107,0.3)] transition duration-500 hover:-translate-y-1 sm:p-4 sm:pb-7"
                  >
                    <FloralFrameAccent />
                    <div
                      className="relative w-full overflow-hidden rounded-2xl bg-burgundy/10"
                      style={{ aspectRatio: String(cakePhoto.aspectRatio ?? 1) }}
                    >
                      <AuthedImage
                        imageKey={cakePhoto.imageKey}
                        alt={cakePhoto.title}
                        variant="full"
                        progressive={true}
                        lazy={false}
                        className="h-full w-full object-contain transition duration-700 group-hover:scale-[1.03]"
                      />
                      <span className="absolute right-3 top-3 rounded-full bg-burgundy/80 p-2 text-gold opacity-0 transition group-hover:opacity-100">
                        <Maximize2 size={16} />
                      </span>
                    </div>
                    <p className="mt-4 font-title text-xl font-semibold text-burgundy sm:text-2xl">
                      {cakePhoto.title}
                    </p>
                    {cakePhoto.caption && (
                      <p className="mt-1 font-cinematic text-base italic text-darkRose sm:text-lg">
                        {cakePhoto.caption}
                      </p>
                    )}
                  </button>
                </motion.div>
              )}

              {/* Realistic 3-Tiered Interactive Candle-Blowing & Cake-Cutting Cake */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.85 }}
                className="relative mt-10 w-full max-w-xl rounded-3xl border border-gold/45 bg-darkRose/30 px-4 py-8 shadow-2xl backdrop-blur-sm sm:px-8"
              >
                <p className="text-[11px] uppercase tracking-[0.32em] text-dustyRose sm:text-xs">
                  Make a Wish · Tap Any Floating Balloon to Pop!
                </p>
                <div className="mt-4">
                  <BirthdayCake onCandlesBlown={triggerConfetti} showAgeTopper={false} />
                </div>
              </motion.div>

              {/* Interactive blooming rose */}
              <div className="mt-10 flex flex-col items-center">
                <RoseBloom
                  size={84}
                  interactive={true}
                  whisperTitle={surpriseInteractionsContent.roseWhisper.title}
                  whisperText={surpriseInteractionsContent.roseWhisper.message}
                  autoBloomDelay={0.2}
                />
                <span className="mt-1 text-[11px] uppercase tracking-[0.26em] text-blush/65">
                  {surpriseInteractionsContent.roseWhisper.label}
                </span>
              </div>

              <button
                type="button"
                onClick={onContinue}
                className="mt-10 min-h-[44px] rounded-full border border-gold/75 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-burgundy"
              >
                Begin Her Story
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {cakePhoto && (
        <PhotoLightbox
          photos={[cakePhoto]}
          activeIndex={cakeLightboxIdx}
          onClose={() => setCakeLightboxIdx(null)}
          onChangeIndex={setCakeLightboxIdx}
        />
      )}
    </motion.section>
  );
}
