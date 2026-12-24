"use client";

import { motion } from "framer-motion";
import { Clock, Heart, MessageCircleHeart } from "lucide-react";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";

const WARNING_PARAGRAPHS = [
  "This website is a little longer than you might expect, so please don't feel rushed. It may take a few hours to explore everything. Open it whenever you have free time, get comfortable, and enjoy every memory at your own pace.",
  "I've put a lot of love into every photograph, video, message and little surprise here. Some parts are emotional, some are sweet, and some hold memories that mean a lot to me.",
  "I hope you watch the videos, explore the photographs, and tell me what you think about the website, the memories and your gifts. There's no hurry. Just enjoy it."
];

const PERSONAL_CONTEXT_PARAGRAPHS = [
  "I've created this experience because sharing everything one video at a time on Discord would have been difficult. So I brought everything together in one place, just for you.",
  "It's early morning here in India — around 5:30 AM — and it's your birthday in London now. Happy Birthday, my love.",
  "Whenever you wake up, take your time and explore everything. I hope you enjoy it."
];

/**
 * Dedicated Note Page immediately after the Happy Birthday opening:
 * Displays "A LITTLE WARNING BEFORE YOU BEGIN" and the personal 5:30 AM India /
 * London birthday note.
 */
export function BeforeYouBeginPage({ onContinue }: { onContinue: () => void }) {
  return (
    <section className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-4 pb-20 pt-24 text-ivory sm:px-8 md:pt-28">
      <FloralEnvironment variant="magnolia-drift" />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.34em] text-gold/85">
            <Clock size={14} />
            <span>Take Your Time</span>
          </div>
          <h1 className="text-shadow-gold mt-3 font-title text-3xl tracking-wide text-ivory sm:text-5xl">
            A LITTLE WARNING BEFORE YOU BEGIN
          </h1>
        </motion.div>

        {/* Main Note Card */}
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.85 }}
          className="ivory-paper relative mt-9 w-full rounded-3xl border-2 border-gold/60 px-6 py-9 text-left text-burgundy shadow-2xl shadow-black/65 sm:px-12 sm:py-11"
        >
          <FloralFrameAccent />
          <div className="space-y-5">
            {WARNING_PARAGRAPHS.map((p, idx) => (
              <p
                key={idx}
                className="font-cinematic text-xl leading-relaxed text-burgundy sm:text-[1.32rem]"
              >
                {p}
              </p>
            ))}
          </div>
        </motion.article>

        {/* Personal 5:30 AM India -> London Birthday Note */}
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.85 }}
          className="relative mt-8 w-full rounded-3xl border border-gold/50 bg-darkRose/45 px-6 py-8 text-left shadow-xl shadow-black/50 backdrop-blur-sm sm:px-10 sm:py-9"
        >
          <div className="mb-4 flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-gold">
            <MessageCircleHeart size={15} className="text-rose" />
            <span>From India to London · 5:30 AM</span>
          </div>

          <div className="space-y-4">
            {PERSONAL_CONTEXT_PARAGRAPHS.map((p, idx) => (
              <p
                key={idx}
                className="font-cinematic text-lg italic leading-relaxed text-ivory/95 sm:text-xl"
              >
                {p}
              </p>
            ))}
          </div>

          <p className="mt-5 flex items-center gap-2 font-script text-3xl text-gold">
            <Heart size={15} className="fill-rose text-rose" />
            <span>With love, Rishii</span>
          </p>
        </motion.article>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          type="button"
          onClick={onContinue}
          className="mt-10 min-h-[44px] rounded-full border border-gold/80 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.28em] text-gold transition hover:bg-gold hover:text-burgundy"
        >
          Begin Exploring
        </motion.button>
      </div>
    </section>
  );
}
