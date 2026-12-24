"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Menu,
  X
} from "lucide-react";
import { SecretDoor } from "@/components/entrance/SecretDoor";
import { UniverseReveal } from "@/components/birthday/UniverseReveal";
import { TheBeginning } from "@/components/birthday/TheBeginning";
import { HeartMemories } from "@/components/heart-collage/HeartMemories";
import { JourneyTimeline } from "@/components/timeline/JourneyTimeline";
import { InterestGrid } from "@/components/memories/InterestGrid";
import { LoveLetter } from "@/components/letter/LoveLetter";
import { HeartbeatReveal } from "@/components/heartbeat/HeartbeatReveal";
import { Finale } from "@/components/finale/Finale";
import { HappyBirthday2026 } from "@/components/birthday2026/HappyBirthday2026";
import { BirthdayVideosPage } from "@/components/videos/BirthdayVideosPage";
import { EarlierMemoriesPage } from "@/components/memories-archive/EarlierMemoriesPage";
import { ChristmasFamilySection } from "@/components/christmas/ChristmasFamilySection";
import { BirthdayWishesPage } from "@/components/wishes/BirthdayWishesPage";
import { CuratedPortraitsPage } from "@/components/curated/CuratedPortraitsPage";
import { IS_STATIC_PREVIEW } from "@/lib/media-url";

export type Stage =
  | "checking"
  | "locked"
  | "home"
  | "wishes"
  | "photos-2026"
  | "video-messages"
  | "celebration-videos"
  | "christmas-family"
  | "beginning"
  | "heart-memories"
  | "timeline"
  | "curated-portraits"
  | "memories-2025"
  | "memories-early-2026"
  | "interests"
  | "letter"
  | "heartbeat"
  | "finale";

interface PageDef {
  id: Exclude<Stage, "checking" | "locked">;
  label: string;
  group: "Celebration" | "Videos & Wishes" | "Memories" | "From My Heart";
}

const PAGES: PageDef[] = [
  { id: "home", label: "Birthday Home", group: "Celebration" },
  { id: "wishes", label: "Birthday Wishes", group: "Celebration" },
  { id: "photos-2026", label: "Birthday 2026 Photos", group: "Celebration" },
  { id: "christmas-family", label: "Christmas & Family", group: "Celebration" },
  { id: "video-messages", label: "Special Video Messages", group: "Videos & Wishes" },
  { id: "celebration-videos", label: "Celebration & Gift Videos", group: "Videos & Wishes" },
  { id: "beginning", label: "25 Dec Story", group: "Memories" },
  { id: "heart-memories", label: "Inside My Heart", group: "Memories" },
  { id: "timeline", label: "Growing Up Gallery", group: "Memories" },
  { id: "curated-portraits", label: "Curated Portraits & Gifts", group: "Memories" },
  { id: "memories-2025", label: "2025 Memories", group: "Memories" },
  { id: "memories-early-2026", label: "Earlier 2026 Moments", group: "Memories" },
  { id: "interests", label: "Our Little Universe", group: "From My Heart" },
  { id: "letter", label: "A Letter From My Heart", group: "From My Heart" },
  { id: "heartbeat", label: "Our Portraits Mosaic", group: "From My Heart" },
  { id: "finale", label: "Final Birthday Wish", group: "From My Heart" }
];

const QUICK_NAV_IDS: PageDef["id"][] = [
  "home",
  "photos-2026",
  "video-messages",
  "celebration-videos",
  "christmas-family",
  "memories-2025",
  "curated-portraits",
  "letter"
];

function resolveInitialHashStage(): Stage | null {
  if (typeof window === "undefined") return null;
  const h = window.location.hash.replace(/^#/, "");
  if (PAGES.some((p) => p.id === h)) {
    return h as Stage;
  }
  return null;
}

export function Experience() {
  const [stage, setStage] = useState<Stage>("checking");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const hashStage = resolveInitialHashStage();
    if (IS_STATIC_PREVIEW) {
      setStage(hashStage ?? "home");
      return;
    }

    let active = true;
    fetch("/api/session", { credentials: "include" })
      .then((r) => r.json())
      .then((data: { authenticated: boolean }) => {
        if (!active) return;
        setStage(data.authenticated ? (hashStage ?? "home") : "locked");
      })
      .catch(() => {
        if (active) setStage("locked");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    function onHashChange() {
      const target = resolveInitialHashStage();
      if (target && stage !== "locked" && stage !== "checking") {
        setStage(target);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [stage]);

  function navigateTo(next: Stage) {
    setMobileMenuOpen(false);
    setStage(next);
    if (typeof window !== "undefined") {
      if (next !== "locked" && next !== "checking") {
        window.history.replaceState(null, "", `#${next}`);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleUnlock() {
    navigateTo(resolveInitialHashStage() ?? "home");
  }

  async function handleLogout() {
    setMobileMenuOpen(false);
    if (!IS_STATIC_PREVIEW) {
      await fetch("/api/session", { method: "DELETE", credentials: "include" }).catch(() => {});
    }
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    setStage("locked");
  }

  const pageIdx = PAGES.findIndex((p) => p.id === stage);
  const currentPage = pageIdx >= 0 ? PAGES[pageIdx] : null;
  const prevPage = pageIdx > 0 ? PAGES[pageIdx - 1] : null;
  const nextPage = pageIdx >= 0 && pageIdx < PAGES.length - 1 ? PAGES[pageIdx + 1] : null;
  const isUnlocked = stage !== "checking" && stage !== "locked";

  return (
    <main className="relative min-h-screen bg-burgundy text-ivory">
      {/* Clean Responsive Top Header */}
      {isUnlocked && (
        <header className="fixed inset-x-0 top-0 z-40 border-b border-gold/25 bg-burgundy/88 backdrop-blur-md">
          {pageIdx >= 0 && (
            <div className="h-[2px] w-full bg-burgundy">
              <div
                className="h-full bg-gradient-to-r from-velvet via-gold to-rose transition-all duration-500"
                style={{ width: `${Math.round(((pageIdx + 1) / PAGES.length) * 100)}%` }}
              />
            </div>
          )}

          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <button
              type="button"
              onClick={() => navigateTo("home")}
              className="shrink-0 font-script text-2xl text-gold transition hover:text-ivory sm:text-3xl"
            >
              River&apos;s World
            </button>

            {/* Quick desktop navigation pills */}
            <nav aria-label="Primary pages" className="hidden items-center gap-1.5 lg:flex">
              {QUICK_NAV_IDS.map((pid) => {
                const def = PAGES.find((p) => p.id === pid);
                if (!def) return null;
                const active = stage === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => navigateTo(pid)}
                    className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.14em] transition ${
                      active
                        ? "border-gold bg-gold font-medium text-burgundy"
                        : "border-gold/30 bg-darkRose/40 text-ivory/90 hover:border-gold"
                    }`}
                  >
                    {def.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-label="Open all pages menu"
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-darkRose/70 px-3.5 py-1.5 text-xs uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-burgundy"
              >
                {mobileMenuOpen ? <X size={14} /> : <Menu size={14} />}
                <span>Pages ({PAGES.length})</span>
              </button>

              {!IS_STATIC_PREVIEW && (
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out and lock"
                  className="inline-flex items-center gap-1 rounded-full border border-rose/40 bg-burgundy/80 px-3 py-1.5 text-xs uppercase tracking-[0.14em] text-blush/90 transition hover:border-gold hover:text-gold"
                >
                  <Lock size={12} />
                  <span className="hidden sm:inline">Lock</span>
                </button>
              )}
            </div>
          </div>

          {/* All-Pages Drawer (Mobile + Desktop full directory) */}
          {mobileMenuOpen && (
            <div className="max-h-[80vh] overflow-y-auto border-t border-gold/25 bg-[#2d0a17]/98 px-4 py-5 shadow-2xl backdrop-blur-xl sm:px-8">
              <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {(["Celebration", "Videos & Wishes", "Memories", "From My Heart"] as const).map(
                  (grp) => (
                    <div key={grp} className="space-y-2">
                      <p className="border-b border-gold/25 pb-1.5 text-[11px] uppercase tracking-[0.24em] text-gold">
                        {grp}
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {PAGES.filter((p) => p.group === grp).map((p) => {
                          const active = stage === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => navigateTo(p.id)}
                              className={`rounded-xl border px-3 py-2 text-left text-xs uppercase tracking-[0.14em] transition ${
                                active
                                  ? "border-gold bg-gold font-semibold text-burgundy"
                                  : "border-gold/20 bg-darkRose/30 text-ivory/90 hover:border-gold/55 hover:bg-darkRose/60"
                              }`}
                            >
                              {p.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </header>
      )}

      <AnimatePresence mode="wait">
        {stage === "checking" && (
          <div key="checking" className="flex min-h-screen items-center justify-center">
            <span className="h-3 w-3 animate-pulseGlow rounded-full bg-gold" />
          </div>
        )}

        {stage === "locked" && <SecretDoor key="locked" onUnlocked={handleUnlock} />}

        {stage === "home" && (
          <UniverseReveal key="home" onContinue={() => navigateTo("wishes")} />
        )}

        {stage === "wishes" && <BirthdayWishesPage key="wishes" />}

        {stage === "photos-2026" && <HappyBirthday2026 key="photos-2026" />}

        {stage === "video-messages" && (
          <BirthdayVideosPage key="video-messages" mode="personal" />
        )}

        {stage === "celebration-videos" && (
          <BirthdayVideosPage key="celebration-videos" mode="celebration" />
        )}

        {stage === "christmas-family" && <ChristmasFamilySection key="christmas-family" />}

        {stage === "beginning" && (
          <TheBeginning key="beginning" onContinue={() => navigateTo("heart-memories")} />
        )}

        {stage === "heart-memories" && (
          <HeartMemories key="heart-memories" onContinue={() => navigateTo("timeline")} />
        )}

        {stage === "timeline" && (
          <JourneyTimeline key="timeline" onContinue={() => navigateTo("curated-portraits")} />
        )}

        {stage === "curated-portraits" && <CuratedPortraitsPage key="curated-portraits" />}

        {stage === "memories-2025" && (
          <EarlierMemoriesPage key="memories-2025" era="2025" />
        )}

        {stage === "memories-early-2026" && (
          <EarlierMemoriesPage key="memories-early-2026" era="early-2026" />
        )}

        {stage === "interests" && (
          <InterestGrid key="interests" onContinue={() => navigateTo("letter")} />
        )}

        {stage === "letter" && (
          <LoveLetter key="letter" onContinue={() => navigateTo("heartbeat")} />
        )}

        {stage === "heartbeat" && (
          <HeartbeatReveal key="heartbeat" onContinue={() => navigateTo("finale")} />
        )}

        {stage === "finale" && <Finale key="finale" />}
      </AnimatePresence>

      {/* Consistent Page-to-Page Previous / Next Footer */}
      {isUnlocked && currentPage && (
        <footer className="border-t border-gold/25 bg-[#290714] px-4 py-8 text-ivory sm:px-8">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="w-full sm:w-auto">
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => navigateTo(prevPage.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/50 bg-darkRose/45 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-blush transition hover:border-gold hover:text-gold sm:w-auto"
                >
                  <ChevronLeft size={15} />
                  <span>Prev: {prevPage.label}</span>
                </button>
              ) : (
                <span className="hidden sm:inline-block" />
              )}
            </div>

            <p className="text-center text-[11px] uppercase tracking-[0.26em] text-gold/80">
              Page {pageIdx + 1} of {PAGES.length} · {currentPage.label}
            </p>

            <div className="w-full sm:w-auto">
              {nextPage ? (
                <button
                  type="button"
                  onClick={() => navigateTo(nextPage.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-gold bg-gold/15 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-gold transition hover:bg-gold hover:text-burgundy sm:w-auto"
                >
                  <span>Next: {nextPage.label}</span>
                  <ChevronRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigateTo("home")}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/60 bg-gold/15 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-gold transition hover:bg-gold hover:text-burgundy sm:w-auto"
                >
                  <span>Back to Birthday Home</span>
                </button>
              )}
            </div>
          </div>
        </footer>
      )}
    </main>
  );
}
