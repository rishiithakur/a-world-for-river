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
    .filter((p) => p.openingReveal)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getHeartSequencePhotos() {
  return riverPhotos
    .filter((p) => p.heartSequence ?? p.useInHeart)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getTimelinePhotos() {
  return riverPhotos
    .filter((p) => p.timeline)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getGalleryPhotos() {
  return riverPhotos
    .filter((p) => p.gallery)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getFinalRevealPhotos() {
  return riverPhotos
    .filter((p) => p.finalReveal ?? p.useInFinale)
    .sort((a, b) => a.sequence - b.sequence);
}

export function getBirthdayCakePhoto() {
  return riverPhotos.find((p) => p.isBirthdayCake) ?? null;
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
