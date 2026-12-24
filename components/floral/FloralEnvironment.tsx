"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

export type FloralVariant =
  | "garden-night"
  | "petal-shower"
  | "magnolia-drift"
  | "golden-aura"
  | "blooming-finale";

interface FloralEnvironmentProps {
  variant: FloralVariant;
}

function deterministic(seed: number): number {
  const x = Math.sin(seed * 91.3458) * 47453.5453;
  return x - Math.floor(x);
}

/**
 * Fast, GPU-friendly floral atmosphere. Uses lightweight radial CSS glows
 * (avoiding heavy full-screen CSS filter blur repaints on phones) and trims
 * ambient particles on small screens for silky-smooth mobile scrolling.
 */
export function FloralEnvironment({ variant }: FloralEnvironmentProps) {
  const petalCount =
    variant === "petal-shower" ? 10 : variant === "blooming-finale" ? 9 : 7;
  const magnoliaCount = variant === "magnolia-drift" || variant === "blooming-finale" ? 4 : 2;
  const sparkCount = variant === "golden-aura" || variant === "blooming-finale" ? 8 : 5;

  const petals = useMemo(
    () =>
      Array.from({ length: petalCount }).map((_, i) => {
        const s = i + variant.length * 17;
        return {
          id: `petal-${i}`,
          left: deterministic(s * 3 + 1) * 96 + 2,
          delay: deterministic(s * 3 + 2) * 7,
          duration: 13 + deterministic(s * 3 + 3) * 8,
          sway: (deterministic(s * 5 + 1) - 0.5) * 70,
          size: 14 + deterministic(s * 7 + 1) * 12,
          rotateStart: deterministic(s * 11) * 180,
          tone: i % 3 === 0 ? "#A83F59" : i % 3 === 1 ? "#D79AA6" : "#EFCFD1"
        };
      }),
    [petalCount, variant]
  );

  const magnolias = useMemo(
    () =>
      Array.from({ length: magnoliaCount }).map((_, i) => {
        const s = i + variant.length * 29;
        return {
          id: `mag-${i}`,
          left: 8 + deterministic(s * 4 + 1) * 84,
          top: 10 + deterministic(s * 4 + 2) * 75,
          duration: 15 + deterministic(s * 4 + 3) * 7,
          delay: deterministic(s * 6 + 1) * 4,
          size: 28 + deterministic(s * 9) * 18
        };
      }),
    [magnoliaCount, variant]
  );

  const sparks = useMemo(
    () =>
      Array.from({ length: sparkCount }).map((_, i) => {
        const s = i + variant.length * 43;
        return {
          id: `spark-${i}`,
          left: 5 + deterministic(s * 2 + 1) * 90,
          top: 6 + deterministic(s * 2 + 2) * 86,
          duration: 3.8 + deterministic(s * 2 + 3) * 3.2,
          delay: deterministic(s * 5 + 2) * 4,
          size: 3 + deterministic(s * 7 + 3) * 3.5
        };
      }),
    [sparkCount, variant]
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Zero-cost radial glow gradients (much faster than large animated CSS blurs on phones) */}
      <div
        className="absolute inset-0 opacity-65"
        style={{
          background:
            "radial-gradient(circle at 50% 10%, rgba(168,63,89,0.22), transparent 52%), radial-gradient(circle at 85% 90%, rgba(201,166,107,0.12), transparent 48%)"
        }}
      />

      {petals.map((p, idx) => (
        <motion.svg
          key={p.id}
          viewBox="0 0 32 32"
          style={{ left: `${p.left}%`, width: p.size, height: p.size }}
          initial={{ y: "-8vh", x: 0, opacity: 0, rotate: p.rotateStart }}
          animate={{
            y: "108vh",
            x: [0, p.sway, -p.sway * 0.45, p.sway * 0.35],
            opacity: [0, 0.72, 0.7, 0],
            rotate: p.rotateStart + 220
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear"
          }}
          className={`absolute will-change-transform ${idx >= 5 ? "hidden sm:block" : ""}`}
        >
          <path
            d="M16 3 C24 8, 28 18, 19 28 C12 29, 4 21, 7 12 C9 7, 12 4, 16 3 Z"
            fill={p.tone}
            fillOpacity="0.82"
          />
          <path
            d="M16 5 C19 11, 20 18, 16 26"
            stroke="#FFF9F1"
            strokeOpacity="0.22"
            strokeWidth="0.9"
            fill="none"
          />
        </motion.svg>
      ))}

      {magnolias.map((m, idx) => (
        <motion.svg
          key={m.id}
          viewBox="0 0 64 64"
          style={{ left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size }}
          animate={{
            y: [-10, 12, -10],
            x: [-6, 8, -6],
            rotate: [-6, 6, -6],
            opacity: [0.22, 0.42, 0.22]
          }}
          transition={{
            duration: m.duration,
            delay: m.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={`absolute will-change-transform ${idx >= 2 ? "hidden md:block" : ""}`}
        >
          <g transform="translate(32,32)">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <path
                key={deg}
                d="M0,-4 C7,-12 9,-24 0,-29 C-9,-24 -7,-12 0,-4 Z"
                fill="#F7EDE5"
                fillOpacity="0.85"
                stroke="#D79AA6"
                strokeOpacity="0.45"
                strokeWidth="0.8"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle r="4.2" fill="#C9A66B" fillOpacity="0.9" />
          </g>
        </motion.svg>
      ))}

      {sparks.map((s, idx) => (
        <motion.span
          key={s.id}
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size }}
          animate={{
            opacity: [0.15, 0.8, 0.15],
            scale: [0.8, 1.25, 0.8]
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={`absolute rounded-full bg-gold shadow-[0_0_10px_rgba(201,166,107,0.65)] will-change-transform ${
            idx >= 4 ? "hidden sm:block" : ""
          }`}
        />
      ))}
    </div>
  );
}
