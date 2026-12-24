export type PhotoCategory =
  | "childhood"
  | "teenage"
  | "recent"
  | "special"
  | "birthday-2026"
  | "memories-archive";

export interface RiverPhoto {
  id: string;
  title: string;
  category: PhotoCategory;
  /** Sub-grouping used inside archive / 2026 galleries (e.g. "Special Gifts", "Celebrations"). */
  memoryGroup?: string;
  year?: number | null;
  caption?: string;
  /**
   * Key used to look the file up through the authenticated storage adapter or external CDN —
   * never an exposed raw local filesystem path. See lib/storage and lib/media-url.ts.
   */
  imageKey: string;
  sequence: number;
  width?: number;
  height?: number;
  aspectRatio?: number;
  assetKind?: "photo" | "special_artwork";
  /** Storytelling collection flags — never repeats heart formation across scenes. */
  openingReveal?: boolean;
  heartSequence?: boolean;
  timeline?: boolean;
  gallery?: boolean;
  finalReveal?: boolean;
  /** Legacy compatibility flags synced with heartSequence / finalReveal. */
  useInHeart?: boolean;
  useInFinale?: boolean;
  isBirthdayCake?: boolean;
  excludedFromShowcase?: boolean;
}
