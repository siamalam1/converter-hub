import { NextRequest, NextResponse } from "next/server";

import { isSameOriginMutation } from "@/lib/auth/request";
import { readRequestSession, setSessionCookie } from "@/lib/auth/session";
import { verifyAdminTotp } from "@/lib/auth/totp";
import { consumeInMemoryRateLimit } from "@/lib/server/in-memory-rate-limit";

export async function POST(request: NextRequest) {
  const session = readRequestSession(request);
  if (!isSameOriginMutation(request) || !session?.user || !session.isAdmin) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const limited = consumeInMemoryRateLimit(request, { namespace: "admin-mfa", windowMs: 5 * 60_000, clientLimit: 8, globalLimit: 200, clientIdentifier: session.sessionId });
  if (!limited.allowed) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const body = await request.formData();
  const code = String(body.get("code") ?? "").trim();
  if (!verifyAdminTotp(session.user.email, code)) return NextResponse.redirect(new URL("/admin/mfa?error=invalid", request.nextUrl.origin), 303);
  const response = NextResponse.redirect(new URL("/admin", request.nextUrl.origin), 303);
  setSessionCookie(response, { ...session, mfaVerifiedAt: Date.now() });
  return response;
}
