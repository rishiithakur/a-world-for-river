"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { letterContent } from "@/config/content";
import { printedBirthdayLetter } from "@/config/personal-messages";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";

/**
 * Scene 07 — A Letter From Rishii:
 * Elaborate wax-sealed envelope that slowly opens to reveal warm ivory
 * letter paper written in expressive romantic typography.
 */
export function LoveLetter({ onContinue }: { onContinue: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-5 pb-20 pt-24 md:pt-28"
    >
      <FloralEnvironment variant="golden-aura" />

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center">
        <p className="text-xs uppercase tracking-[0.42em] text-gold/85">{letterContent.eyebrow}</p>
        <h2 className="text-shadow-gold mt-2 text-center font-title text-4xl text-ivory sm:text-5xl">
          {letterContent.heading}
        </h2>

        <div className="mt-12 flex w-full justify-center">
          <AnimatePresence mode="wait">
            {!open ? (
              <motion.button
                key="envelope"
                type="button"
                onClick={() => setOpen(true)}
                initial={{ opacity: 0, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.04, y: -12 }}
                whileHover={{ scale: 1.03, y: -3 }}
                transition={{ duration: 0.7 }}
                className="group relative flex h-64 w-full max-w-md flex-col items-center justify-center overflow-hidden rounded-xl border border-gold/55 bg-gradient-to-b from-darkRose/80 to-burgundy shadow-2xl shadow-black/70"
              >
                {/* Envelope triangular flap */}
                <div className="absolute inset-x-0 top-0 h-36 border-b border-gold/40 bg-velvet/35 [clip-path:polygon(0_0,50%_72%,100%_0)] transition-transform duration-700 group-hover:translate-y-0.5" />

                {/* Wax seal */}
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-gold/70 bg-velvet shadow-lg shadow-black/50">
                  <span className="font-script text-2xl text-ivory">R</span>
                </div>

                <span className="relative z-10 mt-5 font-script text-3xl text-gold sm:text-4xl">
                  {letterContent.envelopeLabel}
                </span>
                <span className="relative z-10 mt-2 text-[11px] uppercase tracking-[0.3em] text-blush/75">
                  {letterContent.envelopePrompt}
                </span>
              </motion.button>
            ) : (
              <motion.article
                key="letter"
                initial={{ opacity: 0, y: 36, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 1.15, ease: "easeOut" }}
                className="ivory-paper relative w-full max-w-3xl rounded-2xl border border-gold/55 px-7 py-10 text-left text-burgundy shadow-2xl shadow-black/70 sm:px-14 sm:py-14"
              >
                {/* Subtle golden botanical corner flourish */}
                <div className="pointer-events-none absolute right-5 top-5 opacity-45">
                  <svg viewBox="0 0 48 48" className="h-10 w-10">
                    <path d="M24 34 C16 27, 14 17, 24 11 C34 17, 32 27, 24 34 Z" fill="#A83F59" />
                    <circle cx="24" cy="22" r="3" fill="#C9A66B" />
                  </svg>
                </div>

                <p className="font-script text-3xl text-darkRose sm:text-4xl">
                  {letterContent.salutation}
                </p>

                <div className="mt-7 space-y-5">
                  {letterContent.paragraphs.map((para, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ delay: Math.min(0.15 + i * 0.07, 0.7), duration: 0.75 }}
                      className="font-cinematic text-xl leading-relaxed text-burgundy sm:text-[1.35rem]"
                    >
                      {para}
                    </motion.p>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.8 }}
                  className="mt-8 text-center sm:text-left"
                >
                  <p className="font-title text-2xl font-semibold italic text-darkRose sm:text-3xl">
                    {letterContent.turkishHighlight}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9 }}
                  className="mt-8 border-t border-gold/35 pt-6"
                >
                  <p className="whitespace-pre-line font-script text-3xl leading-snug text-velvet sm:text-4xl">
                    {letterContent.closingSignature}
                  </p>
                </motion.div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>

        {open && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            type="button"
            onClick={onContinue}
            className="mt-12 rounded-full border border-gold/70 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-burgundy"
          >
            Continue
          </motion.button>
        )}

        {/* Printed & Framed Birthday Letter preserved verbatim */}
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.85 }}
          className="ivory-paper relative mt-14 w-full max-w-3xl rounded-2xl border-2 border-gold/55 px-7 py-10 text-left text-burgundy shadow-2xl shadow-black/70 sm:px-14 sm:py-12"
        >
          <p className="text-xs uppercase tracking-[0.28em] text-velvet">
            {printedBirthdayLetter.eyebrow}
          </p>
          <h3 className="mt-2 font-title text-2xl text-burgundy sm:text-3xl">
            {printedBirthdayLetter.title}
          </h3>
          <p className="mt-5 font-script text-3xl text-darkRose">
            {printedBirthdayLetter.salutation}
          </p>
          <div className="mt-5 space-y-4">
            {printedBirthdayLetter.paragraphs.map((p, idx) => (
              <p key={idx} className="font-cinematic text-xl leading-relaxed text-burgundy">
                {p}
              </p>
            ))}
          </div>
          <p className="mt-6 font-title text-xl font-semibold italic text-darkRose">
            {printedBirthdayLetter.turkishSignoff}
          </p>
          <p className="mt-4 whitespace-pre-line font-script text-3xl text-velvet">
            {printedBirthdayLetter.signature}
          </p>
        </motion.article>
      </div>
    </motion.section>
  );
}
