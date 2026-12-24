"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { entranceContent } from "@/config/content";
import { IS_STATIC_PREVIEW } from "@/lib/media-url";
import { FloralEnvironment } from "@/components/floral/FloralEnvironment";
import { RoseBloom } from "@/components/floral/RoseBloom";

interface SecretDoorProps {
  onUnlocked: () => void;
}

/**
 * Scene 01 — The Secret Door:
 * An intimate dark burgundy rose garden at night welcoming River.
 */
export function SecretDoor({ onUnlocked }: SecretDoorProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      className="garden-vignette relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-burgundy px-6 py-16 text-center"
    >
      <FloralEnvironment variant="garden-night" />

      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <RoseBloom size={84} autoBloomDelay={0.15} />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.9 }}
          className="mt-5 text-xs uppercase tracking-[0.42em] text-gold/85"
        >
          {entranceContent.eyebrow}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 1.1 }}
          className="text-shadow-gold mt-5 font-title text-3xl font-medium leading-tight text-ivory sm:text-5xl md:text-6xl"
        >
          {entranceContent.headline}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 1 }}
          className="mt-6 font-script text-4xl text-gold sm:text-5xl"
        >
          {entranceContent.welcome}
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="mt-4 max-w-md font-cinematic text-lg italic text-blush/85 sm:text-xl"
        >
          {entranceContent.subtitle}
        </motion.p>

        {IS_STATIC_PREVIEW ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, duration: 0.9 }}
            className="mt-10 flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-gold/45 bg-darkRose/35 p-6 backdrop-blur-sm"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-burgundy/80 px-3.5 py-1 text-[10px] uppercase tracking-[0.24em] text-gold">
              <Lock size={11} />
              <span>GitHub Pages Static Preview</span>
            </div>
            <p className="font-cinematic text-base leading-relaxed text-blush/90">
              Server-side password authentication and private photo/video streams are inactive in
              static hosting. Enter below to preview all layouts, typography, Christmas wishes, and
              animations safely without exposing personal media.
            </p>
            <button
              type="button"
              onClick={onUnlocked}
              className="mt-1 rounded-full border border-gold/80 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.28em] text-gold shadow-lg shadow-black/30 transition hover:bg-gold hover:text-burgundy"
            >
              Enter Design Preview
            </button>
          </motion.div>
        ) : (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.1, duration: 0.9 }}
            className="mt-10 flex w-full max-w-sm flex-col items-center gap-4"
          >
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={entranceContent.passwordPlaceholder}
              autoComplete="off"
              className="w-full rounded-full border border-gold/45 bg-darkRose/30 px-7 py-3.5 text-center font-body text-sm tracking-widest text-ivory placeholder:text-blush/45 outline-none backdrop-blur-sm transition focus:border-gold focus:bg-darkRose/45"
            />
            {error && <p className="font-cinematic text-base italic text-blush">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="mt-1 rounded-full border border-gold/80 bg-gold/15 px-10 py-3 font-title text-xs uppercase tracking-[0.28em] text-gold shadow-lg shadow-black/30 transition hover:bg-gold hover:text-burgundy disabled:opacity-50"
            >
              {loading ? "Opening…" : entranceContent.enterLabel}
            </button>
          </motion.form>
        )}
      </div>
    </motion.div>
  );
}
