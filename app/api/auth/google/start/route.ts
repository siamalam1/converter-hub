import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { setOidcCookie } from "@/lib/auth/flow-cookie";
import { createOidcRandom, getGoogleConfig } from "@/lib/auth/google";
import { safeReturnPath } from "@/lib/auth/request";

export const runtime = "nodejs";

export function GET(request: NextRequest) {
  try {
    const { clientId } = getGoogleConfig();
    const state = createOidcRandom();
    const nonce = createOidcRandom();
    const verifier = createOidcRandom();
    const redirectUri = new URL("/api/auth/google/callback", request.nextUrl.origin).toString();
    const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizationUrl.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      nonce,
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
      code_challenge_method: "S256",
      prompt: "select_account",
    }).toString();
    const response = NextResponse.redirect(authorizationUrl);
    setOidcCookie(response, { state, nonce, verifier, returnTo: safeReturnPath(request.nextUrl.searchParams.get("returnTo")), expiresAt: Date.now() + 10 * 60_000 });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/sign-in?error=not-configured", request.nextUrl.origin));
  }
}
