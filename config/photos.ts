import type { RiverPhoto } from "@/types/photo";
import { generatedRiverPhotos } from "./generated-photos";

/**
 * CENTRAL PHOTO MANIFEST
 * ----------------------
 * Backed by config/generated-photos.ts with explicit storytelling collection
 * flags (`openingReveal`, `heartSequence`, `timeline`, `gallery`, `finalReveal`)
 * plus dedicated collections for `birthday-2026` and `memories-archive`.
 */
export const riverPhotos: RiverPhoto[] = generatedRiverPhotos;

export function getAllCuratedPhotos() {
  return [...riverPhotos].sort((a, b) => a.sequence - b.sequence);
}

export function getAllPhotoKeys(): Set<string> {
  return new Set(riverPhotos.map((p) => p.imageKey));
}

export function getOpeningRevealPhotos() {
  return riverPhotos
    .filter((p) => p.openingReveal || (p.assetKind === "photo" && p.id.startsWith("river-")))
    .sort((a, b) => a.sequence - b.sequence)
    .slice(0, 6);
}

export function getHeartSequencePhotos() {
  return riverPhotos
    .filter((p) => (p.heartSequence || p.useInHeart) && p.assetKind === "photo" && !p.excludedFromShowcase)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getTimelinePhotos() {
  return riverPhotos
    .filter((p) => p.timeline || (p.assetKind === "photo" && p.id.startsWith("river-")))
    .sort((a, b) => a.sequence - b.sequence);
}

export function getGalleryPhotos() {
  return riverPhotos
    .filter((p) => p.gallery)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getFinalRevealPhotos() {
  return riverPhotos
    .filter((p) => (p.finalReveal || p.useInFinale) && p.assetKind === "photo" && !p.excludedFromShowcase)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getBirthdayCakePhoto() {
  return (
    riverPhotos.find((p) => p.isBirthdayCake) ??
    riverPhotos.find((p) => p.id === "bday2026-001") ??
    riverPhotos.find((p) => p.category === "birthday-2026") ??
    null
  );
}

export function getPhotosByCategory(category: RiverPhoto["category"]) {
  return riverPhotos
    .filter((p) => p.category === category)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getBirthday2026Photos() {
  return getPhotosByCategory("birthday-2026");
}

export function getEarlierMemoryPhotos() {
  return getPhotosByCategory("memories-archive");
}

export function getFinalPortraitPhotos() {
  return riverPhotos
    .filter((p) => p.assetKind === "photo" && p.id.startsWith("river-"))
    .sort((a, b) => a.sequence - b.sequence);
}

/** Backwards-compatible aliases */
export const getHeartPhotos = getHeartSequencePhotos;
export const getFinalePhotos = getFinalRevealPhotos;
