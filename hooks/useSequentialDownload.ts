"use client";

import { useCallback, useRef, useState } from "react";
import type { MediaVariant } from "@/lib/storage/types";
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

/**
 * Sequentially downloads individual photographs or videos one by one
 * (without ZIP archiving) using pacing delays and an AbortController so
 * browsers allow multi-file downloads cleanly and visitors can cancel anytime.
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

  const startQueue = useCallback(async (items: DownloadQueueItem[]) => {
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
        let blob: Blob | null = null;
        if (drive?.connected && item.mediaKey && item.variant) {
          blob = await drive.fetchDriveMediaBlob(item.mediaKey, item.variant, controller.signal);
        } else {
          const res = await fetch(item.url, {
            credentials: "include",
            signal: controller.signal
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          blob = await res.blob();
        }
        if (!blob || cancelledRef.current) {
          if (!blob) throw new Error("Missing file");
          break;
        }

        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = item.filename;
        anchor.style.display = "none";
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
        completed += 1;
      } catch {
        if (cancelledRef.current) break;
        failed += 1;
      }

      // Pace individual downloads so browsers do not throttle consecutive triggers
      if (i < items.length - 1 && !cancelledRef.current) {
        await new Promise((resolve) => setTimeout(resolve, 900));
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
  }, [drive]);

  return { state, startQueue, cancel, dismiss };
}
