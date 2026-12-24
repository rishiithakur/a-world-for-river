export type MediaVariant =
  | "thumb"
  | "medium"
  | "full"
  | "original"
  | "video"
  | "video-web"
  | "video-poster"
  | "audio";

export interface ResolvedMediaFile {
  filePath: string;
  contentType: string;
  size: number;
  downloadFilename?: string;
}

export interface MediaAssetResult {
  buffer: Buffer;
  contentType: string;
}

export interface MediaStorageAdapter {
  /** Resolves an asset cleanly into an in-memory buffer for small derivatives. */
  getMedia(mediaKey: string, variant?: MediaVariant): Promise<MediaAssetResult | null>;
  /** Resolves file metadata for zero-copy streaming and byte-range video playback. */
  resolveMediaFile?(mediaKey: string, variant?: MediaVariant): Promise<ResolvedMediaFile | null>;
}
