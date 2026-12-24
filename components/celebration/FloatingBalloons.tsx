"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface BalloonSpec {
  id: string;
  xPercent: number;
  topPercent: number;
  scale: number;
  mainColor: string;
  midColor: string;
  highlightColor: string;
  shadeColor: string;
  note: string;
  delay: number;
  duration: number;
  hideOnSmallPhone?: boolean;
}

const BALLOONS: BalloonSpec[] = [
  {
    id: "b1",
    xPercent: 7,
    topPercent: 14,
    scale: 1.05,
    mainColor: "#EFCFD1",
    midColor: "#D79AA6",
    highlightColor: "#FFF9F1",
    shadeColor: "#9E5668",
    note: "Surprise! ✨",
    delay: 0.1,
    duration: 7.4
  },
  {
    id: "b2",
    xPercent: 92,
    topPercent: 16,
    scale: 1.08,
    mainColor: "#DFBE82",
    midColor: "#C9A66B",
    highlightColor: "#FFFDF8",
    shadeColor: "#785A28",
    note: "Golden Girl!",
    delay: 0.6,
    duration: 8.1
  },
  {
    id: "b3",
    xPercent: 8,
    topPercent: 52,
    scale: 0.94,
    mainColor: "#BD4E6A",
    midColor: "#A83F59",
    highlightColor: "#F9DCE0",
    shadeColor: "#481327",
    note: "İyi ki doğdun!",
    delay: 1.0,
    duration: 7.9,
    hideOnSmallPhone: true
  },
  {
    id: "b4",
    xPercent: 91,
    topPercent: 54,
    scale: 0.96,
    mainColor: "#FFF9F1",
    midColor: "#EEDFD6",
    highlightColor: "#FFFFFF",
    shadeColor: "#B78E91",
    note: "Pure Magic!",
    delay: 0.4,
    duration: 8.5,
    hideOnSmallPhone: true
  },
  {
    id: "b5",
    xPercent: 12,
    topPercent: 82,
    scale: 0.9,
    mainColor: "#8E2E4E",
    midColor: "#76223E",
    highlightColor: "#EFCFD1",
    shadeColor: "#310918",
    note: "Smile, Cutie!",
    delay: 1.3,
    duration: 7.1
  },
  {
    id: "b6",
    xPercent: 87,
    topPercent: 80,
    scale: 0.92,
    mainColor: "#E2A9B4",
    midColor: "#D79AA6",
    highlightColor: "#FFF9F1",
    shadeColor: "#874857",
    note: "Make a wish!",
    delay: 0.8,
    duration: 7.8
  },
  {
    id: "b7",
    xPercent: 19,
    topPercent: 28,
    scale: 0.82,
    mainColor: "#C9A66B",
    midColor: "#B38E52",
    highlightColor: "#FFF9F1",
    shadeColor: "#6B5023",
    note: "No spiders allowed!",
    delay: 1.5,
    duration: 8.7,
    hideOnSmallPhone: true
  },
  {
    id: "b8",
    xPercent: 81,
    topPercent: 29,
    scale: 0.84,
    mainColor: "#A83F59",
    midColor: "#8D2D46",
    highlightColor: "#F6D1D5",
    shadeColor: "#481327",
    note: "Boompala! 😄",
    delay: 1.1,
    duration: 8.3,
    hideOnSmallPhone: true
  }
];

/**
 * Glossy 3D-shaded floating balloons in blush, warm ivory, burgundy, and
 * champagne gold with curling ribbons. Click or tap any balloon to pop it
 * with celebratory confetti sparkles and a playful message.
 */
export function FloatingBalloons() {
  const [poppedIds, setPoppedIds] = useState<Record<string, boolean>>({});
  const [recentPop, setRecentPop] = useState<BalloonSpec | null>(null);

  function popBalloon(balloon: BalloonSpec) {
    if (poppedIds[balloon.id]) return;
    setPoppedIds((prev) => ({ ...prev, [balloon.id]: true }));
    setRecentPop(balloon);
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {BALLOONS.map((b) => {
        const isPopped = !!poppedIds[b.id];
        return (
          <div
            key={b.id}
            style={{ left: `${b.xPercent}%`, top: `${b.topPercent}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${
              b.hideOnSmallPhone ? "hidden md:block" : ""
            }`}
          >
            <AnimatePresence mode="wait">
              {!isPopped ? (
                <motion.button
                  key="intact"
                  type="button"
                  onClick={() => popBalloon(b)}
                  aria-label={`Pop birthday balloon: ${b.note}`}
                  initial={{ opacity: 0, y: 36, scale: 0.7 }}
                  animate={{
                    opacity: 0.95,
                    y: [-12, 14, -12],
                    x: [-6, 7, -6],
                    rotate: [-4, 4, -4],
                    scale: b.scale
                  }}
                  exit={{ scale: 1.65, opacity: 0 }}
                  whileHover={{ scale: b.scale * 1.14 }}
                  whileTap={{ scale: b.scale * 0.88 }}
                  transition={{
                    y: { duration: b.duration, repeat: Infinity, ease: "easeInOut", delay: b.delay },
                    x: { duration: b.duration * 1.15, repeat: Infinity, ease: "easeInOut", delay: b.delay },
                    rotate: { duration: b.duration, repeat: Infinity, ease: "easeInOut" },
                    opacity: { duration: 0.75 },
                    scale: { duration: 0.25 }
                  }}
                  className="pointer-events-auto cursor-pointer focus:outline-none"
                >
                  <svg
                    viewBox="0 0 84 146"
                    className="h-24 w-14 drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)] sm:h-32 sm:w-20 md:h-36 md:w-24"
                  >
                    <defs>
                      <radialGradient id={`b3d-${b.id}`} cx="32%" cy="26%" r="72%">
                        <stop offset="0%" stopColor={b.highlightColor} />
                        <stop offset="28%" stopColor={b.mainColor} />
                        <stop offset="72%" stopColor={b.midColor} />
                        <stop offset="100%" stopColor={b.shadeColor} />
                      </radialGradient>
                    </defs>

                    {/* Curling metallic ribbon */}
                    <path
                      d="M42 84 C36 96, 48 106, 40 118 C34 127, 46 136, 41 144"
                      fill="none"
                      stroke="#C9A66B"
                      strokeOpacity="0.8"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M42 84 C47 93, 38 101, 44 108"
                      fill="none"
                      stroke="#FFF9F1"
                      strokeOpacity="0.38"
                      strokeWidth="0.9"
                    />

                    {/* Glossy teardrop balloon silhouette */}
                    <path
                      d="M42 8 C61 8, 73 23, 73 43 C73 63, 56 77, 42 81 C28 77, 11 63, 11 43 C11 23, 23 8, 42 8 Z"
                      fill={`url(#b3d-${b.id})`}
                    />

                    {/* Rim reflection */}
                    <path
                      d="M65 28 C69 36, 68 50, 58 63"
                      fill="none"
                      stroke="#FFF9F1"
                      strokeOpacity="0.22"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    {/* Specular glossy highlight */}
                    <ellipse
                      cx="29"
                      cy="28"
                      rx="6.5"
                      ry="12.5"
                      transform="rotate(-24 29 28)"
                      fill="#FFFFFF"
                      fillOpacity="0.46"
                    />
                    <circle cx="24" cy="44" r="2.2" fill="#FFFFFF" fillOpacity="0.35" />

                    {/* Tied knot */}
                    <path d="M38 80 L46 80 L44 85 L40 85 Z" fill={b.shadeColor} />
                    <ellipse cx="42" cy="83.5" rx="4.5" ry="1.6" fill={b.midColor} />
                  </svg>
                </motion.button>
              ) : (
                <motion.div
                  key="burst"
                  initial={{ scale: 0.35, opacity: 1 }}
                  animate={{ scale: 1.55, opacity: 0 }}
                  transition={{ duration: 0.75, ease: "easeOut" }}
                  className="relative flex h-20 w-20 items-center justify-center"
                >
                  {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                    <span
                      key={deg}
                      style={{
                        transform: `rotate(${deg}deg) translateY(-22px)`,
                        backgroundColor: deg % 72 === 0 ? "#C9A66B" : b.mainColor
                      }}
                      className="absolute h-2.5 w-1.5 rounded-full"
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      {/* Playful pop toast */}
      <AnimatePresence>
        {recentPop && (
          <motion.div
            key={recentPop.id}
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold/65 bg-burgundy/95 px-6 py-2 font-cinematic text-lg italic text-gold shadow-2xl backdrop-blur-md"
          >
            {recentPop.note}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
