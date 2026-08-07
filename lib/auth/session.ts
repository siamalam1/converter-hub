import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import type { NextRequest, NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "am_converter_tools_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export type SessionUser = {
  sub: string;
  email: string;
  name: string;
  picture?: string;
};

export type AppSession = {
  version: 1;
  sessionId: string;
  issuedAt: number;
  expiresAt: number;
  user: SessionUser | null;
  isAdmin: boolean;
  mfaVerifiedAt: number | null;
};

function getSessionSecret(): string {
  const configured = process.env.AUTH_SESSION_SECRET?.trim();

  if (configured && configured.length >= 32) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SESSION_SECRET must contain at least 32 characters in production.");
  }

  return "am-converter-tools-development-session-secret-change-me";
}

function encode(value: string | Buffer): string {
  return Buffer.from(value).toString("base64url");
}

function sign(payload: string, secret = getSessionSecret()): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function createSessionToken(session: AppSession): string {
  const payload = encode(JSON.stringify(session));
  return `${payload}.${sign(payload)}`;
}

export function readSessionToken(token: string | undefined | null): AppSession | null {
  if (!token || token.length > 4096) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra || !safeEqual(sign(payload), signature)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AppSession;
    if (
      session.version !== 1 ||
      typeof session.sessionId !== "string" ||
      !/^[A-Za-z0-9_-]{32,64}$/.test(session.sessionId) ||
      !Number.isSafeInteger(session.issuedAt) ||
      !Number.isSafeInteger(session.expiresAt) ||
      session.expiresAt <= Date.now()
    ) return null;
    return session;
  } catch {
    return null;
  }
}

export function readRequestSession(request: NextRequest): AppSession | null {
  return readSessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
}

export function createAnonymousSession(): AppSession {
  const now = Date.now();
  return {
    version: 1,
    sessionId: randomBytes(24).toString("base64url"),
    issuedAt: now,
    expiresAt: now + SESSION_MAX_AGE_SECONDS * 1000,
    user: null,
    isAdmin: false,
    mfaVerifiedAt: null,
  };
}

export function createUserSession(user: SessionUser): AppSession {
  const session = createAnonymousSession();
  return {
    ...session,
    user,
    isAdmin: getAdminEmails().has(user.email.toLowerCase()),
  };
}

export function setSessionCookie(response: NextResponse, session: AppSession): void {
  response.cookies.set(SESSION_COOKIE_NAME, createSessionToken(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    priority: "high",
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function getAdminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)),
  );
}

export function isRecentMfa(session: AppSession, maxAgeMs = 12 * 60 * 60_000): boolean {
  return Boolean(session.isAdmin && session.user && session.mfaVerifiedAt && Date.now() - session.mfaVerifiedAt <= maxAgeMs);
}
