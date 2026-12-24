import { NextRequest, NextResponse } from "next/server";
import { birthdayConfig } from "@/config/birthday";

/**
 * Enforces the "secret URL" requirement: the app only responds on the slug
 * configured via ACCESS_SLUG (falls back to the local-dev default below).
 * Anything else gets a generic 404 — it should not be obvious that a
 * birthday site exists at all. Session verification for the actual photo
 * content happens separately in app/api/media (middleware can't safely
 * verify a signed JWT on the Edge runtime without extra config, so this
 * layer only guards the slug; the real gate is the password form + cookie).
 */
export function middleware(req: NextRequest) {
  const slug = process.env.ACCESS_SLUG ?? birthdayConfig.localDevSlug;
  const { pathname } = req.nextUrl;

  const isApi = pathname.startsWith("/api/");
  const isAssets = pathname.startsWith("/_next") || pathname.startsWith("/fonts") || pathname.startsWith("/audio") || pathname.startsWith("/decorative");
  if (isApi || isAssets) return NextResponse.next();

  const expected = `/${slug}`;
  if (pathname === expected || pathname === `${expected}/`) {
    return NextResponse.next();
  }

  return new NextResponse("Not found", { status: 404 });
}

export const config = {
  matcher: ["/((?!favicon.ico|robots.txt).*)"]
};
