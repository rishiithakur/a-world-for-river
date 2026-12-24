"use client";

import { useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";
import { withBasePath } from "@/lib/media-url";

interface MusicControlProps {
  /** Set true right after a user gesture (e.g. clicking "Enter") to satisfy autoplay policies. */
  shouldPlay: boolean;
  muted: boolean;
  onToggleMute: () => void;
  /** Pauses background music automatically when a personal video message is playing. */
  temporarilyPaused?: boolean;
}

export function MusicControl({
  shouldPlay,
  muted,
  onToggleMute,
  temporarilyPaused = false
}: MusicControlProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (shouldPlay && !temporarilyPaused && !muted) {
      el.volume = 0.32;
      el.play().catch(() => {});
    } else if (temporarilyPaused) {
      el.pause();
    }
  }, [shouldPlay, temporarilyPaused, muted]);

  return (
    <>
      <audio ref={audioRef} src={withBasePath(birthdayConfig.music.entranceTrack)} loop muted={muted} />
      <button
        type="button"
        onClick={() => {
          onToggleMute();
          if (muted && !temporarilyPaused) {
            audioRef.current?.play().catch(() => {});
          }
        }}
        aria-label={muted ? "Unmute music" : "Mute music"}
        className="fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 bg-burgundy/80 text-gold shadow-lg backdrop-blur-sm transition hover:bg-burgundy"
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
    </>
  );
}
