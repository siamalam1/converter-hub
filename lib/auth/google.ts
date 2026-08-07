import "server-only";

import { createPublicKey, randomBytes, verify } from "node:crypto";

import type { SessionUser } from "@/lib/auth/session";

const GOOGLE_ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);
const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";

type GoogleClaims = {
  iss: string; aud: string; sub: string; email: string; email_verified: boolean;
  name?: string; picture?: string; nonce?: string; exp: number; iat: number;
};

type GoogleJwk = import("node:crypto").JsonWebKey & { kid?: string };
let jwksCache: { expiresAt: number; keys: GoogleJwk[] } | null = null;

export function getGoogleConfig() {
  const clientId = process.env.GOOGLE_OIDC_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_OIDC_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) throw new Error("Google OIDC is not configured.");
  return { clientId, clientSecret };
}

export function createOidcRandom(): string {
  return randomBytes(32).toString("base64url");
}

async function getGoogleKeys(): Promise<GoogleJwk[]> {
  if (jwksCache && jwksCache.expiresAt > Date.now()) return jwksCache.keys;
  const response = await fetch(GOOGLE_JWKS_URL, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error("Google signing keys are unavailable.");
  const body = await response.json() as { keys?: GoogleJwk[] };
  if (!Array.isArray(body.keys)) throw new Error("Google returned invalid signing keys.");
  const maxAge = Number(response.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1] ?? 300);
  jwksCache = { keys: body.keys, expiresAt: Date.now() + Math.min(maxAge, 3600) * 1000 };
  return body.keys;
}

function decodePart<T>(part: string): T {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as T;
}

export async function verifyGoogleIdToken(idToken: string, expectedNonce?: string, allowedAudience?: Set<string>): Promise<SessionUser> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("The Google identity token is malformed.");
  const header = decodePart<{ alg?: string; kid?: string }>(parts[0]);
  const claims = decodePart<GoogleClaims>(parts[1]);
  const configuredAudience = allowedAudience ?? new Set([getGoogleConfig().clientId]);
  if (header.alg !== "RS256" || !header.kid || !configuredAudience.has(claims.aud)) throw new Error("The Google identity token is not intended for this app.");
  if (!GOOGLE_ISSUERS.has(claims.iss) || !claims.email_verified || claims.exp * 1000 <= Date.now() || claims.iat * 1000 > Date.now() + 60_000) throw new Error("The Google identity token claims are invalid.");
  if (expectedNonce && claims.nonce !== expectedNonce) throw new Error("The Google sign-in nonce is invalid.");
  const key = (await getGoogleKeys()).find((candidate) => candidate.kid === header.kid);
  if (!key || !verify("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), createPublicKey({ key, format: "jwk" }), Buffer.from(parts[2], "base64url"))) throw new Error("The Google identity token signature is invalid.");
  if (!claims.sub || !claims.email) throw new Error("Google did not return a usable account.");
  return { sub: claims.sub, email: claims.email.toLowerCase(), name: claims.name?.trim() || claims.email, ...(claims.picture ? { picture: claims.picture } : {}) };
}

export async function exchangeGoogleCode({ code, redirectUri, verifier }: { code: string; redirectUri: string; verifier: string }) {
  const config = getGoogleConfig();
  const body = new URLSearchParams({ code, client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code", code_verifier: verifier });
  const response = await fetch(GOOGLE_TOKEN_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body, signal: AbortSignal.timeout(10_000) });
  const result = await response.json() as { id_token?: string; error_description?: string };
  if (!response.ok || !result.id_token) throw new Error(result.error_description || "Google could not complete sign-in.");
  return result.id_token;
}
