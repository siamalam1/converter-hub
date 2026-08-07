import "server-only";

import type { NextRequest } from "next/server";

export function isSameOriginMutation(request: NextRequest): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;

  const origin = request.headers.get("origin");
  if (origin) {
    try { return new URL(origin).origin === request.nextUrl.origin; } catch { return false; }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try { return new URL(referer).origin === request.nextUrl.origin; } catch { return false; }
  }

  return process.env.NODE_ENV !== "production";
}

export function safeReturnPath(value: string | null): string {
  return value && /^\/(?!\/)[^\r\n]*$/.test(value) ? value : "/";
}
