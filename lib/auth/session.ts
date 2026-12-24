import { SignJWT, jwtVerify } from "jose";
import { birthdayConfig } from "@/config/birthday";

/**
 * Session tokens are signed JWTs stored in an HTTP-only cookie. The secret
 * MUST come from the environment — there is no fallback in production, so
 * misconfiguration fails loudly instead of silently using a weak default.
 */
function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET is missing or too short. Set a random 32+ character value in your environment."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ scope: "river-birthday" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${birthdayConfig.session.maxAgeSeconds}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    await jwtVerify(token, getSecret());
    return true;
  } catch {
    return false;
  }
}
