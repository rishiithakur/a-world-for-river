import type { RiverVideo, VideoSection } from "@/types/video";
import { generatedRiverVideos } from "./generated-videos";

export const riverVideos: RiverVideo[] = generatedRiverVideos;

export function getAllVideos(): RiverVideo[] {
  return [...riverVideos].sort((a, b) => a.order - b.order);
}

export function getBirthdayCollectionVideos(): RiverVideo[] {
  return riverVideos
    .filter((v) => v.section !== "Archive 2025 Memories")
    .sort((a, b) => a.order - b.order);
}

export function getArchiveVideos(): RiverVideo[] {
  return riverVideos
    .filter((v) => v.section === "Archive 2025 Memories")
    .sort((a, b) => a.order - b.order);
}

export function getVideoSections(list: RiverVideo[]): VideoSection[] {
  const order: VideoSection[] = [
    "Personal Messages",
    "Birthday Wishes",
    "What I Love About You",
    "My Feelings and Promises",
    "Dreams of Our Future",
    "Celebration & Special Memories",
    "Family Wishes & Christmas Love",
    "Archive 2025 Memories"
  ];
  const present = new Set(list.map((v) => v.section));
  return order.filter((sec) => present.has(sec));
}
