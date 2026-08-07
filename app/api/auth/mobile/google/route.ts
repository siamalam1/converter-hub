import { NextRequest, NextResponse } from "next/server";

import { verifyGoogleIdToken } from "@/lib/auth/google";
import { createSessionToken, createUserSession, SESSION_MAX_AGE_SECONDS } from "@/lib/auth/session";
import { consumeInMemoryRateLimit } from "@/lib/server/in-memory-rate-limit";

export async function POST(request: NextRequest) {
  const limit = consumeInMemoryRateLimit(request, { namespace: "mobile-google-auth", windowMs: 60_000, clientLimit: 10, globalLimit: 500 });
  if (!limit.allowed) return NextResponse.json({ error: "Too many sign-in attempts." }, { status: 429 });
  try {
    const body = await request.json() as { idToken?: unknown };
    if (typeof body.idToken !== "string" || body.idToken.length > 5000) throw new Error();
    const audiences = new Set((process.env.GOOGLE_OIDC_MOBILE_CLIENT_IDS ?? "").split(",").map((value) => value.trim()).filter(Boolean));
    if (audiences.size === 0) throw new Error();
    const user = await verifyGoogleIdToken(body.idToken, undefined, audiences);
    const session = createUserSession(user);
    return NextResponse.json({ accessToken: createSessionToken(session), expiresIn: SESSION_MAX_AGE_SECONDS, user: { name: user.name, email: user.email, picture: user.picture } }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Google sign-in could not be verified." }, { status: 401 });
  }
}
