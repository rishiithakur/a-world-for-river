"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, FolderOpen, Lock, Menu, X } from "lucide-react";
import { SecretDoor } from "@/components/entrance/SecretDoor";
import { UniverseReveal } from "@/components/birthday/UniverseReveal";
import { BeforeYouBeginPage } from "@/components/birthday/BeforeYouBeginPage";
import { TheBeginning } from "@/components/birthday/TheBeginning";
import { HeartMemories } from "@/components/heart-collage/HeartMemories";
import { JourneyTimeline } from "@/components/timeline/JourneyTimeline";
import { InterestGrid } from "@/components/memories/InterestGrid";
import { LoveLetter } from "@/components/letter/LoveLetter";
import { PersonalHeartNotePage } from "@/components/letter/PersonalHeartNotePage";
import { HeartbeatReveal } from "@/components/heartbeat/HeartbeatReveal";
import { Finale } from "@/components/finale/Finale";
import { HappyBirthday2026 } from "@/components/birthday2026/HappyBirthday2026";
import { BirthdayVideosPage } from "@/components/videos/BirthdayVideosPage";
import { EarlierMemoriesPage } from "@/components/memories-archive/EarlierMemoriesPage";
import { ChristmasFamilySection } from "@/components/christmas/ChristmasFamilySection";
import { BirthdayWishesPage } from "@/components/wishes/BirthdayWishesPage";
import { CuratedPortraitsPage } from "@/components/curated/CuratedPortraitsPage";
import { ThousandNamesPage } from "@/components/names/ThousandNamesPage";
import { DreamsOfFuturePage } from "@/components/dreams/DreamsOfFuturePage";
import {
  DriveSessionProvider,
  useDriveSession
} from "@/components/drive/DriveSessionProvider";
import { IS_STATIC_PREVIEW } from "@/lib/media-url";

export type Stage =
  | "checking"
  | "locked"
  | "home"
  | "before-you-begin"
  | "beginning"
  | "heart-memories"
  | "timeline"
  | "interests"
  | "thousand-names"
  | "wishes"
  | "photos-2026"
  | "curated-portraits"
  | "memories-2025"
  | "memories-early-2026"
  | "video-messages"
  | "celebration-videos"
  | "christmas-family"
  | "letter"
  | "dreams"
  | "personal-note"
  | "heartbeat"
  | "finale";

interface PageDef {
  id: Exclude<Stage, "checking" | "locked">;
  label: string;
  group: "Opening" | "Heart & Memories" | "Videos & Letters" | "Forever";
}

const PAGES: PageDef[] = [
  { id: "home", label: "Happy Birthday Opening", group: "Opening" },
  { id: "before-you-begin", label: "Before You Begin", group: "Opening" },
  { id: "beginning", label: "25 December · How It Began", group: "Opening" },
  { id: "heart-memories", label: "The Heart of My Memories", group: "Opening" },
  { id: "timeline", label: "A Birthday Written in Memories", group: "Heart & Memories" },
  { id: "interests", label: "Everything I Love About You", group: "Heart & Memories" },
  { id: "thousand-names", label: "A Thousand Names, One Love", group: "Heart & Memories" },
  { id: "wishes", label: "Happy Birthday, My Love", group: "Heart & Memories" },
  { id: "photos-2026", label: "A Collection of Photographs", group: "Heart & Memories" },
  { id: "curated-portraits", label: "Little Gifts and Surprises", group: "Heart & Memories" },
  { id: "memories-2025", label: "Our 2025 Memories", group: "Heart & Memories" },
  { id: "memories-early-2026", label: "Our 2026 Memories", group: "Heart & Memories" },
  { id: "video-messages", label: "Messages I Recorded for You", group: "Videos & Letters" },
  { id: "celebration-videos", label: "Our Special Videos", group: "Videos & Letters" },
  { id: "christmas-family", label: "Christmas & Family Love", group: "Videos & Letters" },
  { id: "letter", label: "Letters From My Heart", group: "Videos & Letters" },
  { id: "dreams", label: "Dreams of Our Future", group: "Forever" },
  { id: "personal-note", label: "A Personal Note from My Heart", group: "Forever" },
  { id: "heartbeat", label: "Before the Final Surprise", group: "Forever" },
  { id: "finale", label: "One Last Message", group: "Forever" }
];

// Concise, non-overlapping desktop quick bar links
const QUICK_NAV_IDS: PageDef["id"][] = [
  "home",
  "before-you-begin",
  "heart-memories",
  "thousand-names",
  "photos-2026",
  "video-messages",
  "letter"
];

const STATIC_UNLOCK_SESSION_KEY = "river_static_unlocked";

function resolveHashStage(): Stage | null {
  if (typeof window === "undefined") return null;
  const h = window.location.hash.replace(/^#/, "");
  if (PAGES.some((p) => p.id === h)) {
    return h as Stage;
  }
  return null;
}

export function Experience() {
  return (
    <MotionConfig reducedMotion="user">
      <DriveSessionProvider>
        <ExperienceInner />
      </DriveSessionProvider>
    </MotionConfig>
  );
}

function ExperienceInner() {
  const [stage, setStage] = useState<Stage>("checking");
  const [historyStack, setHistoryStack] = useState<Stage[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const drive = useDriveSession();

  useEffect(() => {
    const hashStage = resolveHashStage();
    if (IS_STATIC_PREVIEW) {
      const unlocked =
        typeof window !== "undefined" &&
        window.sessionStorage.getItem(STATIC_UNLOCK_SESSION_KEY) === "1";
      setStage(unlocked ? (hashStage ?? "home") : "locked");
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

  // Keep Next stage synchronized cleanly with browser Back/Forward buttons
  useEffect(() => {
    if (typeof window === "undefined") return;
    function syncFromUrl() {
      const target = resolveHashStage();
      if (target && stage !== "locked" && stage !== "checking") {
        setStage(target);
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener("hashchange", syncFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener("hashchange", syncFromUrl);
    };
  }, [stage]);

  const navigateTo = useCallback(
    (next: Stage, pushHistory = true) => {
      setMobileMenuOpen(false);
      if (next !== stage && stage !== "checking" && stage !== "locked") {
        setHistoryStack((prev) => [...prev.slice(-30), stage]);
      }
      setStage(next);
      if (typeof window !== "undefined") {
        if (next !== "locked" && next !== "checking") {
          const nextHash = `#${next}`;
          if (pushHistory && window.location.hash !== nextHash) {
            window.history.pushState({ stage: next }, "", nextHash);
          } else {
            window.history.replaceState({ stage: next }, "", nextHash);
          }
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [stage]
  );

  function handleUnlock() {
    if (IS_STATIC_PREVIEW && typeof window !== "undefined") {
      window.sessionStorage.setItem(STATIC_UNLOCK_SESSION_KEY, "1");
    }
    const initial = resolveHashStage() ?? "home";
    setStage(initial);
    if (typeof window !== "undefined") {
      window.history.replaceState({ stage: initial }, "", `#${initial}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleGoBack() {
    setMobileMenuOpen(false);
    if (typeof window !== "undefined" && historyStack.length > 0) {
      const previous = historyStack[historyStack.length - 1];
      setHistoryStack((prev) => prev.slice(0, -1));
      setStage(previous);
      window.history.replaceState({ stage: previous }, "", `#${previous}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const idx = PAGES.findIndex((p) => p.id === stage);
    if (idx > 0) {
      navigateTo(PAGES[idx - 1].id);
    }
  }

  async function handleLogout() {
    setMobileMenuOpen(false);
    setHistoryStack([]);
    if (IS_STATIC_PREVIEW && typeof window !== "undefined") {
      window.sessionStorage.removeItem(STATIC_UNLOCK_SESSION_KEY);
    } else {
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
  const canGoBack = historyStack.length > 0 || pageIdx > 0;

  return (
    <main className="relative min-h-screen bg-burgundy text-ivory">
      {/* Enchanted Header with Accurate Dynamic Navigation & Back Button */}
      {isUnlocked && (
        <header className="fixed inset-x-0 top-0 z-40 border-b border-gold/25 bg-burgundy/90 backdrop-blur-md">
          {pageIdx >= 0 && (
            <div className="h-[2px] w-full bg-burgundy">
              <div
                className="h-full bg-gradient-to-r from-velvet via-gold to-rose transition-all duration-500"
                style={{ width: `${Math.round(((pageIdx + 1) / PAGES.length) * 100)}%` }}
              />
            </div>
          )}

          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6 2xl:max-w-[1440px]">
            <div className="flex items-center gap-2">
              {canGoBack && (
                <button
                  type="button"
                  onClick={handleGoBack}
                  aria-label="Go back to previous page"
                  className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-darkRose/60 px-3 py-1.5 text-xs uppercase tracking-[0.14em] text-gold transition hover:bg-gold hover:text-burgundy"
                >
                  <ArrowLeft size={13} />
                  <span>Back</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => navigateTo("home")}
                className="shrink-0 font-script text-2xl text-gold transition hover:text-ivory sm:text-3xl"
              >
                For River
              </button>
            </div>

            <nav aria-label="Primary pages" className="hidden items-center gap-1.5 xl:flex">
              {QUICK_NAV_IDS.map((pid) => {
                const def = PAGES.find((p) => p.id === pid);
                if (!def) return null;
                const active = stage === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => navigateTo(pid)}
                    className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.12em] transition ${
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
                aria-label="Open all pages"
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-darkRose/70 px-3.5 py-1.5 text-xs uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-burgundy"
              >
                {mobileMenuOpen ? <X size={14} /> : <Menu size={14} />}
                <span>All Pages ({PAGES.length})</span>
              </button>

              {!IS_STATIC_PREVIEW ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-rose/40 bg-burgundy/80 px-3 py-1.5 text-xs uppercase tracking-[0.14em] text-blush/90 transition hover:border-gold hover:text-gold"
                >
                  <Lock size={12} />
                  <span className="hidden sm:inline">Lock</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      drive?.localConnected ? drive.disconnectLocalFolder() : drive?.connectLocalFolder()
                    }
                    disabled={drive?.connecting}
                    aria-label="Open memory photos"
                    title="Open memory photos"
                    className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border p-2 text-xs transition disabled:opacity-50 ${
                      drive?.connected
                        ? "border-gold bg-gold/25 text-gold"
                        : "border-gold/45 bg-burgundy/80 text-gold/85 hover:border-gold hover:bg-gold hover:text-burgundy"
                    }`}
                  >
                    <FolderOpen size={14} />
                  </button>
                  {drive?.hasOAuthConfig && (
                    <button
                      type="button"
                      onClick={() =>
                        drive.driveConnected ? drive.disconnectDrive() : drive.connectDrive()
                      }
                      disabled={drive.connecting}
                      aria-label="Open personal photo collection"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-gold/50 bg-burgundy/80 px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-gold transition hover:bg-gold hover:text-burgundy disabled:opacity-50"
                    >
                      <Lock size={12} />
                      <span className="hidden sm:inline">
                        {drive.driveConnected ? "Memories Ready" : "Open Collection"}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="max-h-[82vh] overflow-y-auto border-t border-gold/25 bg-[#2d0a17]/98 px-4 py-5 shadow-2xl backdrop-blur-xl sm:px-8">
              <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {(["Opening", "Heart & Memories", "Videos & Letters", "Forever"] as const).map(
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
                              className={`rounded-xl border px-3 py-2 text-left text-xs tracking-[0.06em] transition ${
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
          <UniverseReveal key="home" onContinue={() => navigateTo("before-you-begin")} />
        )}

        {stage === "before-you-begin" && (
          <BeforeYouBeginPage
            key="before-you-begin"
            onContinue={() => navigateTo("beginning")}
          />
        )}

        {stage === "beginning" && (
          <TheBeginning key="beginning" onContinue={() => navigateTo("heart-memories")} />
        )}

        {stage === "heart-memories" && (
          <HeartMemories key="heart-memories" onContinue={() => navigateTo("timeline")} />
        )}

        {stage === "timeline" && (
          <JourneyTimeline key="timeline" onContinue={() => navigateTo("interests")} />
        )}

        {stage === "interests" && (
          <InterestGrid key="interests" onContinue={() => navigateTo("thousand-names")} />
        )}

        {stage === "thousand-names" && <ThousandNamesPage key="thousand-names" />}

        {stage === "wishes" && <BirthdayWishesPage key="wishes" />}

        {stage === "photos-2026" && <HappyBirthday2026 key="photos-2026" />}

        {stage === "curated-portraits" && <CuratedPortraitsPage key="curated-portraits" />}

        {stage === "memories-2025" && (
          <EarlierMemoriesPage key="memories-2025" era="2025" />
        )}

        {stage === "memories-early-2026" && (
          <EarlierMemoriesPage key="memories-early-2026" era="early-2026" />
        )}

        {stage === "video-messages" && (
          <BirthdayVideosPage key="video-messages" mode="personal" />
        )}

        {stage === "celebration-videos" && (
          <BirthdayVideosPage key="celebration-videos" mode="celebration" />
        )}

        {stage === "christmas-family" && <ChristmasFamilySection key="christmas-family" />}

        {stage === "letter" && (
          <LoveLetter key="letter" onContinue={() => navigateTo("dreams")} />
        )}

        {stage === "dreams" && <DreamsOfFuturePage key="dreams" />}

        {stage === "personal-note" && (
          <PersonalHeartNotePage
            key="personal-note"
            onContinue={() => navigateTo("heartbeat")}
          />
        )}

        {stage === "heartbeat" && (
          <HeartbeatReveal key="heartbeat" onContinue={() => navigateTo("finale")} />
        )}

        {stage === "finale" && <Finale key="finale" />}
      </AnimatePresence>

      {/* Page-to-Page Previous / Next Footer */}
      {isUnlocked && currentPage && (
        <footer className="border-t border-gold/25 bg-[#290714] px-4 py-8 text-ivory sm:px-8">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="w-full sm:w-auto">
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => navigateTo(prevPage.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/50 bg-darkRose/45 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-blush transition hover:border-gold hover:text-gold sm:w-auto"
                >
                  <ChevronLeft size={15} />
                  <span>{prevPage.label}</span>
                </button>
              ) : (
                <span className="hidden sm:inline-block" />
              )}
            </div>

            <p className="text-center text-[11px] uppercase tracking-[0.24em] text-gold/80">
              Page {pageIdx + 1} of {PAGES.length} · {currentPage.label}
            </p>

            <div className="w-full sm:w-auto">
              {nextPage ? (
                <button
                  type="button"
                  onClick={() => navigateTo(nextPage.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-gold bg-gold/15 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-burgundy sm:w-auto"
                >
                  <span>{nextPage.label}</span>
                  <ChevronRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigateTo("home")}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/60 bg-gold/15 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-burgundy sm:w-auto"
                >
                  <span>Return to Happy Birthday Opening</span>
                </button>
              )}
            </div>
          </div>
        </footer>
      )}
    </main>
  );
}
