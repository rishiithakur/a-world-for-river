import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth/session";
import { birthdayConfig } from "@/config/birthday";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(birthdayConfig.session.cookieName)?.value;
  const valid = await verifySessionToken(token);
  return NextResponse.json({ authenticated: valid });
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(birthdayConfig.session.cookieName);
  return res;
}
