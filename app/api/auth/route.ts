import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyPassword } from "@/lib/auth/password";
import { createSessionToken } from "@/lib/auth/session";
import { isRateLimited } from "@/lib/security/rate-limit";
import { birthdayConfig } from "@/config/birthday";

const bodySchema = z.object({
  password: z.string().min(1).max(256)
});

const GENERIC_ERROR = { error: "Invalid password or too many attempts. Please try again later." };

export async function POST(req: NextRequest) {
  // Rate limit by IP (best-effort — trust X-Forwarded-For behind a proxy/CDN
  // that sets it; falls back to a shared bucket otherwise).
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(`auth:${ip}`)) {
    return NextResponse.json(GENERIC_ERROR, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(GENERIC_ERROR, { status: 400 });
  }

  const ok = await verifyPassword(parsed.data.password).catch(() => false);
  if (!ok) {
    return NextResponse.json(GENERIC_ERROR, { status: 401 });
  }

  const token = await createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(birthdayConfig.session.cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: birthdayConfig.session.maxAgeSeconds
  });
  return res;
}
