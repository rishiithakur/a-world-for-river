"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
import { finaleContent, letterContent, turkishCardContent } from "@/config/content";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { RoseBloom } from "@/components/floral/RoseBloom";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { ButterflyFlight } from "@/components/floral/SurpriseInteractions";

/**
 * Scene 09 — The Grand Finale & Personal Letter:
 * Emotional climax of the experience. Presents:
 * 1. Final floral composition + large "HAPPY BIRTHDAY, RIVER" reveal
 * 2. Separate floral-framed Turkish birthday surprise card
 * 3. Animated wax-sealed envelope revealing "A Special Letter, Just for You, My River"
 * 4. Animated handwritten signature from Rishii
 */
export function Finale() {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [showTurkishMeaning, setShowTurkishMeaning] = useState(false);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.1 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-5 pb-24 pt-28 text-center"
    >
      <FloralEnvironment variant="blooming-finale" />

      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
        {/* Final floral ornament & blooming rose */}
        <div className="flex items-center gap-4">
          <ButterflyFlight />
          <RoseBloom
            size={104}
            interactive={true}
            whisperTitle="My Magnolia"
            whisperText="Every bloom in this garden was grown to celebrate you."
            autoBloomDelay={0.25}
          />
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.9 }}
          className="mt-6 text-xs uppercase tracking-[0.42em] text-gold/90"
        >
          {finaleContent.eyebrow}
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7, duration: 1.2 }}
          className="text-shadow-gold mt-3 font-title text-5xl font-bold tracking-wide text-gold sm:text-6xl md:text-7xl"
        >
          {finaleContent.heading}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.9 }}
          className="mt-4 max-w-2xl font-cinematic text-xl italic leading-relaxed text-blush/95 sm:text-2xl"
        >
          {finaleContent.subheading}
        </motion.p>

        {/* Separate Turkish Birthday Message Surprise Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9 }}
          className="relative mt-14 w-full max-w-2xl rounded-3xl border border-gold/50 bg-darkRose/45 px-7 py-9 text-center shadow-2xl shadow-black/55 backdrop-blur-sm sm:px-12"
        >
          <FloralFrameAccent />
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-gold">
            <Heart size={13} className="fill-velvet text-gold" />
            <span>{turkishCardContent.eyebrow}</span>
          </div>

          <p className="mt-5 font-cinematic text-2xl italic leading-relaxed text-ivory sm:text-[1.65rem]">
            {turkishCardContent.text}
          </p>

          <button
            type="button"
            onClick={() => setShowTurkishMeaning((v) => !v)}
            className="mt-5 text-[11px] uppercase tracking-[0.26em] text-dustyRose/80 underline-offset-4 transition hover:text-gold hover:underline"
          >
            {showTurkishMeaning ? "Hide English translation" : "Read English meaning"}
          </button>

          <AnimatePresence>
            {showTurkishMeaning && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 overflow-hidden font-cinematic text-base italic leading-relaxed text-blush/85"
              >
                {turkishCardContent.meaning}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Chapter 09 Emotional Highlight: The Personal Letter */}
        <div className="mt-20 w-full">
          <p className="text-xs uppercase tracking-[0.42em] text-gold/85">{letterContent.eyebrow}</p>
          <h3 className="text-shadow-gold mt-3 font-title text-3xl text-ivory sm:text-5xl">
            {letterContent.heading}
          </h3>

          <div className="mt-10 flex w-full justify-center">
            <AnimatePresence mode="wait">
              {!envelopeOpen ? (
                <motion.button
                  key="envelope"
                  type="button"
                  onClick={() => setEnvelopeOpen(true)}
                  initial={{ opacity: 0, scale: 0.93, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.04, y: -12 }}
                  whileHover={{ scale: 1.03, y: -3 }}
                  transition={{ duration: 0.7 }}
                  className="group relative flex h-64 w-full max-w-md flex-col items-center justify-center overflow-hidden rounded-2xl border border-gold/60 bg-gradient-to-b from-darkRose/85 to-burgundy px-6 shadow-2xl shadow-black/75"
                >
                  {/* Animated envelope flap */}
                  <div className="absolute inset-x-0 top-0 h-36 border-b border-gold/45 bg-velvet/35 [clip-path:polygon(0_0,50%_72%,100%_0)] transition-transform duration-700 group-hover:translate-y-0.5" />

                  {/* Crimson wax seal */}
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-gold/75 bg-velvet shadow-lg shadow-black/50">
                    <span className="font-script text-2xl text-ivory">R</span>
                  </div>

                  <span className="relative z-10 mt-5 font-script text-3xl text-gold sm:text-4xl">
                    {letterContent.envelopeLabel}
                  </span>
                  <span className="relative z-10 mt-2 text-[11px] uppercase tracking-[0.28em] text-blush/80">
                    {letterContent.envelopePrompt}
                  </span>
                </motion.button>
              ) : (
                <motion.article
                  key="letter"
                  initial={{ opacity: 0, y: 36, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  className="ivory-paper relative w-full max-w-3xl rounded-2xl border border-gold/60 px-7 py-10 text-left text-burgundy shadow-2xl shadow-black/75 sm:px-14 sm:py-14"
                >
                  <FloralFrameAccent />

                  <p className="font-script text-3xl text-darkRose sm:text-4xl">
                    {letterContent.salutation}
                  </p>

                  <div className="mt-7 space-y-5">
                    {letterContent.paragraphs.map((para, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ delay: Math.min(0.12 + i * 0.05, 0.55), duration: 0.7 }}
                        className="font-cinematic text-xl leading-relaxed text-burgundy sm:text-[1.35rem]"
                      >
                        {para}
                      </motion.p>
                    ))}
                  </div>

                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.85 }}
                    className="mt-8 font-title text-2xl font-semibold italic text-darkRose sm:text-3xl"
                  >
                    {letterContent.turkishHighlight}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.95 }}
                    className="mt-8 border-t border-gold/40 pt-6"
                  >
                    <p className="whitespace-pre-line font-script text-3xl leading-snug text-velvet sm:text-4xl">
                      {letterContent.closingSignature}
                    </p>
                  </motion.div>
                </motion.article>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Animated Handwritten Final Signature */}
        {envelopeOpen && (
          <motion.div
            initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.3 }}
            animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
            transition={{ delay: 0.8, duration: 2.2, ease: "easeInOut" }}
            className="mt-14"
          >
            <p className="text-shadow-gold font-script text-6xl text-gold sm:text-7xl">
              {letterContent.handwrittenFinal}
            </p>
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}
