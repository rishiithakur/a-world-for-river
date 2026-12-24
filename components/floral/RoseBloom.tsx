"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface RoseBloomProps {
  size?: number;
  interactive?: boolean;
  whisperTitle?: string;
  whisperText?: string;
  autoBloomDelay?: number;
  className?: string;
}

/**
 * Multi-layered SVG rose that gradually unfurls on appearance and opens wider
 * with a warm golden glow when tapped, optionally whispering a secret note.
 */
export function RoseBloom({
  size = 92,
  interactive = false,
  whisperTitle,
  whisperText,
  autoBloomDelay = 0.2,
  className = ""
}: RoseBloomProps) {
  const [tapped, setTapped] = useState(false);

  const outerScale = tapped ? 1.12 : 1;
  const innerRotate = tapped ? 24 : 0;

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      <motion.button
        type="button"
        disabled={!interactive}
        onClick={() => interactive && setTapped((v) => !v)}
        aria-label={interactive ? "Tap to bloom rose" : "Blooming rose"}
        initial={{ scale: 0.45, opacity: 0, rotate: -18 }}
        animate={{ scale: outerScale, opacity: 1, rotate: 0 }}
        whileHover={interactive ? { scale: 1.08 } : undefined}
        transition={{ delay: autoBloomDelay, duration: 1.3, ease: "easeOut" }}
        className={`relative flex items-center justify-center focus:outline-none ${
          interactive ? "cursor-pointer" : "cursor-default"
        }`}
        style={{ width: size, height: size }}
      >
        <div
          className={`absolute inset-2 rounded-full blur-xl transition-opacity duration-700 ${
            tapped ? "bg-gold/45 opacity-100" : "bg-velvet/35 opacity-70"
          }`}
        />

        <svg viewBox="0 0 120 120" className="relative z-10 h-full w-full drop-shadow-xl">
          {/* Leaves */}
          <path d="M60 95 C42 96, 26 86, 22 72 C36 73, 49 80, 60 95 Z" fill="#4f5838" fillOpacity="0.85" />
          <path d="M60 95 C78 96, 94 86, 98 72 C84 73, 71 80, 60 95 Z" fill="#4f5838" fillOpacity="0.85" />

          {/* Outer velvet rose petals */}
          <motion.g
            animate={{ scale: tapped ? 1.07 : 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{ transformOrigin: "60px 58px" }}
          >
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M60 58 C42 46, 36 22, 60 14 C84 22, 78 46, 60 58 Z"
                fill="#76223E"
                stroke="#C9A66B"
                strokeOpacity="0.45"
                strokeWidth="0.9"
                transform={`rotate(${deg} 60 58)`}
              />
            ))}
          </motion.g>

          {/* Mid rose petals */}
          <motion.g
            animate={{ rotate: innerRotate, scale: tapped ? 1.08 : 0.96 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            style={{ transformOrigin: "60px 58px" }}
          >
            {[36, 108, 180, 252, 324].map((deg) => (
              <path
                key={deg}
                d="M60 58 C45 48, 42 28, 60 22 C78 28, 75 48, 60 58 Z"
                fill="#A83F59"
                stroke="#EFCFD1"
                strokeOpacity="0.35"
                strokeWidth="0.8"
                transform={`rotate(${deg} 60 58)`}
              />
            ))}
          </motion.g>

          {/* Inner blush swirl */}
          <motion.g
            animate={{ rotate: tapped ? -18 : 0, scale: tapped ? 1.06 : 0.92 }}
            transition={{ duration: 0.8 }}
            style={{ transformOrigin: "60px 58px" }}
          >
            {[15, 105, 195, 285].map((deg) => (
              <path
                key={deg}
                d="M60 58 C50 51, 50 38, 60 34 C70 38, 70 51, 60 58 Z"
                fill="#D79AA6"
                transform={`rotate(${deg} 60 58)`}
              />
            ))}
            <circle cx="60" cy="56" r="6" fill="#C9A66B" />
          </motion.g>
        </svg>
      </motion.button>

      {interactive && whisperText && (
        <AnimatePresence>
          {tapped && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              transition={{ duration: 0.45 }}
              className="mt-3 max-w-xs rounded-2xl border border-gold/45 bg-ivory/95 px-5 py-3 text-center text-burgundy shadow-2xl"
            >
              {whisperTitle && <p className="font-title text-sm font-semibold text-darkRose">{whisperTitle}</p>}
              <p className="mt-1 font-cinematic text-base italic leading-snug text-burgundy">{whisperText}</p>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
