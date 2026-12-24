"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";

interface NicknameEntry {
  name: string;
  fontClass: string;
  tag: string;
}

const FEATURED_SEQUENCE: NicknameEntry[] = [
  { name: "River", fontClass: "font-title italic tracking-wide", tag: "Where it begins" },
  { name: "Strawberry", fontClass: "font-script", tag: "Sweetest thought" },
  { name: "Berry", fontClass: "font-cinematic italic", tag: "Close to my heart" },
  { name: "Pumpkin", fontClass: "font-script", tag: "Warm & adored" },
  { name: "Sweetie", fontClass: "font-title", tag: "Gentle & bright" },
  { name: "Honey", fontClass: "font-script", tag: "Golden affection" },
  { name: "Magnolia", fontClass: "font-cinematic italic tracking-wider", tag: "Rare blossom" },
  { name: "My Everything", fontClass: "font-title italic", tag: "Every single day" },
  { name: "My World", fontClass: "font-script", tag: "All I dream of" },
  { name: "My Boompala", fontClass: "font-cinematic font-semibold", tag: "Only ours" },
  { name: "Cutie", fontClass: "font-script", tag: "Endlessly smiling" },
  { name: "My Sweet Devil", fontClass: "font-title italic", tag: "Playful spark" },
  { name: "IRMAK", fontClass: "font-title tracking-[0.22em]", tag: "Born 25 December" }
];

const NICKNAME_GROUPS: { title: string; names: string[] }[] = [
  {
    title: "Heart & Soul",
    names: [
      "River",
      "IRMAK",
      "Magnolia",
      "Love",
      "My Everything",
      "My World",
      "My Woman",
      "My Girl",
      "My Peace",
      "My Safe Space",
      "My Soulmate"
    ]
  },
  {
    title: "Sweet & Warm",
    names: [
      "Strawberry",
      "Berry",
      "Pumpkin",
      "Sweetie",
      "Cutie",
      "Honey",
      "My Cutie Pie",
      "My Sweetie Pie",
      "Cherry",
      "Lemon",
      "Jam",
      "My Sunshine",
      "My Angel"
    ]
  },
  {
    title: "Playful & Only Ours",
    names: [
      "My Boompala",
      "Boompala",
      "My Devil",
      "My Sweet Devil",
      "Cute Devil",
      "Crazy Woman",
      "Chili",
      "Pepper",
      "Reva",
      "Shree"
    ]
  },
  {
    title: "Words From the Heart",
    names: ["Irmak", "Güzelim", "Sevgilim", "Canım", "My Favourite Person"]
  }
];

const CONVERGING_RING = [
  "Strawberry",
  "Berry",
  "Pumpkin",
  "Sweetie",
  "Honey",
  "Magnolia",
  "Cutie",
  "My Boompala",
  "My Everything",
  "Chili",
  "Pepper",
  "IRMAK"
];

const PERSONAL_MESSAGE_PARAGRAPHS = [
  "I honestly don't know how many names I've given you by now. River, Berry, Strawberry, Pumpkin, Sweetie, Cutie, Honey, Magnolia, and so many more.",
  "I don't know how many different names your family and friends have for you, but I know that I somehow keep inventing new ones of my own.",
  "Sometimes I call you one thing, sometimes another, and sometimes I come up with a completely new name without even realizing it.",
  "I guess that's just my little way of loving you.",
  "Every name has its own little feeling, its own sweetness, and its own story. I don't ever want to forget any of them.",
  "And honestly, I don't think I'll ever run out of names for you.",
  "Because no matter how many names I create, they all belong to the same one person."
];

/**
 * Dedicated Romantic Animated Page — "A Thousand Names, One Love".
 * Zero background music; desktop and mobile responsive.
 */
export function ThousandNamesPage() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [typedLen, setTypedLen] = useState(0);
  const [convergedCount, setConvergedCount] = useState(0);
  const [activeChip, setActiveChip] = useState<string | null>(null);

  const current = FEATURED_SEQUENCE[activeIdx];

  // Typewriter letter-by-letter reveal for current active name
  useEffect(() => {
    setTypedLen(0);
    const totalChars = current.name.length;
    const stepMs = Math.max(45, Math.min(95, Math.round(700 / Math.max(1, totalChars))));
    const timer = setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= totalChars) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [activeIdx, current.name]);

  // Smooth auto-cycle through featured names unless paused
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % FEATURED_SEQUENCE.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [paused]);

  // Final convergence animation bringing names together around RIVER
  useEffect(() => {
    if (convergedCount >= CONVERGING_RING.length) return;
    const timer = setTimeout(
      () => setConvergedCount((c) => Math.min(CONVERGING_RING.length, c + 1)),
      340
    );
    return () => clearTimeout(timer);
  }, [convergedCount]);

  function replayConvergence() {
    setConvergedCount(0);
  }

  return (
    <section className="garden-vignette relative min-h-screen overflow-hidden bg-burgundy px-4 pb-20 pt-24 text-ivory sm:px-8 md:pt-28">
      <FloralEnvironment variant="golden-aura" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/85">
            Every Affectionate Word
          </p>
          <h1 className="text-shadow-gold mt-3 font-title text-4xl text-ivory sm:text-6xl">
            A Thousand Names, One Love
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-cinematic text-lg italic text-blush/90 sm:text-2xl">
            &ldquo;One beautiful person, a thousand little names, and an endless number of reasons
            to call you mine.&rdquo;
          </p>
        </div>

        {/* Expressive Typewriter & Floating Names Stage */}
        <div className="relative mt-10 overflow-hidden rounded-[28px] border-2 border-gold/55 bg-gradient-to-br from-darkRose/65 via-burgundy/90 to-[#280713] px-5 py-12 text-center shadow-2xl shadow-black/70 sm:px-10 sm:py-16">
          <FloralFrameAccent />

          {/* Floating background constellation of nicknames */}
          <div className="pointer-events-none relative mb-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 opacity-65">
            {FEATURED_SEQUENCE.slice(0, 8).map((entry, idx) => (
              <motion.span
                key={entry.name}
                animate={{
                  y: [0, idx % 2 === 0 ? -7 : 7, 0],
                  opacity: idx === activeIdx ? [0.8, 1, 0.8] : [0.35, 0.65, 0.35]
                }}
                transition={{
                  duration: 3.8 + (idx % 3),
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className={`${entry.fontClass} ${
                  idx === activeIdx ? "text-gold" : "text-blush/75"
                } text-sm sm:text-base`}
              >
                {entry.name}
              </motion.span>
            ))}
          </div>

          <p className="text-[11px] uppercase tracking-[0.28em] text-gold/80">{current.tag}</p>

          {/* Oversized Typewriter Name Showcase */}
          <div className="my-5 flex min-h-[112px] items-center justify-center sm:min-h-[140px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.name}
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ duration: 0.45 }}
                className="flex flex-wrap items-center justify-center"
              >
                <span
                  className={`text-shadow-gold break-words text-gold ${current.fontClass} text-5xl sm:text-7xl md:text-8xl`}
                >
                  {current.name.slice(0, typedLen)}
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="ml-1 inline-block font-body font-light text-rose"
                  >
                    |
                  </motion.span>
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Stage Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                setActiveIdx((i) => (i - 1 + FEATURED_SEQUENCE.length) % FEATURED_SEQUENCE.length)
              }
              aria-label="Previous nickname"
              className="rounded-full border border-gold/45 bg-burgundy/80 p-2 text-gold transition hover:bg-gold hover:text-burgundy"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-darkRose/75 px-5 py-1.5 text-xs uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-burgundy"
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
              <span>{paused ? "Play Animation" : "Pause"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveIdx((i) => (i + 1) % FEATURED_SEQUENCE.length)}
              aria-label="Next nickname"
              className="rounded-full border border-gold/45 bg-burgundy/80 p-2 text-gold transition hover:bg-gold hover:text-burgundy"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Exact Personal Message Card */}
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7 }}
          className="ivory-paper relative mx-auto mt-12 max-w-3xl rounded-3xl border-2 border-gold/60 px-6 py-10 text-burgundy shadow-2xl shadow-black/60 sm:px-12 sm:py-12"
        >
          <div className="mb-5 flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-velvet">
            <Heart size={14} className="fill-velvet text-velvet" />
            <span>Why So Many Names</span>
          </div>

          <div className="space-y-4">
            {PERSONAL_MESSAGE_PARAGRAPHS.map((para, idx) => (
              <p key={idx} className="font-cinematic text-lg leading-relaxed text-burgundy sm:text-xl">
                {para}
              </p>
            ))}
          </div>

          <p className="mt-6 font-title text-xl font-semibold text-darkRose sm:text-2xl">
            You. My River. My favourite girl. My everything.
          </p>
          <p className="mt-3 font-cinematic text-lg italic text-burgundy/90 sm:text-xl">
            I hope I get to call you all these names for the rest of our lives.
          </p>
        </motion.article>

        {/* Complete Readable Nickname Collection */}
        <div className="mt-14">
          <div className="mb-8 text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-gold/80">
              Complete Collection
            </p>
            <h2 className="mt-1 font-title text-3xl text-ivory">
              Every Name Saved for You
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {NICKNAME_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-gold/40 bg-darkRose/35 p-6 shadow-xl backdrop-blur-sm"
              >
                <h3 className="border-b border-gold/25 pb-2 font-title text-xl text-gold">
                  {group.title}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {group.names.map((nm) => {
                    const selected = activeChip === nm;
                    return (
                      <button
                        key={nm}
                        type="button"
                        onClick={() => {
                          setActiveChip(nm);
                          const matchIdx = FEATURED_SEQUENCE.findIndex(
                            (x) => x.name.toLowerCase() === nm.toLowerCase()
                          );
                          if (matchIdx >= 0) {
                            setActiveIdx(matchIdx);
                            setPaused(true);
                          }
                        }}
                        className={`rounded-full border px-4 py-1.5 font-cinematic text-base transition ${
                          selected
                            ? "scale-105 border-gold bg-gold font-semibold text-burgundy shadow-md"
                            : "border-gold/35 bg-burgundy/65 text-ivory hover:-translate-y-0.5 hover:border-gold hover:text-gold"
                        }`}
                      >
                        {nm}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Special Final Convergence Sequence -> RIVER */}
        <div className="mt-16 rounded-[28px] border-2 border-gold/55 bg-gradient-to-b from-burgundy/80 via-[#2d0917] to-burgundy/90 px-5 py-12 text-center shadow-2xl sm:px-10">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {CONVERGING_RING.map((nm, idx) => {
              const visible = idx < convergedCount;
              return (
                <motion.span
                  key={nm}
                  initial={{ opacity: 0, scale: 0.7, y: 12 }}
                  animate={visible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.45 }}
                  className="rounded-full border border-gold/35 bg-darkRose/55 px-3.5 py-1 font-cinematic text-sm text-blush sm:text-base"
                >
                  {nm}
                </motion.span>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={
              convergedCount >= CONVERGING_RING.length
                ? { opacity: 1, scale: 1 }
                : { opacity: 0.25, scale: 0.94 }
            }
            transition={{ duration: 0.9 }}
            className="mt-8"
          >
            <div className="mx-auto inline-flex items-center gap-2 text-gold/80">
              <Sparkles size={16} />
              <Heart size={18} className="fill-rose text-rose" />
              <Sparkles size={16} />
            </div>
            <p className="text-shadow-gold mt-2 font-title text-5xl font-bold tracking-[0.25em] text-gold sm:text-7xl">
              RIVER
            </p>
            <p className="mt-4 font-cinematic text-xl italic text-ivory sm:text-2xl">
              &ldquo;Thousands of names. One person. One heart. One love.&rdquo;
            </p>
          </motion.div>

          <button
            type="button"
            onClick={replayConvergence}
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-gold/45 px-5 py-2 text-xs uppercase tracking-[0.2em] text-gold/85 transition hover:border-gold hover:text-gold"
          >
            <RotateCcw size={13} />
            <span>Replay Final Reveal</span>
          </button>
        </div>
      </div>
    </section>
  );
}
