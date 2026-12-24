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
 * Lightweight, GPU-friendly SVG floral atmosphere tailored per chapter.
 * Uses curved rose petals, drifting magnolia blossoms, and champagne-gold
 * light particles without obstructing foreground photographs or typography.
 */
export function FloralEnvironment({ variant }: FloralEnvironmentProps) {
  const petalCount =
    variant === "petal-shower" ? 16 : variant === "blooming-finale" ? 14 : variant === "garden-night" ? 12 : 9;
  const magnoliaCount = variant === "magnolia-drift" || variant === "blooming-finale" ? 5 : variant === "garden-night" ? 3 : 2;
  const sparkCount = variant === "golden-aura" || variant === "blooming-finale" ? 14 : 8;

  const petals = useMemo(
    () =>
      Array.from({ length: petalCount }).map((_, i) => {
        const s = i + variant.length * 17;
        return {
          id: `petal-${i}`,
          left: deterministic(s * 3 + 1) * 96 + 2,
          delay: deterministic(s * 3 + 2) * 7,
          duration: 12 + deterministic(s * 3 + 3) * 9,
          sway: (deterministic(s * 5 + 1) - 0.5) * 90,
          size: 14 + deterministic(s * 7 + 1) * 14,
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
          duration: 14 + deterministic(s * 4 + 3) * 8,
          delay: deterministic(s * 6 + 1) * 4,
          size: 28 + deterministic(s * 9) * 20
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
          duration: 3.5 + deterministic(s * 2 + 3) * 3.5,
          delay: deterministic(s * 5 + 2) * 4,
          size: 3 + deterministic(s * 7 + 3) * 4
        };
      }),
    [sparkCount, variant]
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Gentle breathing garden glow */}
      <motion.div
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.04, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-darkRose/30 blur-[120px]"
      />
      <motion.div
        animate={{ opacity: [0.22, 0.38, 0.22] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute -bottom-24 right-[-10%] h-[420px] w-[420px] rounded-full bg-gold/15 blur-[130px]"
      />

      {/* Falling & sideways-drifting curved SVG rose petals */}
      {petals.map((p) => (
        <motion.svg
          key={p.id}
          viewBox="0 0 32 32"
          style={{ left: `${p.left}%`, width: p.size, height: p.size }}
          initial={{ y: "-8vh", x: 0, opacity: 0, rotate: p.rotateStart }}
          animate={{
            y: "108vh",
            x: [0, p.sway, -p.sway * 0.5, p.sway * 0.4],
            opacity: [0, 0.78, 0.75, 0],
            rotate: p.rotateStart + 240
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute"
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

      {/* Slowly floating Magnolia blossoms */}
      {magnolias.map((m) => (
        <motion.svg
          key={m.id}
          viewBox="0 0 64 64"
          style={{ left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size }}
          animate={{
            y: [-10, 14, -10],
            x: [-8, 10, -8],
            rotate: [-8, 8, -8],
            opacity: [0.22, 0.45, 0.22]
          }}
          transition={{
            duration: m.duration,
            delay: m.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute"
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

      {/* Warm champagne gold particles */}
      {sparks.map((s) => (
        <motion.span
          key={s.id}
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size }}
          animate={{
            opacity: [0.1, 0.85, 0.1],
            scale: [0.7, 1.3, 0.7]
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute rounded-full bg-gold shadow-[0_0_12px_rgba(201,166,107,0.75)]"
        />
      ))}
    </div>
  );
}
