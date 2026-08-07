import { NextRequest, NextResponse } from "next/server";

import { clearOidcCookie, readOidcCookie } from "@/lib/auth/flow-cookie";
import { exchangeGoogleCode, verifyGoogleIdToken } from "@/lib/auth/google";
import { createUserSession, setSessionCookie } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const flow = readOidcCookie(request);
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  if (!flow || !code || state !== flow.state) {
    return NextResponse.redirect(new URL("/sign-in?error=invalid-flow", request.nextUrl.origin));
  }

  try {
    const redirectUri = new URL("/api/auth/google/callback", request.nextUrl.origin).toString();
    const idToken = await exchangeGoogleCode({ code, redirectUri, verifier: flow.verifier });
    const user = await verifyGoogleIdToken(idToken, flow.nonce);
    const response = NextResponse.redirect(new URL(flow.returnTo, request.nextUrl.origin));
    setSessionCookie(response, createUserSession(user));
    clearOidcCookie(response);
    return response;
  } catch {
    const response = NextResponse.redirect(new URL("/sign-in?error=google", request.nextUrl.origin));
    clearOidcCookie(response);
    return response;
  }
}
