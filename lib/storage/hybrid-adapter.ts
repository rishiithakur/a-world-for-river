import { GoogleDriveMediaStorageAdapter } from "./gdrive-adapter";
import { LocalMediaStorageAdapter } from "./local-adapter";
import type {
  MediaAssetResult,
  MediaStorageAdapter,
  MediaVariant,
  ResolvedMediaFile
} from "./types";

/**
 * Hybrid Google Drive + Local Backup fallback storage adapter.
 * Queries Google Drive first when configured, and transparently falls back to
 * the local `private-media` / `A WORLD FOR RIVER` backup whenever a file is
 * not yet uploaded to Drive or Drive credentials are offline.
 */
export class HybridMediaStorageAdapter implements MediaStorageAdapter {
  private readonly gdrive = new GoogleDriveMediaStorageAdapter();
  private readonly local = new LocalMediaStorageAdapter();

  async streamDriveFirst(
    mediaKey: string,
    variant: MediaVariant,
    rangeHeader: string | null
  ): Promise<Response | null> {
    try {
      return await this.gdrive.streamDriveFile(mediaKey, variant, rangeHeader);
    } catch {
      return null;
    }
  }

  async resolveMediaFile(
    mediaKey: string,
    variant: MediaVariant = "medium"
  ): Promise<ResolvedMediaFile | null> {
    return this.local.resolveMediaFile(mediaKey, variant);
  }

  async getMedia(
    mediaKey: string,
    variant: MediaVariant = "medium"
  ): Promise<MediaAssetResult | null> {
    try {
      const fromDrive = await this.gdrive.getMedia(mediaKey, variant);
      if (fromDrive) return fromDrive;
    } catch {
      // Fall through cleanly to local backup
    }
    return this.local.getMedia(mediaKey, variant);
  }
}
