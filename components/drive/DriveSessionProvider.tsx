"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { MediaVariant } from "@/lib/storage/types";
import {
  discoverAuthorizedDriveLibrary,
  fetchAuthorizedDriveBlob,
  resolveDriveFileId,
  type DriveMediaIndex
} from "@/lib/storage/browser-gdrive";
import {
  indexLocalFileEntries,
  readDirectoryPickerEntries,
  resolveLocalMediaFile,
  type LocalMediaIndex
} from "@/lib/storage/browser-local";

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
    showDirectoryPicker?: () => Promise<unknown>;
  }
}

export interface DriveSessionContextValue {
  hasOAuthConfig: boolean;
  /** True when either Google Drive OAuth or a local backup folder is connected */
  connected: boolean;
  driveConnected: boolean;
  localConnected: boolean;
  connecting: boolean;
  error: string | null;
  folderName: string | null;
  discoveredCount: number;
  connectDrive: () => Promise<void>;
  disconnectDrive: () => void;
  connectLocalFolder: () => Promise<void>;
  connectLocalFiles: (files: FileList | null) => Promise<void>;
  disconnectLocalFolder: () => void;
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
  const [driveIndex, setDriveIndex] = useState<DriveMediaIndex | null>(null);
  const [localIndex, setLocalIndex] = useState<LocalMediaIndex | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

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
      setDriveIndex(discovered);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to connect Google Drive");
      setToken(null);
      setDriveIndex(null);
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnectDrive = useCallback(() => {
    setToken(null);
    setDriveIndex(null);
    setError(null);
  }, []);

  const connectLocalFiles = useCallback(async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setConnecting(true);
    setError(null);
    try {
      const entries: Array<{ relPath: string; file: File }> = [];
      let topName = "Local Media Backup";
      for (let i = 0; i < fileList.length; i += 1) {
        const f = fileList[i];
        const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
        if (i === 0 && rel.includes("/")) {
          topName = rel.split("/")[0];
        }
        if (/\.(webp|jpg|jpeg|png|mp4|mov|webm|json)$/i.test(f.name)) {
          entries.push({ relPath: rel, file: f });
        }
      }
      const indexed = await indexLocalFileEntries(entries, topName);
      if (indexed.variantFiles.size === 0 && indexed.filenameFiles.size === 0) {
        throw new Error(
          "No birthday photos or videos were found in that folder. Please select 'A WORLD FOR RIVER' or 'private-media'."
        );
      }
      setLocalIndex(indexed);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read selected folder.");
    } finally {
      setConnecting(false);
    }
  }, []);

  const connectLocalFolder = useCallback(async () => {
    setError(null);
    if (typeof window !== "undefined" && typeof window.showDirectoryPicker === "function") {
      setConnecting(true);
      try {
        const handle = await window.showDirectoryPicker();
        const { entries, folderName } = await readDirectoryPickerEntries(handle);
        const indexed = await indexLocalFileEntries(entries, folderName);
        if (indexed.variantFiles.size === 0 && indexed.filenameFiles.size === 0) {
          throw new Error(
            "No birthday photos or videos were found in that folder. Please select 'A WORLD FOR RIVER' or 'private-media'."
          );
        }
        setLocalIndex(indexed);
        setConnecting(false);
        return;
      } catch (e) {
        setConnecting(false);
        if (e instanceof Error && e.name === "AbortError") return;
        // Fall through cleanly to hidden webkitdirectory input on browsers blocking FS Access API
      }
    }
    folderInputRef.current?.click();
  }, []);

  const disconnectLocalFolder = useCallback(() => {
    setLocalIndex(null);
    setError(null);
  }, []);

  const driveConnected = Boolean(token && driveIndex);
  const localConnected = Boolean(localIndex);
  const connected = driveConnected || localConnected;

  const hasDriveMedia = useCallback(
    (key: string, variant: MediaVariant) =>
      Boolean(
        (token && resolveDriveFileId(driveIndex, key, variant)) ||
          resolveLocalMediaFile(localIndex, key, variant)
      ),
    [token, driveIndex, localIndex]
  );

  /**
   * Unified resolver: tries Google Drive first when signed in, and seamlessly
   * falls back to any attached local backup folder (`A WORLD FOR RIVER` / `private-media`)
   * whenever a file is still uploading to Drive or Drive is offline.
   */
  const fetchDriveMediaBlob = useCallback(
    async (key: string, variant: MediaVariant, signal?: AbortSignal): Promise<Blob | null> => {
      if (token && driveIndex) {
        const fileId = resolveDriveFileId(driveIndex, key, variant);
        if (fileId) {
          try {
            return await fetchAuthorizedDriveBlob(fileId, token, signal);
          } catch {
            // Fall through to local backup if Drive transfer fails or file is incomplete
          }
        }
      }

      const localFile = resolveLocalMediaFile(localIndex, key, variant);
      if (localFile) {
        return localFile;
      }

      return null;
    },
    [token, driveIndex, localIndex]
  );

  const folderName =
    driveConnected && localConnected
      ? `${driveIndex?.folderName} + ${localIndex?.folderName}`
      : driveIndex?.folderName ?? localIndex?.folderName ?? null;

  const discoveredCount =
    (driveIndex?.discoveredFiles ?? 0) + (localIndex?.discoveredFiles ?? 0);

  return (
    <DriveSessionContext.Provider
      value={{
        hasOAuthConfig: Boolean(GOOGLE_CLIENT_ID),
        connected,
        driveConnected,
        localConnected,
        connecting,
        error,
        folderName,
        discoveredCount,
        connectDrive,
        disconnectDrive,
        connectLocalFolder,
        connectLocalFiles,
        disconnectLocalFolder,
        fetchDriveMediaBlob,
        hasDriveMedia
      }}
    >
      {/* Hidden universal directory fallback input for Safari / Firefox / mobile */}
      <input
        ref={folderInputRef}
        type="file"
        // @ts-expect-error webkitdirectory is supported cleanly across Chromium/WebKit/Gecko
        webkitdirectory=""
        directory=""
        multiple
        className="hidden"
        onChange={(e) => {
          void connectLocalFiles(e.target.files);
          e.currentTarget.value = "";
        }}
      />
      {children}
    </DriveSessionContext.Provider>
  );
}

export function useDriveSession() {
  return useContext(DriveSessionContext);
}
