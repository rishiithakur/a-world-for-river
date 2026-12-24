import type { MediaStorageAdapter } from "./types";
import { LocalMediaStorageAdapter } from "./local-adapter";
import { PrivateRemoteMediaStorageAdapter } from "./private-remote-adapter";

let adapter: MediaStorageAdapter | null = null;

export function getMediaStorage(): MediaStorageAdapter {
  if (!adapter) {
    switch (process.env.STORAGE_PROVIDER ?? "local") {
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
