"use client";

import { motion } from "framer-motion";
import { Feather, Heart } from "lucide-react";
import { personalHeartNote } from "@/config/personal-messages";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { RoseBloom } from "@/components/floral/RoseBloom";

function renderFormattedText(paragraph: string) {
  const parts = paragraph.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-burgundy">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/**
 * Standalone Page — "A Personal Note from My Heart":
 * Styled as an intimate handwritten love letter on warm ivory parchment
 * framed in champagne gold, comfortable across phones, tablets, desktops, and TVs.
 */
export function PersonalHeartNotePage({ onContinue }: { onContinue?: () => void }) {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-20 pt-24 text-ivory sm:px-6 md:px-10 md:pt-28"
    >
      <FloralEnvironment variant="golden-aura" />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.34em] text-gold/90">
            <Feather size={13} />
            <span>For My River</span>
            <Feather size={13} />
          </div>

          <h1 className="text-shadow-gold mt-3 font-title text-3xl leading-tight text-ivory sm:text-5xl lg:text-6xl">
            {personalHeartNote.title}
          </h1>

          <p className="mt-3 font-cinematic text-xl italic text-blush/90 sm:text-2xl">
            {personalHeartNote.subtitle}
          </p>
        </motion.div>

        <motion.article
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.95, ease: "easeOut" }}
          className="ivory-paper relative mt-10 w-full rounded-[28px] border-2 border-gold/65 px-6 py-9 text-left text-burgundy shadow-2xl shadow-black/75 sm:px-12 sm:py-12 md:px-16 md:py-14"
        >
          <FloralFrameAccent />

          <div className="flex items-center justify-between border-b border-gold/35 pb-5">
            <p className="font-script text-4xl text-darkRose sm:text-5xl">
              {personalHeartNote.salutation}
            </p>
            <div className="hidden sm:block">
              <RoseBloom size={52} autoBloomDelay={0.35} />
            </div>
          </div>

          <div className="mt-8 space-y-10">
            {personalHeartNote.sections.map((section, secIdx) => (
              <motion.div
                key={section.heading ?? `opening-${secIdx}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.7 }}
                className="space-y-4 sm:space-y-5"
              >
                {section.heading && (
                  <div className="border-t border-gold/30 pt-7">
                    <div className="flex items-center gap-2.5">
                      <Heart size={15} className="shrink-0 fill-velvet text-velvet" />
                      <h2 className="font-title text-2xl font-semibold text-darkRose sm:text-3xl">
                        {section.heading}
                      </h2>
                    </div>
                  </div>
                )}

                {section.paragraphs.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className="font-cinematic text-lg leading-[1.82] text-burgundy/95 sm:text-xl sm:leading-[1.88] lg:text-[1.35rem]"
                  >
                    {renderFormattedText(para)}
                  </p>
                ))}
              </motion.div>
            ))}
          </div>

          {/* Handwritten Final Sign-Off */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.85 }}
            className="mt-12 border-t-2 border-gold/40 pt-8 text-center sm:text-left"
          >
            <p className="font-cinematic text-xl italic text-darkRose sm:text-2xl">
              {personalHeartNote.closing.line1}
            </p>
            <p className="mt-2 font-script text-4xl text-velvet sm:text-5xl">
              {personalHeartNote.closing.line2}
            </p>
            <p className="mt-4 font-title text-2xl font-semibold italic text-darkRose sm:text-3xl">
              {personalHeartNote.closing.turkish}
            </p>
            <p className="mt-5 font-cinematic text-lg text-burgundy sm:text-xl">
              {personalHeartNote.closing.forever}
            </p>
            <p className="mt-1 font-script text-4xl text-darkRose sm:text-5xl">
              {personalHeartNote.closing.signed}
            </p>
            <p className="mt-3 font-title text-sm font-semibold uppercase tracking-[0.22em] text-velvet sm:text-base">
              {personalHeartNote.closing.affectionate}
            </p>
          </motion.div>
        </motion.article>

        {onContinue && (
          <button
            type="button"
            onClick={onContinue}
            className="mt-10 min-h-[44px] rounded-full border border-gold/75 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.28em] text-gold transition hover:bg-gold hover:text-burgundy"
          >
            Continue to the Finale
          </button>
        )}
      </div>
    </motion.section>
  );
}
