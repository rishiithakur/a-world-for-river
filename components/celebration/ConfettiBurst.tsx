"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ConfettiBurstProps {
  active: boolean;
  count?: number;
}

function deterministic(seed: number): number {
  const x = Math.sin(seed * 47.1234) * 43758.5453;
  return x - Math.floor(x);
}

const CONFETTI_COLORS = ["#C9A66B", "#EFCFD1", "#A83F59", "#FFF9F1", "#D79AA6"];

/**
 * Lightweight celebratory confetti shower in champagne gold, dusty rose,
 * velvet crimson, soft blush, and warm ivory.
 */
export function ConfettiBurst({ active, count = 36 }: ConfettiBurstProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: 6 + deterministic(i * 3 + 1) * 88,
        delay: deterministic(i * 3 + 2) * 0.85,
        duration: 2.6 + deterministic(i * 3 + 3) * 1.8,
        drift: (deterministic(i * 5 + 1) - 0.5) * 140,
        rotate: (deterministic(i * 7 + 1) - 0.5) * 540,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        isCircle: i % 4 === 0
      })),
    [count]
  );

  return (
    <AnimatePresence>
      {active && (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
          {pieces.map((p) => (
            <motion.span
              key={p.id}
              initial={{ y: "-6vh", x: 0, opacity: 1, rotate: 0, scale: 0.9 }}
              animate={{
                y: "102vh",
                x: p.drift,
                opacity: [1, 1, 0.9, 0],
                rotate: p.rotate
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: "easeOut"
              }}
              style={{
                left: `${p.left}%`,
                backgroundColor: p.color
              }}
              className={`absolute ${p.isCircle ? "h-2.5 w-2.5 rounded-full" : "h-3 w-1.5 rounded-sm"}`}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
