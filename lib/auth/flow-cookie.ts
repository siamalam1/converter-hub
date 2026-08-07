import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

export const OIDC_COOKIE_NAME = "am_converter_tools_oidc";
export type OidcFlow = { state: string; nonce: string; verifier: string; returnTo: string; expiresAt: number };

function secret() { return process.env.AUTH_SESSION_SECRET?.trim() || "am-converter-tools-development-session-secret-change-me"; }
function signature(value: string) { return createHmac("sha256", secret()).update(value).digest("base64url"); }
export function setOidcCookie(response: NextResponse, flow: OidcFlow) {
  const payload = Buffer.from(JSON.stringify(flow)).toString("base64url");
  response.cookies.set(OIDC_COOKIE_NAME, `${payload}.${signature(payload)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/google", maxAge: 600 });
}
export function readOidcCookie(request: NextRequest): OidcFlow | null {
  const token = request.cookies.get(OIDC_COOKIE_NAME)?.value;
  const [payload, sig, extra] = token?.split(".") ?? [];
  if (!payload || !sig || extra) return null;
  const expected = Buffer.from(signature(payload)); const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try { const flow = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as OidcFlow; return flow.expiresAt > Date.now() ? flow : null; } catch { return null; }
}
export function clearOidcCookie(response: NextResponse) { response.cookies.set(OIDC_COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/google", maxAge: 0 }); }
