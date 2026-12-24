"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Cake, Film, History, LogOut, Sparkles, TreePine } from "lucide-react";
import { SecretDoor } from "@/components/entrance/SecretDoor";
import { UniverseReveal } from "@/components/birthday/UniverseReveal";
import { TheBeginning } from "@/components/birthday/TheBeginning";
import { HeartMemories } from "@/components/heart-collage/HeartMemories";
import { JourneyTimeline } from "@/components/timeline/JourneyTimeline";
import { InterestGrid } from "@/components/memories/InterestGrid";
import { MultimediaChapter } from "@/components/media/MultimediaChapter";
import { HeartbeatReveal } from "@/components/heartbeat/HeartbeatReveal";
import { Finale } from "@/components/finale/Finale";
import { HappyBirthday2026 } from "@/components/birthday2026/HappyBirthday2026";
import { BirthdayVideosPage } from "@/components/videos/BirthdayVideosPage";
import { EarlierMemoriesPage } from "@/components/memories-archive/EarlierMemoriesPage";
import { MusicControl } from "@/components/shared/MusicControl";
import { IS_STATIC_PREVIEW } from "@/lib/media-url";

export type Stage =
  | "checking"
  | "locked"
  | "happy-2026"
  | "birthday-videos"
  | "memories-2025"
  | "reveal"
  | "beginning"
  | "heart-memories"
  | "timeline"
  | "interests"
  | "multimedia"
  | "heartbeat"
  | "finale";

const STORY_STAGE_ORDER: Stage[] = [
  "reveal",
  "beginning",
  "heart-memories",
  "timeline",
  "interests",
  "multimedia",
  "heartbeat",
  "finale"
];

export function Experience() {
  const [stage, setStage] = useState<Stage>("checking");
  const [musicStarted, setMusicStarted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);

  useEffect(() => {
    if (IS_STATIC_PREVIEW) {
      setStage("locked");
      return;
    }
    let active = true;
    fetch("/api/session", { credentials: "include" })
      .then((r) => r.json())
      .then((data: { authenticated: boolean }) => {
        if (!active) return;
        setStage(data.authenticated ? "happy-2026" : "locked");
      })
      .catch(() => {
        if (active) setStage("locked");
      });
    return () => {
      active = false;
    };
  }, []);

  function navigateTo(next: Stage, scrollTargetId?: string) {
    setVideoPlaying(false);
    setStage(next);
    if (typeof window !== "undefined") {
      if (scrollTargetId) {
        setTimeout(() => {
          document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  function advanceStory(next: Stage) {
    navigateTo(next);
  }

  function handleUnlock() {
    setMusicStarted(true);
    setStage("happy-2026");
  }

  async function handleLogout() {
    setVideoPlaying(false);
    setMusicStarted(false);
    if (!IS_STATIC_PREVIEW) {
      await fetch("/api/session", { method: "DELETE", credentials: "include" }).catch(() => {});
    }
    setStage("locked");
  }

  const storyIdx = STORY_STAGE_ORDER.indexOf(stage);
  const progress =
    storyIdx >= 0 ? ((storyIdx + 1) / STORY_STAGE_ORDER.length) * 100 : 0;

  const isUnlocked = stage !== "checking" && stage !== "locked";

  return (
    <main className="relative min-h-screen bg-burgundy text-ivory">
      {/* Subtle luxury top navigation for unlocked experience */}
      {isUnlocked && (
        <header className="fixed inset-x-0 top-0 z-40 border-b border-gold/25 bg-burgundy/80 backdrop-blur-md">
          {storyIdx >= 0 && (
            <div className="h-[2px] w-full bg-burgundy">
              <div
                className="h-full bg-gradient-to-r from-velvet via-gold to-rose transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <nav
            aria-label="Birthday sections"
            className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6"
          >
            <button
              type="button"
              onClick={() => navigateTo("happy-2026")}
              className="font-script text-2xl text-gold transition hover:text-ivory"
            >
              River&apos;s Birthday
            </button>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => navigateTo("happy-2026")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.16em] transition ${
                  stage === "happy-2026"
                    ? "border-gold bg-gold font-medium text-burgundy"
                    : "border-gold/35 bg-darkRose/45 text-ivory/90 hover:border-gold"
                }`}
              >
                <Cake size={12} />
                <span>Happy Birthday 2026</span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo("happy-2026", "christmas-family-section")}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-950/60 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-emerald-100 transition hover:border-gold hover:text-gold"
              >
                <TreePine size={12} className="text-emerald-300" />
                <span>Christmas &amp; Family</span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo("birthday-videos")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.16em] transition ${
                  stage === "birthday-videos"
                    ? "border-gold bg-gold font-medium text-burgundy"
                    : "border-gold/35 bg-darkRose/45 text-ivory/90 hover:border-gold"
                }`}
              >
                <Film size={12} />
                <span>Birthday Videos</span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo("memories-2025")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.16em] transition ${
                  stage === "memories-2025"
                    ? "border-gold bg-gold font-medium text-burgundy"
                    : "border-gold/35 bg-darkRose/45 text-ivory/90 hover:border-gold"
                }`}
              >
                <History size={12} />
                <span>Earlier Memories</span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo("reveal")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.16em] transition ${
                  storyIdx >= 0
                    ? "border-gold bg-gold font-medium text-burgundy"
                    : "border-gold/35 bg-darkRose/45 text-ivory/90 hover:border-gold"
                }`}
              >
                <Sparkles size={12} />
                <span>Our Story</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                title="Lock site and sign out"
                className="inline-flex items-center gap-1 rounded-full border border-rose/40 bg-burgundy/80 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-blush/90 transition hover:border-gold hover:text-gold"
              >
                <LogOut size={12} />
                <span>Lock</span>
              </button>
            </div>
          </nav>
        </header>
      )}

      {isUnlocked && (
        <MusicControl
          shouldPlay={musicStarted}
          muted={musicMuted}
          onToggleMute={() => setMusicMuted((m) => !m)}
          temporarilyPaused={videoPlaying}
        />
      )}

      <AnimatePresence mode="wait">
        {stage === "checking" && (
          <div key="checking" className="flex min-h-screen items-center justify-center">
            <span className="h-3 w-3 animate-pulseGlow rounded-full bg-gold" />
          </div>
        )}

        {stage === "locked" && <SecretDoor key="locked" onUnlocked={handleUnlock} />}

        {stage === "happy-2026" && (
          <HappyBirthday2026
            key="happy-2026"
            musicMuted={musicMuted}
            onToggleMusic={() => {
              setMusicStarted(true);
              setMusicMuted((m) => !m);
            }}
            onVideoPlayStateChange={setVideoPlaying}
            onNavigateVideos={() => navigateTo("birthday-videos")}
            onNavigateMemories2025={() => navigateTo("memories-2025")}
            onStartStory={() => advanceStory("reveal")}
          />
        )}

        {stage === "birthday-videos" && (
          <BirthdayVideosPage
            key="birthday-videos"
            onVideoPlayStateChange={setVideoPlaying}
            onNavigateMemories2025={() => navigateTo("memories-2025")}
          />
        )}

        {stage === "memories-2025" && (
          <EarlierMemoriesPage
            key="memories-2025"
            onVideoPlayStateChange={setVideoPlaying}
          />
        )}

        {stage === "reveal" && (
          <UniverseReveal key="reveal" onContinue={() => advanceStory("beginning")} />
        )}

        {stage === "beginning" && (
          <TheBeginning key="beginning" onContinue={() => advanceStory("heart-memories")} />
        )}

        {stage === "heart-memories" && (
          <HeartMemories key="heart-memories" onContinue={() => advanceStory("timeline")} />
        )}

        {stage === "timeline" && (
          <JourneyTimeline key="timeline" onContinue={() => advanceStory("interests")} />
        )}

        {stage === "interests" && (
          <InterestGrid key="interests" onContinue={() => advanceStory("multimedia")} />
        )}

        {stage === "multimedia" && (
          <MultimediaChapter key="multimedia" onContinue={() => advanceStory("heartbeat")} />
        )}

        {stage === "heartbeat" && (
          <HeartbeatReveal key="heartbeat" onContinue={() => advanceStory("finale")} />
        )}

        {stage === "finale" && <Finale key="finale" />}
      </AnimatePresence>
    </main>
  );
}
