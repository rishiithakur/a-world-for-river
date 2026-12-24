import type { MediaStorageAdapter } from "./types";
import { LocalMediaStorageAdapter } from "./local-adapter";
import { PrivateRemoteMediaStorageAdapter } from "./private-remote-adapter";
import { GoogleDriveMediaStorageAdapter } from "./gdrive-adapter";
import { HybridMediaStorageAdapter } from "./hybrid-adapter";

let adapter: MediaStorageAdapter | null = null;

export function getMediaStorage(): MediaStorageAdapter {
  if (!adapter) {
    switch (process.env.STORAGE_PROVIDER ?? "local") {
      case "hybrid":
        adapter = new HybridMediaStorageAdapter();
        break;
      case "gdrive":
        adapter = new GoogleDriveMediaStorageAdapter();
        break;
      case "remote":
        adapter = new PrivateRemoteMediaStorageAdapter();
        break;
      case "local":
      default:
        adapter = new LocalMediaStorageAdapter();
        break;
    }
  }
  return adapter;
}
