"use client";

import { useCallback, useRef, useState } from "react";
import type { MediaVariant } from "@/lib/storage/types";
import {
  IS_STATIC_PREVIEW,
  getDirectDriveImageUrl,
  getDirectDriveVideoStreamUrl
} from "@/lib/media-url";
import { useDriveSession } from "@/components/drive/DriveSessionProvider";

export interface DownloadQueueItem {
  id: string;
  mediaKey?: string;
  variant?: MediaVariant;
  url: string;
  filename: string;
  label: string;
}

export interface SequentialDownloadState {
  active: boolean;
  total: number;
  completed: number;
  failed: number;
  currentFilename: string;
  currentLabel: string;
  finished: boolean;
  cancelled: boolean;
}

const INITIAL_STATE: SequentialDownloadState = {
  active: false,
  total: 0,
  completed: 0,
  failed: 0,
  currentFilename: "",
  currentLabel: "",
  finished: false,
  cancelled: false
};

function triggerBlobDownload(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

/**
 * Sequentially downloads individual photographs or videos one by one
 * (without ZIP archiving) using pacing delays and an AbortController.
 */
export function useSequentialDownload() {
  const [state, setState] = useState<SequentialDownloadState>(INITIAL_STATE);
  const abortRef = useRef<AbortController | null>(null);
  const cancelledRef = useRef(false);
  const drive = useDriveSession();

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    abortRef.current?.abort();
    setState((prev) => ({
      ...prev,
      active: false,
      cancelled: true
    }));
  }, []);

  const dismiss = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  const startQueue = useCallback(
    async (items: DownloadQueueItem[]) => {
      if (items.length === 0) return;

      cancelledRef.current = false;
      setState({
        active: true,
        total: items.length,
        completed: 0,
        failed: 0,
        currentFilename: items[0].filename,
        currentLabel: items[0].label,
        finished: false,
        cancelled: false
      });

      let completed = 0;
      let failed = 0;

      for (let i = 0; i < items.length; i += 1) {
        if (cancelledRef.current) break;

        const item = items[i];
        setState({
          active: true,
          total: items.length,
          completed,
          failed,
          currentFilename: item.filename,
          currentLabel: item.label,
          finished: false,
          cancelled: false
        });

        const controller = new AbortController();
        abortRef.current = controller;

        try {
          if (drive?.connected && item.mediaKey && item.variant) {
            const blob = await drive.fetchDriveMediaBlob(item.mediaKey, item.variant, controller.signal);
            if (!blob || cancelledRef.current) {
              if (!blob) throw new Error("Missing file");
              break;
            }
            triggerBlobDownload(blob, item.filename);
            completed += 1;
          } else if (IS_STATIC_PREVIEW && item.mediaKey) {
            const isVideo = item.variant === "video" || item.variant === "video-web";
            if (isVideo) {
              const videoUrl = getDirectDriveVideoStreamUrl(item.mediaKey) || item.url;
              if (!videoUrl) throw new Error("Missing video link");
              const anchor = document.createElement("a");
              anchor.href = videoUrl;
              anchor.download = item.filename;
              anchor.rel = "noopener noreferrer";
              anchor.style.display = "none";
              document.body.appendChild(anchor);
              anchor.click();
              document.body.removeChild(anchor);
              completed += 1;
            } else {
              const photoUrl = getDirectDriveImageUrl(item.mediaKey, "original") || item.url;
              if (!photoUrl) throw new Error("Missing photo link");
              const res = await fetch(photoUrl, { signal: controller.signal, referrerPolicy: "no-referrer" });
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              const blob = await res.blob();
              if (cancelledRef.current) break;
              triggerBlobDownload(blob, item.filename);
              completed += 1;
            }
          } else {
            const res = await fetch(item.url, {
              credentials: "include",
              signal: controller.signal
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const blob = await res.blob();
            if (cancelledRef.current) break;
            triggerBlobDownload(blob, item.filename);
            completed += 1;
          }
        } catch {
          if (cancelledRef.current) break;
          failed += 1;
        }

        // Pace individual downloads cleanly
        if (i < items.length - 1 && !cancelledRef.current) {
          await new Promise((resolve) => setTimeout(resolve, 950));
        }
      }

      abortRef.current = null;
      setState((prev) => ({
        ...prev,
        active: false,
        completed,
        failed,
        finished: !cancelledRef.current,
        cancelled: cancelledRef.current
      }));
    },
    [drive]
  );

  return { state, startQueue, cancel, dismiss };
}
