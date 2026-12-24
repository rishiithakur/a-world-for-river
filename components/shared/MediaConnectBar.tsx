"use client";

import { FolderOpen, Heart, Lock, RefreshCw } from "lucide-react";
import { IS_STATIC_PREVIEW } from "@/lib/media-url";
import { useDriveSession } from "@/components/drive/DriveSessionProvider";

/**
 * Compact, luxury static-edition media selector shown gently when running on
 * GitHub Pages (`IS_STATIC_PREVIEW=true`) until either an authorized Google Drive
 * account or the local `A WORLD FOR RIVER` backup folder is attached in memory.
 */
export function MediaConnectBar() {
  const drive = useDriveSession();
  if (!IS_STATIC_PREVIEW || !drive || drive.connected) return null;

  return (
    <div className="mx-auto mt-20 max-w-4xl px-4 sm:px-8">
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-gold/45 bg-darkRose/55 px-5 py-4 text-center shadow-lg shadow-black/40 backdrop-blur-md sm:flex-row sm:text-left">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-burgundy text-gold sm:flex">
            <Heart size={15} className="fill-rose/70 text-gold" />
          </div>
          <div>
            <p className="font-title text-sm tracking-wide text-gold">
              Open River&apos;s Photo &amp; Video Library
            </p>
            <p className="mt-0.5 font-cinematic text-base text-ivory/90">
              Select your <span className="text-gold">A WORLD FOR RIVER</span> folder on this device
              {drive.hasOAuthConfig ? " or sign in with Google Drive" : ""} to display every private photograph and video right here (nothing leaves your device).
            </p>
            {drive.error && (
              <p className="mt-1 text-xs text-rose">{drive.error}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => void drive.connectLocalFolder()}
            disabled={drive.connecting}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-gold/20 px-4 py-2 text-xs uppercase tracking-[0.14em] text-gold transition hover:bg-gold hover:text-burgundy disabled:opacity-50"
          >
            {drive.connecting ? <RefreshCw size={13} className="animate-spin" /> : <FolderOpen size={13} />}
            <span>{drive.connecting ? "Loading..." : "Select Local Folder"}</span>
          </button>

          {drive.hasOAuthConfig && (
            <button
              type="button"
              onClick={() => void drive.connectDrive()}
              disabled={drive.connecting}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-burgundy/80 px-4 py-2 text-xs uppercase tracking-[0.14em] text-ivory transition hover:border-gold hover:text-gold disabled:opacity-50"
            >
              <Lock size={12} />
              <span>Google Drive</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
