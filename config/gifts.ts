/**
 * Extensible registry for additional Birthday Gift / Realistic Frame chapters.
 * When extra gift pages or realistic frames are added later, register them here
 * and wire their stage IDs into components/shared/Experience.tsx.
 */
export interface ExtraGiftPageConfig {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  photoIds: string[];
}

export const extraGiftPages: ExtraGiftPageConfig[] = [];
