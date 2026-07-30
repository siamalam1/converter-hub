import "server-only";

import type { NextRequest } from "next/server";

import {
  consumeInMemoryRateLimit,
  createRateLimitHeaders,
  type InMemoryRateLimitResult,
} from "@/lib/server/in-memory-rate-limit";

const CURRENCY_API_RATE_LIMIT_POLICY = {
  namespace: "currency-market-data-api",
  windowMs: 60_000,
  clientLimit: 30,
  globalLimit: 120,
  maxClientEntries: 10_000,
} as const;

export function consumeCurrencyApiRateLimit(
  request: NextRequest,
): InMemoryRateLimitResult {
  return consumeInMemoryRateLimit(
    request,
    CURRENCY_API_RATE_LIMIT_POLICY,
  );
}

export { createRateLimitHeaders };
