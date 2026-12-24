"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

interface FloatingPetalsProps {
  count?: number;
}

/**
 * Lightweight CSS/SVG petals + gold particles — no heavy WebGL, GPU-friendly
 * transforms only (opacity/translate), and respects prefers-reduced-motion
 * via the global CSS override in globals.css.
 */
export function FloatingPetals({ count = 12 }: FloatingPetalsProps) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 6,
        duration: 10 + Math.random() * 8,
        size: 10 + Math.random() * 14,
        gold: i % 4 === 0
      })),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: "-10vh", opacity: 0 }}
          animate={{ y: "110vh", opacity: [0, 0.8, 0.8, 0] }}
          transition={{ delay: p.delay, duration: p.duration, repeat: Infinity, ease: "linear" }}
          style={{ left: `${p.left}%`, width: p.size, height: p.size }}
          className={`absolute rounded-full blur-[1px] ${p.gold ? "bg-gold/60" : "bg-rose/50"}`}
        />
      ))}
    </div>
  );
}
