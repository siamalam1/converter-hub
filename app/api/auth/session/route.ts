import { NextRequest, NextResponse } from "next/server";

import { createAnonymousSession, readRequestSession, setSessionCookie } from "@/lib/auth/session";

export const runtime = "nodejs";

export function GET(request: NextRequest) {
  const existing = readRequestSession(request);
  const session = existing ?? createAnonymousSession();
  const response = NextResponse.json({
    authenticated: Boolean(session.user),
    user: session.user ? { name: session.user.name, email: session.user.email, picture: session.user.picture, isAdmin: session.isAdmin } : null,
  }, { headers: { "Cache-Control": "no-store" } });
  if (!existing) setSessionCookie(response, session);
  return response;
}
