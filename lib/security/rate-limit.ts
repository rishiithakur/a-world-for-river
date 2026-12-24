import { birthdayConfig } from "@/config/birthday";

/**
 * In-memory rate limiter. Fine for a single-instance deploy (e.g. one
 * Vercel/Node process guarding a private family site). If you deploy across
 * multiple instances, replace this with a shared store (Redis/Upstash) —
 * the interface below is intentionally small so that's a drop-in swap.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + birthdayConfig.rateLimit.windowSeconds * 1000 });
    return false;
  }

  bucket.count += 1;
  return bucket.count > birthdayConfig.rateLimit.maxAttempts;
}

export function resetRateLimit(key: string): void {
  buckets.delete(key);
}
