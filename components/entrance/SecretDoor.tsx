"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { entranceContent } from "@/config/content";
import { IS_STATIC_PREVIEW } from "@/lib/media-url";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { RoseBloom } from "@/components/floral/RoseBloom";
import { FloralFrameAccent } from "@/components/floral/FloralFrameAccent";
import { FloatingBalloons } from "@/components/celebration/FloatingBalloons";

const EXPECTED_STATIC_HASH = (process.env.NEXT_PUBLIC_ENTRANCE_KEY_SHA256 ?? "").trim().toLowerCase();

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

interface SecretDoorProps {
  onUnlocked: () => void;
}

/**
 * Scene 01 — Immersive Animated Birthday Opening & Password Gate:
 * Features blooming rose, subtle golden bokeh petals, celebratory balloons,
 * personal birthday welcome for River, and a password-only entry field
 * matching characters and numbers case-insensitively.
 */
export function SecretDoor({ onUnlocked }: SecretDoorProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (IS_STATIC_PREVIEW) {
      // No password finalized yet -> allow clean preview entry only when key hash is unset
      if (!EXPECTED_STATIC_HASH) {
        onUnlocked();
        return;
      }
      const candidate = password.trim().toLowerCase();
      if (!candidate) {
        setError(entranceContent.genericError);
        return;
      }
      setLoading(true);
      try {
        const hash = await sha256Hex(candidate);
        if (hash !== EXPECTED_STATIC_HASH) {
          setError(entranceContent.genericError);
          setLoading(false);
          return;
        }
        onUnlocked();
      } catch {
        setError(entranceContent.genericError);
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password })
      });
      if (!res.ok) {
        setError(entranceContent.genericError);
        setLoading(false);
        return;
      }
      onUnlocked();
    } catch {
      setError(entranceContent.genericError);
      setLoading(false);
    }
  }

  const awaitingPasswordConfig = IS_STATIC_PREVIEW && !EXPECTED_STATIC_HASH;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-5 py-16 text-center"
    >
      <FloralEnvironment variant="golden-aura" />
      <FloatingBalloons />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9 }}
        className="relative z-10 flex w-full max-w-2xl flex-col items-center rounded-[32px] border-2 border-gold/55 bg-darkRose/40 px-6 py-11 shadow-2xl shadow-black/70 backdrop-blur-md sm:px-12 sm:py-14"
      >
        <FloralFrameAccent />

        <RoseBloom size={92} autoBloomDelay={0.15} />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.85 }}
          className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.38em] text-gold/90"
        >
          <Sparkles size={13} />
          <span>25 December · A Birthday Gift For You</span>
          <Sparkles size={13} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 1 }}
          className="text-shadow-gold mt-4 font-title text-4xl font-medium leading-tight text-ivory sm:text-5xl md:text-6xl"
        >
          Happy Birthday, My Beautiful River
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.95 }}
          className="mt-4 font-script text-4xl text-gold sm:text-5xl"
        >
          {entranceContent.welcome}
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.25, duration: 0.9 }}
          className="mt-3 max-w-md font-cinematic text-lg italic leading-relaxed text-blush/90 sm:text-xl"
        >
          Everything I have gathered for your special day is waiting inside.
        </motion.p>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.45, duration: 0.85 }}
          className="mt-8 flex w-full max-w-sm flex-col items-center gap-4"
        >
          <label htmlFor="birthday-password" className="sr-only">
            Enter secret birthday password
          </label>
          <input
            id="birthday-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={
              awaitingPasswordConfig ? "Enter password (pending configuration)" : "Enter secret password"
            }
            autoComplete="off"
            className="w-full rounded-full border border-gold/55 bg-burgundy/65 px-7 py-3.5 text-center font-body text-sm tracking-widest text-ivory placeholder:text-blush/45 outline-none backdrop-blur-sm transition focus:border-gold focus:bg-burgundy/85"
          />

          {error && <p className="font-cinematic text-base italic text-blush">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 min-h-[44px] rounded-full border-2 border-gold/80 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.28em] text-gold shadow-lg shadow-black/40 transition hover:bg-gold hover:text-burgundy disabled:opacity-50"
          >
            {loading ? "Opening…" : awaitingPasswordConfig ? "Enter Birthday Experience" : "Unlock Surprise"}
          </button>
        </motion.form>
      </motion.div>
    </motion.div>
  );
}
