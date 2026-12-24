"use client";

import { CheckCircle2, Download, X } from "lucide-react";
import type { SequentialDownloadState } from "@/hooks/useSequentialDownload";

interface DownloadQueueBarProps {
  state: SequentialDownloadState;
  onCancel: () => void;
  onDismiss: () => void;
}

/**
 * Floating progress status bar for sequential photo/video downloads.
 */
export function DownloadQueueBar({ state, onCancel, onDismiss }: DownloadQueueBarProps) {
  if (!state.active && !state.finished && !state.cancelled) return null;

  const doneCount = state.completed + state.failed;
  const pct = state.total > 0 ? Math.min(100, Math.round((doneCount / state.total) * 100)) : 0;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-lg rounded-2xl border-2 border-gold/65 bg-burgundy/95 p-4 text-ivory shadow-2xl shadow-black/80 backdrop-blur-md sm:left-auto sm:right-6 sm:w-full"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {state.finished ? (
            <CheckCircle2 size={18} className="shrink-0 text-emerald-300" />
          ) : (
            <Download size={18} className="shrink-0 animate-bounce text-gold" />
          )}
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
              {state.active
                ? `Downloading ${Math.min(doneCount + 1, state.total)} of ${state.total}`
                : state.cancelled
                  ? `Download stopped (${state.completed} saved)`
                  : `Finished downloading ${state.completed} file${state.completed === 1 ? "" : "s"}`}
            </p>
            <p className="mt-0.5 truncate text-xs text-blush/90">
              {state.active
                ? `${state.currentLabel} (${state.currentFilename})`
                : state.failed > 0
                  ? `${state.failed} file(s) could not be saved.`
                  : "Saved individually without zipping."}
            </p>
          </div>
        </div>

        {state.active ? (
          <button
            type="button"
            onClick={onCancel}
            className="shrink-0 rounded-full border border-rose/50 bg-velvet/70 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-ivory transition hover:bg-velvet"
          >
            Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close download status"
            className="shrink-0 rounded-full p-1 text-gold/80 hover:bg-darkRose/70 hover:text-gold"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-darkRose/70">
        <div
          className="h-full rounded-full bg-gradient-to-r from-velvet via-gold to-rose transition-all duration-300"
          style={{ width: `${state.finished ? 100 : pct}%` }}
        />
      </div>
    </div>
  );
}
