import bcrypt from "bcryptjs";

/**
 * The real password is never stored in source or shipped to the browser.
 * Only its bcrypt hash lives in the environment (ACCESS_PASSWORD_HASH).
 * Generate it with: npm run hash-password -- "the actual password"
 */
export async function verifyPassword(candidate: string): Promise<boolean> {
  const hash = process.env.ACCESS_PASSWORD_HASH;
  if (!hash) {
    throw new Error("ACCESS_PASSWORD_HASH is not set. Run `npm run hash-password` and add it to .env.local.");
  }
  if (!candidate || candidate.length > 256) return false;
  return bcrypt.compare(candidate, hash);
}
