"use client";

import { createContext, useCallback, useContext, useState } from "react";
import type { MediaVariant } from "@/lib/storage/types";
import {
  discoverAuthorizedDriveLibrary,
  fetchAuthorizedDriveBlob,
  resolveDriveFileId,
  type DriveMediaIndex
} from "@/lib/storage/browser-gdrive";

const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "").trim();

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

interface GoogleIdentityAccounts {
  oauth2: {
    initTokenClient: (config: {
      client_id: string;
      scope: string;
      callback: (resp: GoogleTokenResponse) => void;
    }) => { requestAccessToken: () => void };
  };
}

declare global {
  interface Window {
    google?: {
      accounts?: GoogleIdentityAccounts;
    };
  }
}

interface DriveSessionContextValue {
  hasOAuthConfig: boolean;
  connected: boolean;
  connecting: boolean;
  error: string | null;
  folderName: string | null;
  discoveredCount: number;
  connectDrive: () => Promise<void>;
  disconnectDrive: () => void;
  fetchDriveMediaBlob: (key: string, variant: MediaVariant, signal?: AbortSignal) => Promise<Blob | null>;
  hasDriveMedia: (key: string, variant: MediaVariant) => boolean;
}

const DriveSessionContext = createContext<DriveSessionContextValue | null>(null);

function loadGisScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (window.google?.accounts?.oauth2) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load Google Sign-In")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Sign-In"));
    document.head.appendChild(script);
  });
}

export function DriveSessionProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [index, setIndex] = useState<DriveMediaIndex | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connectDrive = useCallback(async () => {
    if (!GOOGLE_CLIENT_ID) return;
    setConnecting(true);
    setError(null);

    try {
      await loadGisScript();
      const oauth2 = window.google?.accounts?.oauth2;
      if (!oauth2) {
        throw new Error("Google Sign-In unavailable");
      }

      const accessToken = await new Promise<string>((resolve, reject) => {
        const client = oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: "https://www.googleapis.com/auth/drive.readonly",
          callback: (resp) => {
            if (resp.error || !resp.access_token) {
              reject(new Error(resp.error ?? "Google sign-in declined"));
              return;
            }
            resolve(resp.access_token);
          }
        });
        client.requestAccessToken();
      });

      const discovered = await discoverAuthorizedDriveLibrary(accessToken);
      setToken(accessToken);
      setIndex(discovered);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to connect Google Drive");
      setToken(null);
      setIndex(null);
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnectDrive = useCallback(() => {
    setToken(null);
    setIndex(null);
    setError(null);
  }, []);

  const hasDriveMedia = useCallback(
    (key: string, variant: MediaVariant) => Boolean(token && resolveDriveFileId(index, key, variant)),
    [token, index]
  );

  const fetchDriveMediaBlob = useCallback(
    async (key: string, variant: MediaVariant, signal?: AbortSignal): Promise<Blob | null> => {
      if (!token) return null;
      const fileId = resolveDriveFileId(index, key, variant);
      if (!fileId) return null;
      return fetchAuthorizedDriveBlob(fileId, token, signal);
    },
    [token, index]
  );

  return (
    <DriveSessionContext.Provider
      value={{
        hasOAuthConfig: Boolean(GOOGLE_CLIENT_ID),
        connected: Boolean(token && index),
        connecting,
        error,
        folderName: index?.folderName ?? null,
        discoveredCount: index?.discoveredFiles ?? 0,
        connectDrive,
        disconnectDrive,
        fetchDriveMediaBlob,
        hasDriveMedia
      }}
    >
      {children}
    </DriveSessionContext.Provider>
  );
}

export function useDriveSession() {
  return useContext(DriveSessionContext);
}
