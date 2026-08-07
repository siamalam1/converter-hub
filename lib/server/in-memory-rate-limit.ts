import "server-only";

import { createHash } from "node:crypto";
import { isIP } from "node:net";

import type { NextRequest } from "next/server";

type WindowCounter = {
  count: number;
  resetAt: number;
};

type RateLimitStore = {
  fingerprint: string;
  globalCounter: WindowCounter | null;
  clientCounters: Map<string, WindowCounter>;
  lastSweepAt: number;
};

type RateLimitRuntimeGlobal = typeof globalThis & {
  __amConverterToolsRateLimitStores?: Map<
    string,
    RateLimitStore
  >;
};

export type InMemoryRateLimitPolicy = {
  namespace: string;
  windowMs: number;
  clientLimit: number;
  globalLimit: number;
  maxClientEntries?: number;
  /**
   * Uses a stable server-side identity instead of the request IP.
   * The value is hashed before it is stored in memory.
   */
  clientIdentifier?: string;
};

export type InMemoryRateLimitResult = {
  allowed: boolean;
  scope: "client" | "global";
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
};

const DEFAULT_MAX_CLIENT_ENTRIES = 10_000;

const runtimeGlobal =
  globalThis as RateLimitRuntimeGlobal;

const rateLimitStores =
  runtimeGlobal.__amConverterToolsRateLimitStores ??
  new Map<string, RateLimitStore>();

runtimeGlobal.__amConverterToolsRateLimitStores =
  rateLimitStores;

function normalizePositiveInteger(
  value: number,
  fieldName: string,
): number {
  if (
    !Number.isSafeInteger(value) ||
    value < 1
  ) {
    throw new RangeError(
      `${fieldName} must be a positive safe integer.`,
    );
  }

  return value;
}

function normalizePolicy(
  policy: InMemoryRateLimitPolicy,
): Required<
  Omit<
    InMemoryRateLimitPolicy,
    "clientIdentifier"
  >
> & {
  clientIdentifier?: string;
} {
  const namespace = policy.namespace.trim();

  if (!namespace || namespace.length > 100) {
    throw new RangeError(
      "Rate-limit namespace must contain between 1 and 100 characters.",
    );
  }

  return {
    namespace,
    windowMs: normalizePositiveInteger(
      policy.windowMs,
      "Rate-limit window",
    ),
    clientLimit: normalizePositiveInteger(
      policy.clientLimit,
      "Client rate limit",
    ),
    globalLimit: normalizePositiveInteger(
      policy.globalLimit,
      "Global rate limit",
    ),
    maxClientEntries: normalizePositiveInteger(
      policy.maxClientEntries ??
        DEFAULT_MAX_CLIENT_ENTRIES,
      "Maximum rate-limit client entries",
    ),
    clientIdentifier:
      policy.clientIdentifier,
  };
}

function normalizeIpAddress(
  rawValue: string | null,
): string | null {
  if (!rawValue) {
    return null;
  }

  let value = rawValue
    .split(",", 1)[0]
    ?.trim()
    .replace(/^"|"$/g, "");

  if (!value || value.length > 100) {
    return null;
  }

  if (value.startsWith("[")) {
    const closingBracketIndex =
      value.indexOf("]");

    if (closingBracketIndex > 1) {
      value = value.slice(
        1,
        closingBracketIndex,
      );
    }
  } else {
    const ipv4WithPort =
      value.match(
        /^(\d{1,3}(?:\.\d{1,3}){3}):\d{1,5}$/,
      );

    if (ipv4WithPort?.[1]) {
      value = ipv4WithPort[1];
    }
  }

  return isIP(value) > 0
    ? value.toLowerCase()
    : null;
}

function getRequestIpAddress(
  request: NextRequest,
): string | null {
  /*
   * Forwarded IP headers are trustworthy only when a known proxy
   * overwrites them. Vercel and Cloudflare are auto-detected; generic
   * reverse proxies require an explicit opt-in after they are
   * configured to strip client-supplied forwarding headers.
   */
  const configuredProxy =
    (
      process.env.RATE_LIMIT_TRUSTED_PROXY ??
      process.env.CURRENCY_TRUSTED_PROXY
    )
      ?.trim()
      .toLowerCase();

  const candidateHeaders =
    process.env.VERCEL === "1" ||
    configuredProxy === "vercel"
      ? ["x-vercel-forwarded-for"]
      : process.env.CF_PAGES === "1" ||
          configuredProxy === "cloudflare"
        ? ["cf-connecting-ip"]
        : configuredProxy === "forwarded"
          ? [
              "x-forwarded-for",
              "x-real-ip",
            ]
          : [];

  for (const headerName of candidateHeaders) {
    const address = normalizeIpAddress(
      request.headers.get(headerName),
    );

    if (address) {
      return address;
    }
  }

  return null;
}

function getClientKey(
  request: NextRequest,
  clientIdentifier?: string,
): string {
  const identity = clientIdentifier
    ? `principal:${clientIdentifier}`
    : `ip:${
        getRequestIpAddress(request) ??
        "unidentified-client"
      }`;

  return createHash("sha256")
    .update(identity)
    .digest("base64url");
}

function getPolicyFingerprint(
  policy: ReturnType<typeof normalizePolicy>,
): string {
  return [
    policy.windowMs,
    policy.clientLimit,
    policy.globalLimit,
    policy.maxClientEntries,
  ].join(":");
}

function getRateLimitStore(
  policy: ReturnType<typeof normalizePolicy>,
): RateLimitStore {
  const fingerprint =
    getPolicyFingerprint(policy);

  const existingStore =
    rateLimitStores.get(policy.namespace);

  if (
    existingStore &&
    existingStore.fingerprint === fingerprint
  ) {
    return existingStore;
  }

  const newStore: RateLimitStore = {
    fingerprint,
    globalCounter: null,
    clientCounters: new Map(),
    lastSweepAt: 0,
  };

  rateLimitStores.set(
    policy.namespace,
    newStore,
  );

  return newStore;
}

function createWindowCounter(
  now: number,
  windowMs: number,
): WindowCounter {
  return {
    count: 0,
    resetAt: now + windowMs,
  };
}

function getActiveCounter(
  counter: WindowCounter | undefined | null,
  now: number,
  windowMs: number,
): WindowCounter {
  if (!counter || counter.resetAt <= now) {
    return createWindowCounter(
      now,
      windowMs,
    );
  }

  return counter;
}

function sweepExpiredClients(
  store: RateLimitStore,
  now: number,
  policy: ReturnType<typeof normalizePolicy>,
): void {
  const shouldSweep =
    now - store.lastSweepAt >=
      policy.windowMs ||
    store.clientCounters.size >=
      policy.maxClientEntries;

  if (!shouldSweep) {
    return;
  }

  for (
    const [clientKey, counter] of
    store.clientCounters
  ) {
    if (counter.resetAt <= now) {
      store.clientCounters.delete(
        clientKey,
      );
    }
  }

  while (
    store.clientCounters.size >=
    policy.maxClientEntries
  ) {
    const oldestClientKey =
      store.clientCounters
        .keys()
        .next().value;

    if (typeof oldestClientKey !== "string") {
      break;
    }

    store.clientCounters.delete(
      oldestClientKey,
    );
  }

  store.lastSweepAt = now;
}

function getRetryAfterSeconds(
  resetAt: number,
  now: number,
): number {
  return Math.max(
    1,
    Math.ceil((resetAt - now) / 1_000),
  );
}

export function consumeInMemoryRateLimit(
  request: NextRequest,
  rawPolicy: InMemoryRateLimitPolicy,
): InMemoryRateLimitResult {
  const policy = normalizePolicy(rawPolicy);
  const store = getRateLimitStore(policy);
  const now = Date.now();

  sweepExpiredClients(
    store,
    now,
    policy,
  );

  const clientKey = getClientKey(
    request,
    policy.clientIdentifier,
  );

  const clientCounter =
    getActiveCounter(
      store.clientCounters.get(clientKey),
      now,
      policy.windowMs,
    );

  const globalCounter =
    getActiveCounter(
      store.globalCounter,
      now,
      policy.windowMs,
    );

  const clientBlocked =
    clientCounter.count >=
    policy.clientLimit;

  const globalBlocked =
    globalCounter.count >=
    policy.globalLimit;

  if (clientBlocked || globalBlocked) {
    const scope = globalBlocked
      ? "global"
      : "client";

    const limit = globalBlocked
      ? policy.globalLimit
      : policy.clientLimit;

    const resetAt = Math.max(
      globalBlocked
        ? globalCounter.resetAt
        : 0,
      clientBlocked
        ? clientCounter.resetAt
        : 0,
    );

    return {
      allowed: false,
      scope,
      limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds:
        getRetryAfterSeconds(
          resetAt,
          now,
        ),
    };
  }

  clientCounter.count += 1;
  globalCounter.count += 1;

  /*
   * Delete before setting so insertion order acts as a bounded,
   * inexpensive least-recently-used approximation.
   */
  store.clientCounters.delete(clientKey);
  store.clientCounters.set(
    clientKey,
    clientCounter,
  );

  store.globalCounter = globalCounter;

  const clientRemaining =
    policy.clientLimit -
    clientCounter.count;

  const globalRemaining =
    policy.globalLimit -
    globalCounter.count;

  const scope =
    globalRemaining < clientRemaining
      ? "global"
      : "client";

  const limitingCounter =
    scope === "global"
      ? globalCounter
      : clientCounter;

  return {
    allowed: true,
    scope,
    limit:
      scope === "global"
        ? policy.globalLimit
        : policy.clientLimit,
    remaining: Math.max(
      0,
      scope === "global"
        ? globalRemaining
        : clientRemaining,
    ),
    resetAt: limitingCounter.resetAt,
    retryAfterSeconds:
      getRetryAfterSeconds(
        limitingCounter.resetAt,
        now,
      ),
  };
}

export function createRateLimitHeaders(
  result: InMemoryRateLimitResult,
): Record<string, string> {
  return {
    "Retry-After": String(
      result.retryAfterSeconds,
    ),
    "RateLimit-Limit": String(result.limit),
    "RateLimit-Remaining": String(
      result.remaining,
    ),
    "RateLimit-Reset": String(
      result.retryAfterSeconds,
    ),
    "X-RateLimit-Scope": result.scope,
  };
}
