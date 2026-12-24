"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { worldOfRiverContent } from "@/config/content";
import { withBasePath } from "@/lib/media-url";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";

const CARD_IMAGE_MAP: Record<string, string> = {
  roses: withBasePath("/decorative/world-roses.jpg"),
  magnolia: withBasePath("/decorative/world-magnolia.jpg"),
  cats: withBasePath("/decorative/world-cats.jpg"),
  dogs: withBasePath("/decorative/world-dogs.jpg"),
  hulk: withBasePath("/decorative/world-hulk.jpg"),
  spiders: withBasePath("/decorative/world-spiders.jpg")
};

function SpiderHeroBackdrop() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full bg-gradient-to-b from-[#330919] via-[#481327] to-[#260713]">
      <defs>
        <radialGradient id="spMoon" cx="50%" cy="38%" r="42%">
          <stop offset="0%" stopColor="#FFF9F1" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#C9A66B" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#481327" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Starry night sky + golden moon glow */}
      <circle cx="200" cy="116" r="110" fill="url(#spMoon)" />
      <circle cx="200" cy="114" r="48" fill="#FFF9F1" fillOpacity="0.88" />
      {/* Delicate golden spider-web radial lines */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="200"
          y1="0"
          x2={200 + Math.cos((deg * Math.PI) / 180) * 260}
          y2={Math.sin((deg * Math.PI) / 180) * 260}
          stroke="#C9A66B"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
      ))}
      <circle cx="200" cy="0" r="85" fill="none" stroke="#C9A66B" strokeOpacity="0.2" strokeWidth="1" />
      <circle cx="200" cy="0" r="155" fill="none" stroke="#C9A66B" strokeOpacity="0.16" strokeWidth="1" />
      {/* Rooftop ledge */}
      <path d="M0 245 L140 232 L260 232 L400 250 L400 300 L0 300 Z" fill="#1D050E" />
      {/* Stylized crimson heroic rooftop silhouette */}
      <path
        d="M174 232 C176 205, 182 184, 198 176 L210 176 C224 184, 232 204, 230 232 Z"
        fill="#A83F59"
        stroke="#C9A66B"
        strokeWidth="1.4"
      />
      <circle cx="204" cy="164" r="14" fill="#A83F59" stroke="#C9A66B" strokeWidth="1.4" />
      {/* Expressive white/gold hero eyes */}
      <path d="M196 161 L202 165 L196 166 Z" fill="#FFF9F1" />
      <path d="M212 161 L206 165 L212 166 Z" fill="#FFF9F1" />
      {/* Golden silk line */}
      <path d="M225 186 Q290 120 355 24" fill="none" stroke="#C9A66B" strokeWidth="1.8" strokeDasharray="3 2" />
      {/* Floating rose petals */}
      <ellipse cx="112" cy="192" rx="6" ry="3.5" transform="rotate(-24 112 192)" fill="#D79AA6" fillOpacity="0.85" />
      <ellipse cx="292" cy="164" rx="5.5" ry="3" transform="rotate(28 292 164)" fill="#EFCFD1" fillOpacity="0.85" />
      <ellipse cx="145" cy="96" rx="4.5" ry="2.8" transform="rotate(15 145 96)" fill="#A83F59" fillOpacity="0.9" />
    </svg>
  );
}

/**
 * Scene 06 — The World of River:
 * Rich burgundy-and-gold illustrated showcase for everything River loves
 * (Roses, Magnolia, Cats, Dogs & Animals, The Incredible Hulk, Spider-Man as Rishii),
 * plus a playful "Actual Spiders" reaction and the Official Boompala Award.
 * Optimized across mobile phones, tablets, and laptops.
 */
export function InterestGrid({ onContinue }: { onContinue: () => void }) {
  const [active, setActive] = useState<string | null>("hulk");
  const [spiderShooed, setSpiderShooed] = useState(false);
  const [boompalaOpen, setBoompalaOpen] = useState(false);

  function handleCardTap(id: string) {
    if (id === "spiders") {
      setSpiderShooed(true);
    }
    setActive((prev) => (prev === id ? null : id));
  }

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-4 pb-16 pt-24 sm:px-6 md:px-10 md:pb-20 md:pt-28"
    >
      <FloralEnvironment variant="garden-night" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center">
        <p className="text-center text-[11px] uppercase tracking-[0.38em] text-gold/90 sm:text-xs">
          {worldOfRiverContent.eyebrow}
        </p>
        <h2 className="text-shadow-gold mt-3 text-center font-title text-3xl text-ivory sm:text-5xl md:text-6xl">
          {worldOfRiverContent.heading}
        </h2>
        <p className="mt-4 max-w-2xl text-center font-cinematic text-lg italic leading-relaxed text-blush/90 sm:text-xl">
          {worldOfRiverContent.intro}
        </p>

        {/* Responsive grid: 1 col phone -> 2 cols tablet -> 3 cols laptop */}
        <div className="mt-12 grid w-full grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {worldOfRiverContent.cards.map((card, idx) => {
            const isActive = active === card.id;
            const imgSrc = CARD_IMAGE_MAP[card.id];
            const isSpiderCard = card.id === "spiders";
            const isHulkCard = card.id === "hulk";

            return (
              <motion.button
                key={card.id}
                type="button"
                onClick={() => handleCardTap(card.id)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: idx * 0.06, duration: 0.7 }}
                animate={
                  isActive && isSpiderCard
                    ? { x: [0, -8, 8, -5, 5, 0], rotate: [0, -3, 3, -2, 0] }
                    : isActive && isHulkCard
                      ? { scale: [1, 1.04, 0.98, 1.01] }
                      : undefined
                }
                whileHover={{ y: -5 }}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 p-3.5 text-left transition duration-300 ${
                  isSpiderCard && idx === worldOfRiverContent.cards.length - 1
                    ? "sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-md lg:col-span-1 lg:col-start-2 lg:max-w-none"
                    : ""
                } ${
                  isActive
                    ? "border-gold bg-darkRose/70 shadow-[0_0_40px_rgba(201,166,107,0.24)]"
                    : "border-gold/40 bg-darkRose/30 hover:border-gold/75 hover:bg-darkRose/45"
                }`}
              >
                <FloralFrameAccent />

                {/* Bespoke burgundy & gold artwork */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-gold/30 bg-burgundy">
                  {imgSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={imgSrc}
                      alt={card.title}
                      className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${
                        isSpiderCard && spiderShooed ? "opacity-65 grayscale-[25%]" : ""
                      }`}
                      draggable={false}
                    />
                  ) : (
                    <SpiderHeroBackdrop />
                  )}

                  <span className="absolute left-3 top-3 rounded-full border border-gold/60 bg-burgundy/85 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-gold backdrop-blur-sm">
                    {card.tag}
                  </span>

                  {isSpiderCard && spiderShooed && (
                    <span className="absolute right-3 top-3 rotate-6 rounded-md border border-blush/80 bg-velvet/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-ivory shadow-lg">
                      Banned!
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-2 px-1">
                  <h3 className="font-title text-2xl text-ivory">{card.title}</h3>
                  {isActive && (
                    <span className="font-cinematic text-sm italic text-gold">{card.reaction}</span>
                  )}
                </div>

                <motion.div
                  initial={false}
                  animate={{ height: isActive ? "auto" : 0, opacity: isActive ? 1 : 0 }}
                  className="overflow-hidden px-1"
                >
                  <p className="mt-2.5 pb-1 font-cinematic text-lg leading-relaxed text-blush/95">
                    {card.message}
                  </p>
                </motion.div>

                {!isActive && (
                  <p className="mt-1.5 px-1 font-cinematic text-sm italic text-dustyRose/80">
                    Tap for a surprise note
                  </p>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Playful Boompala Certificate interactive */}
        <div className="mt-14 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setBoompalaOpen((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-gold/65 bg-gold/15 px-6 py-2.5 text-xs uppercase tracking-[0.22em] text-gold transition hover:bg-gold hover:text-burgundy"
          >
            <Sparkles size={15} />
            {worldOfRiverContent.boompalaSurprise.triggerLabel}
          </button>

          <AnimatePresence>
            {boompalaOpen && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.45 }}
                className="ivory-paper relative mt-5 max-w-lg rounded-2xl border-2 border-gold/65 px-7 py-6 text-center text-burgundy shadow-2xl"
              >
                <FloralFrameAccent />
                <p className="font-script text-3xl text-velvet sm:text-4xl">
                  {worldOfRiverContent.boompalaSurprise.title}
                </p>
                <p className="mt-2 font-cinematic text-lg leading-relaxed text-burgundy sm:text-xl">
                  {worldOfRiverContent.boompalaSurprise.message}
                </p>
                <p className="mt-4 font-cinematic text-base italic text-darkRose">
                  {worldOfRiverContent.boompalaSurprise.signoff}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-14 min-h-[44px] rounded-full border border-gold/75 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-burgundy"
        >
          Continue
        </button>
      </div>
    </motion.section>
  );
}
