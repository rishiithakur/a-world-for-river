export type VideoSection =
  | "Birthday Wishes"
  | "Personal Messages"
  | "What I Love About You"
  | "My Feelings and Promises"
  | "Dreams of Our Future"
  | "Celebration & Special Memories"
  | "Family Wishes & Christmas Love"
  | "Archive 2025 Memories";

export interface RiverVideo {
  id: string;
  videoKey: string;
  title: string;
  section: VideoSection;
  shortLabel: string;
  description: string;
  order: number;
  durationSeconds: number;
  width: number;
  height: number;
  orientation: "landscape" | "portrait";
  webSizeMb: number;
  originalSizeMb: number;
  downloadFilename: string;
}
