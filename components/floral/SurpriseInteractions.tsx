"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

interface SecretNoteProps {
  label: string;
  title: string;
  message: string;
  signoff?: string;
  icon?: "magnolia" | "strawberry" | "gold";
}

/**
 * Subtle, non-intrusive botanical discovery trigger that reveals a personal
 * affectionate note when River taps a magnolia, strawberry, or golden ornament.
 */
export function SecretFloralDiscovery({
  label,
  title,
  message,
  signoff,
  icon = "magnolia"
}: SecretNoteProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-darkRose/40 px-4 py-2 text-xs uppercase tracking-[0.22em] text-blush/90 backdrop-blur-sm transition hover:border-gold hover:bg-darkRose/70 hover:text-ivory"
      >
        {icon === "magnolia" && (
          <svg viewBox="0 0 32 32" className="h-4 w-4 shrink-0 transition group-hover:rotate-12">
            <g transform="translate(16,16)">
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <path
                  key={deg}
                  d="M0,-2 C3,-7 4,-12 0,-14 C-4,-12 -3,-7 0,-2 Z"
                  fill="#FFF9F1"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle r="2.5" fill="#C9A66B" />
            </g>
          </svg>
        )}
        {icon === "strawberry" && (
          <svg viewBox="0 0 28 28" className="h-4 w-4 shrink-0 transition group-hover:scale-110">
            <path
              d="M14 25 C8 22, 6 14, 9 10 C11 8, 17 8, 19 10 C22 14, 20 22, 14 25 Z"
              fill="#A83F59"
              stroke="#EFCFD1"
              strokeWidth="0.9"
            />
            <path d="M10 9 C12 5, 16 5, 18 9 C15 8, 13 8, 10 9 Z" fill="#C9A66B" />
          </svg>
        )}
        {icon === "gold" && <Sparkles size={14} className="text-gold transition group-hover:rotate-12" />}
        <span>{label}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.4 }}
            className="mt-4 max-w-md rounded-2xl border border-gold/45 bg-magnolia px-6 py-5 text-center text-burgundy shadow-2xl"
          >
            <p className="font-title text-lg font-semibold text-darkRose">{title}</p>
            <p className="mt-2 font-cinematic text-lg italic leading-relaxed text-burgundy">{message}</p>
            {signoff && (
              <p className="mt-3 whitespace-pre-line font-script text-2xl text-velvet">{signoff}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Gentle gliding SVG butterfly for quiet romantic scenes.
 */
export function ButterflyFlight({ className = "" }: { className?: string }) {
  return (
    <motion.div
      aria-hidden="true"
      animate={{
        x: [-14, 18, -10],
        y: [0, -14, 6, 0],
        rotate: [-4, 6, -3]
      }}
      transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      className={`pointer-events-none inline-block ${className}`}
    >
      <svg viewBox="0 0 64 48" className="h-9 w-12 drop-shadow-[0_0_12px_rgba(201,166,107,0.45)]">
        <motion.path
          d="M32 24 C22 8, 6 8, 8 22 C10 32, 24 30, 32 26 Z"
          fill="#EFCFD1"
          fillOpacity="0.88"
          stroke="#C9A66B"
          strokeWidth="1"
          animate={{ scaleX: [1, 0.55, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "32px 24px" }}
        />
        <motion.path
          d="M32 24 C42 8, 58 8, 56 22 C54 32, 40 30, 32 26 Z"
          fill="#EFCFD1"
          fillOpacity="0.88"
          stroke="#C9A66B"
          strokeWidth="1"
          animate={{ scaleX: [1, 0.55, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "32px 24px" }}
        />
        <path d="M32 16 L32 34" stroke="#C9A66B" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}
