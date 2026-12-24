"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Sparkles, UtensilsCrossed } from "lucide-react";

interface BirthdayCakeProps {
  onCandlesBlown?: () => void;
  showAgeTopper?: boolean;
}

const CANDLE_X = [94, 114, 134, 154, 174];

/**
 * Rich, layered 3D-shaded three-tier burgundy, dusty-rose, and ivory
 * birthday cake with glossy dark-rose ganache drips, piped dimensional
 * roses, champagne-gold metallic cake stand, flickering flames, smoke wisps,
 * and an animated cake-slice reveal.
 */
export function BirthdayCake({ onCandlesBlown, showAgeTopper = false }: BirthdayCakeProps) {
  const [candlesLit, setCandlesLit] = useState(true);
  const [cakeCut, setCakeCut] = useState(false);

  function blowCandles() {
    if (!candlesLit) return;
    setCandlesLit(false);
    onCandlesBlown?.();
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[270px] sm:max-w-[330px]">
        <svg viewBox="0 0 268 250" className="w-full drop-shadow-[0_24px_44px_rgba(0,0,0,0.65)]">
          <defs>
            <linearGradient id="goldStand" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8A6935" />
              <stop offset="30%" stopColor="#E4C68E" />
              <stop offset="55%" stopColor="#C9A66B" />
              <stop offset="82%" stopColor="#F5DEB3" />
              <stop offset="100%" stopColor="#7C5C2B" />
            </linearGradient>
            <linearGradient id="tierBottom" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#481327" />
              <stop offset="35%" stopColor="#76223E" />
              <stop offset="70%" stopColor="#8E2D4D" />
              <stop offset="100%" stopColor="#3B0D1E" />
            </linearGradient>
            <linearGradient id="tierMid" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#76223E" />
              <stop offset="38%" stopColor="#B84B66" />
              <stop offset="72%" stopColor="#A83F59" />
              <stop offset="100%" stopColor="#58162C" />
            </linearGradient>
            <linearGradient id="tierTop" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E2D1C6" />
              <stop offset="35%" stopColor="#FFF9F1" />
              <stop offset="75%" stopColor="#F7EDE5" />
              <stop offset="100%" stopColor="#D3BFB3" />
            </linearGradient>
            <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE99A" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#C9A66B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#C9A66B" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft table shadow */}
          <ellipse cx="134" cy="236" rx="88" ry="8" fill="#1F0610" fillOpacity="0.7" />

          {/* Champagne Gold Metallic Pedestal Stand */}
          <path d="M118 206 L150 206 L144 226 L124 226 Z" fill="url(#goldStand)" />
          <ellipse cx="134" cy="229" rx="50" ry="7" fill="url(#goldStand)" />
          <ellipse cx="134" cy="204" rx="102" ry="14" fill="url(#goldStand)" />
          <ellipse cx="134" cy="201" rx="96" ry="10" fill="#FFF9F1" fillOpacity="0.24" />

          {/* Bottom Tier */}
          <path d="M48 152 L48 196 C48 204, 220 204, 220 196 L220 152 Z" fill="url(#tierBottom)" />
          <ellipse cx="134" cy="152" rx="86" ry="11" fill="#8C2C4B" stroke="#C9A66B" strokeWidth="1" />
          {/* Gold pearl trim */}
          {Array.from({ length: 17 }).map((_, i) => (
            <circle key={`p1-${i}`} cx={56 + i * 9.8} cy="197" r="2.2" fill="#E8CA93" />
          ))}
          {/* Glossy ganache drip on bottom tier */}
          <path
            d="M48 154 Q58 172 68 157 Q78 178 88 159 Q100 169 112 158 Q124 176 136 158 Q148 170 160 159 Q172 178 184 159 Q198 172 220 155 L220 152 C220 159, 48 159, 48 152 Z"
            fill="#EFCFD1"
            fillOpacity="0.88"
          />

          {/* Middle Tier */}
          <path d="M68 108 L68 150 C68 157, 200 157, 200 150 L200 108 Z" fill="url(#tierMid)" />
          <ellipse cx="134" cy="108" rx="66" ry="9" fill="#C45974" stroke="#C9A66B" strokeWidth="1" />
          {Array.from({ length: 13 }).map((_, i) => (
            <circle key={`p2-${i}`} cx={75 + i * 9.8} cy="151" r="2" fill="#E8CA93" />
          ))}
          <path
            d="M68 110 Q78 125 88 113 Q98 130 110 114 Q122 124 134 113 Q146 128 158 114 Q170 125 182 114 Q191 122 200 111 L200 108 C200 114, 68 114, 68 108 Z"
            fill="#FFF9F1"
            fillOpacity="0.86"
          />

          {/* Top Tier */}
          <path d="M88 70 L88 106 C88 112, 180 112, 180 106 L180 70 Z" fill="url(#tierTop)" />
          <ellipse cx="134" cy="70" rx="46" ry="7" fill="#FFF9F1" stroke="#C9A66B" strokeWidth="1" />
          <path
            d="M88 72 Q98 85 108 75 Q120 89 132 75 Q144 86 156 75 Q168 85 180 72 L180 70 C180 75, 88 75, 88 70 Z"
            fill="#D79AA6"
            fillOpacity="0.72"
          />

          {/* Dimensional Piped Buttercream Roses */}
          {[
            { cx: 64, cy: 186, r: 8 },
            { cx: 134, cy: 188, r: 9.5 },
            { cx: 204, cy: 186, r: 8 },
            { cx: 86, cy: 141, r: 7 },
            { cx: 134, cy: 143, r: 8 },
            { cx: 182, cy: 141, r: 7 }
          ].map((rose, idx) => (
            <g key={idx}>
              <path
                d={`M${rose.cx - rose.r - 4} ${rose.cy + 2} Q${rose.cx - rose.r} ${rose.cy - 5} ${rose.cx - 2} ${rose.cy}`}
                fill="#576942"
              />
              <path
                d={`M${rose.cx + rose.r + 4} ${rose.cy + 2} Q${rose.cx + rose.r} ${rose.cy - 5} ${rose.cx + 2} ${rose.cy}`}
                fill="#576942"
              />
              <circle cx={rose.cx} cy={rose.cy} r={rose.r} fill="#A83F59" />
              <circle cx={rose.cx - 1.2} cy={rose.cy - 1} r={rose.r * 0.65} fill="#D79AA6" />
              <circle cx={rose.cx} cy={rose.cy} r={rose.r * 0.28} fill="#C9A66B" />
            </g>
          ))}

          {/* Optional Golden Cake Topper */}
          {showAgeTopper ? (
            <text
              x="134"
              y="34"
              textAnchor="middle"
              fill="#C9A66B"
              fontSize="20"
              fontWeight="700"
              fontFamily="serif"
            >
              25
            </text>
          ) : (
            <text
              x="134"
              y="33"
              textAnchor="middle"
              fill="#C9A66B"
              fontSize="16"
              fontStyle="italic"
              fontFamily="serif"
            >
              Happy Birthday
            </text>
          )}

          {/* 5 Striped Luxury Candles */}
          {CANDLE_X.map((cx, i) => (
            <g key={cx}>
              <rect x={cx - 3} y="46" width="6" height="22" rx="2" fill="#FFF9F1" stroke="#C9A66B" strokeWidth="0.7" />
              <line x1={cx - 3} y1="53" x2={cx + 3} y2="50" stroke="#D79AA6" strokeWidth="1.3" />
              <line x1={cx - 3} y1="60" x2={cx + 3} y2="57" stroke="#D79AA6" strokeWidth="1.3" />
              <line x1={cx} y1="43" x2={cx} y2="46" stroke="#481327" strokeWidth="1" />

              {candlesLit ? (
                <motion.g
                  animate={{
                    scaleY: [1, 1.18, 0.94, 1.12, 1],
                    x: [-0.7, 0.7, -0.5, 0.5, 0]
                  }}
                  transition={{
                    duration: 0.85 + i * 0.11,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  style={{ transformOrigin: `${cx}px 43px` }}
                >
                  <circle cx={cx} cy="36" r="11" fill="url(#flameGlow)" />
                  <path
                    d={`M${cx} 26 C${cx + 4.5} 33, ${cx + 4} 42, ${cx} 43.5 C${cx - 4} 42, ${cx - 4.5} 33, ${cx} 26 Z`}
                    fill="#FFBD4A"
                  />
                  <ellipse cx={cx} cy="37.5" rx="1.8" ry="3.4" fill="#FFF9F1" />
                </motion.g>
              ) : (
                <motion.path
                  initial={{ opacity: 0.8, y: 0 }}
                  animate={{ opacity: 0, y: -16 }}
                  transition={{ duration: 1.6, ease: "easeOut" }}
                  d={`M${cx} 43 Q${cx - 3} 34 ${cx + 2} 25`}
                  fill="none"
                  stroke="#EFCFD1"
                  strokeOpacity="0.7"
                  strokeWidth="1.5"
                />
              )}
            </g>
          ))}
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        {candlesLit ? (
          <button
            type="button"
            onClick={blowCandles}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/80 bg-gold/15 px-6 py-2.5 text-xs uppercase tracking-[0.24em] text-gold transition hover:bg-gold hover:text-burgundy"
          >
            <Flame size={15} />
            Blow Out the Candles
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCakeCut((c) => !c)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/80 bg-gold/15 px-6 py-2.5 text-xs uppercase tracking-[0.24em] text-gold transition hover:bg-gold hover:text-burgundy"
          >
            <UtensilsCrossed size={15} />
            {cakeCut ? "Slice Served" : "Cut the Cake"}
          </button>
        )}
      </div>

      <AnimatePresence>
        {!candlesLit && !cakeCut && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 font-cinematic text-lg italic text-blush sm:text-xl"
          >
            Make a secret birthday wish, River — now cut the cake!
          </motion.p>
        )}

        {cakeCut && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="ivory-paper mt-5 flex max-w-md flex-col items-center rounded-2xl border border-gold/60 px-6 py-5 text-center text-burgundy shadow-2xl"
          >
            <div className="flex items-center gap-2 text-velvet">
              <Sparkles size={16} />
              <span className="font-title text-base font-semibold">First Slice for the Birthday Queen</span>
            </div>
            <p className="mt-2 font-cinematic text-lg italic leading-relaxed text-burgundy">
              Official Birthday Rule #1: Zero calories today. Official Rule #2: You have to smile right now!
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
