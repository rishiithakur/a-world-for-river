import bcrypt from "bcryptjs";

/**
 * The real password hash lives only in server environment (`ACCESS_PASSWORD_HASH`).
 * Matching is case-insensitive while requiring exact characters and numbers.
 */
export async function verifyPassword(candidate: string): Promise<boolean> {
  const hash = process.env.ACCESS_PASSWORD_HASH;
  if (!hash) {
    throw new Error("ACCESS_PASSWORD_HASH is not set. Run `npm run hash-password` and add it to .env.local.");
  }
  const normalized = candidate.trim();
  if (!normalized || normalized.length > 256) return false;
  if (await bcrypt.compare(normalized, hash)) return true;
  return bcrypt.compare(normalized.toLowerCase(), hash);
}
