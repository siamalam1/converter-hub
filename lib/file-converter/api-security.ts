import "server-only";

import type { NextRequest } from "next/server";

import type { FileConverterAccess } from "@/lib/file-converter/api-access";

import {
  consumeInMemoryRateLimit,
  createRateLimitHeaders,
  type InMemoryRateLimitPolicy,
} from "@/lib/server/in-memory-rate-limit";

export function isSameOriginRequest(
  request: NextRequest,
): boolean {
  const fetchSite =
    request.headers.get("sec-fetch-site");

  if (
    fetchSite &&
    fetchSite !== "same-origin"
  ) {
    return false;
  }

  const origin =
    request.headers.get("origin");

  if (!origin) {
    return true;
  }

  try {
    return (
      new URL(origin).origin ===
      request.nextUrl.origin
    );
  } catch {
    return false;
  }
}

export function checkFileConverterRateLimit(
  request: NextRequest,
  policy: Omit<
    InMemoryRateLimitPolicy,
    "namespace" | "clientIdentifier"
  > & {
    action: string;
  },
  access?: FileConverterAccess,
):
  | {
      allowed: true;
      headers: Record<string, string>;
    }
  | {
      allowed: false;
      headers: Record<string, string>;
    } {
  const { action, ...limits } = policy;
  const externalLimit =
    access?.requestsPerMinute;
  const result =
    consumeInMemoryRateLimit(request, {
      namespace: `file-converter:${action}`,
      ...limits,
      clientLimit: externalLimit
        ? Math.min(
            limits.clientLimit,
            externalLimit,
          )
        : limits.clientLimit,
      clientIdentifier:
        access?.kind === "api-key"
          ? access.principalId
          : undefined,
    });

  return {
    allowed: result.allowed,
    headers: createRateLimitHeaders(
      result,
    ),
  };
}
