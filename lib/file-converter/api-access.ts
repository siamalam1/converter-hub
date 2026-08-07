import "server-only";

import { NextRequest, NextResponse } from "next/server";

import { readRequestSession, readSessionToken } from "@/lib/auth/session";

const DEFAULT_UPLOAD_BYTES = 50 * 1024 * 1024;

export type FileConverterAccess = {
  kind: "website" | "mobile";
  principalId: string;
  requestsPerMinute: number;
  maxUploadBytes: number;
};

export type FileConverterAuthorization =
  | { allowed: true; access: FileConverterAccess; headers: Record<string, string> }
  | { allowed: false; status: number; error: string; headers: Record<string, string> };

function maxUploadBytes(): number {
  const configured = Number(process.env.FILE_CONVERTER_MAX_UPLOAD_BYTES);
  return Number.isSafeInteger(configured) && configured >= 1024 && configured <= 500 * 1024 * 1024
    ? configured
    : DEFAULT_UPLOAD_BYTES;
}

function sameOrigin(request: NextRequest): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return false;
  for (const header of ["origin", "referer"] as const) {
    const value = request.headers.get(header);
    if (!value) continue;
    try {
      const origin = new URL(value).origin;
      const publicOrigin = process.env.NEXT_PUBLIC_APP_URL ? new URL(process.env.NEXT_PUBLIC_APP_URL).origin : null;
      return origin === request.nextUrl.origin || origin === publicOrigin;
    } catch { return false; }
  }
  return process.env.NODE_ENV !== "production" || fetchSite === "same-origin" || fetchSite === "none";
}

function bearerSession(request: NextRequest) {
  const match = request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{40,4096})$/);
  return readSessionToken(match?.[1]);
}

export function authorizeFileConverterRequest(request: NextRequest): FileConverterAuthorization {
  const mobileSession = bearerSession(request);
  if (mobileSession?.user) {
    return { allowed: true, access: { kind: "mobile", principalId: mobileSession.sessionId, requestsPerMinute: 30, maxUploadBytes: maxUploadBytes() }, headers: {} };
  }

  const browserSession = readRequestSession(request);
  if (browserSession && sameOrigin(request)) {
    return { allowed: true, access: { kind: "website", principalId: browserSession.sessionId, requestsPerMinute: browserSession.user ? 60 : 30, maxUploadBytes: maxUploadBytes() }, headers: {} };
  }

  return { allowed: false, status: 401, error: "Initialize a secure AM Converter Tools session before using the converter.", headers: { "WWW-Authenticate": "Session" } };
}

export function createFileConverterPreflightResponse(): NextResponse {
  return NextResponse.json({ error: "Cross-origin developer API access is disabled." }, { status: 403 });
}
