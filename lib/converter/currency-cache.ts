import "server-only";

import type {
  CurrencyCacheEntry,
  CurrencyCacheResult,
} from "@/lib/converter/currency-types";

const DEFAULT_FRESH_TTL_MS = 60_000;
const DEFAULT_STALE_TTL_MS = 15 * 60_000;

const MIN_TTL_MS = 1_000;
const MAX_FRESH_TTL_MS = 24 * 60 * 60_000;
const MAX_STALE_TTL_MS = 7 * 24 * 60 * 60_000;

const DEFAULT_MAX_CACHE_ENTRIES = 500;
const MIN_MAX_CACHE_ENTRIES = 10;
const MAX_MAX_CACHE_ENTRIES = 10_000;

type CurrencyCacheStore = Map<
  string,
  CurrencyCacheEntry<unknown>
>;

type CurrencyPendingRequestStore = Map<
  string,
  Promise<unknown>
>;

type CurrencyCacheGlobalState = typeof globalThis & {
  __amConverterToolsCurrencyCache?: CurrencyCacheStore;
  __amConverterToolsCurrencyPendingRequests?: CurrencyPendingRequestStore;
};

type CurrencyCacheSetOptions = {
  /**
   * Duration during which the entry is considered fresh.
   */
  ttlMs?: number;

  /**
   * Additional duration during which an expired fresh entry may still
   * be returned as a stale fallback.
   */
  staleTtlMs?: number;
};

type CurrencyCacheGetOptions = {
  /**
   * When true, an entry whose fresh lifetime has expired may still be
   * returned until its stale lifetime ends.
   */
  allowStale?: boolean;
};

type CurrencyCacheLoaderOptions = CurrencyCacheSetOptions & {
  /**
   * Return an older cached value when the provider loader fails.
   */
  staleIfError?: boolean;
};

type CurrencyCacheStats = {
  entries: number;
  pendingRequests: number;
  freshEntries: number;
  staleEntries: number;
  expiredEntries: number;
};

const globalCacheState =
  globalThis as CurrencyCacheGlobalState;

const currencyCache: CurrencyCacheStore =
  globalCacheState.__amConverterToolsCurrencyCache ??
  new Map<string, CurrencyCacheEntry<unknown>>();

const pendingRequests: CurrencyPendingRequestStore =
  globalCacheState.__amConverterToolsCurrencyPendingRequests ??
  new Map<string, Promise<unknown>>();

globalCacheState.__amConverterToolsCurrencyCache =
  currencyCache;

globalCacheState.__amConverterToolsCurrencyPendingRequests =
  pendingRequests;

function normalizePositiveInteger(
  value: number | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return fallback;
  }

  return Math.min(
    maximum,
    Math.max(minimum, Math.round(value)),
  );
}

function getFreshTtlMs(
  ttlMs?: number,
): number {
  return normalizePositiveInteger(
    ttlMs,
    DEFAULT_FRESH_TTL_MS,
    MIN_TTL_MS,
    MAX_FRESH_TTL_MS,
  );
}

function getStaleTtlMs(
  staleTtlMs?: number,
): number {
  return normalizePositiveInteger(
    staleTtlMs,
    DEFAULT_STALE_TTL_MS,
    0,
    MAX_STALE_TTL_MS,
  );
}

function getMaximumCacheEntries(): number {
  const configuredMaximum = Number(
    process.env.CURRENCY_CACHE_MAX_ENTRIES,
  );

  return normalizePositiveInteger(
    configuredMaximum,
    DEFAULT_MAX_CACHE_ENTRIES,
    MIN_MAX_CACHE_ENTRIES,
    MAX_MAX_CACHE_ENTRIES,
  );
}

function normalizeCacheKeyPart(
  value: string | number | boolean,
): string {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9._:-]/g, "");
}

function calculateAgeSeconds(
  createdAt: number,
  currentTime: number,
): number {
  if (
    !Number.isFinite(createdAt) ||
    !Number.isFinite(currentTime)
  ) {
    return 0;
  }

  return Math.max(
    0,
    Math.floor((currentTime - createdAt) / 1000),
  );
}

function isEntryFresh(
  entry: CurrencyCacheEntry<unknown>,
  currentTime: number,
): boolean {
  return currentTime < entry.expiresAt;
}

function isEntryWithinStaleWindow(
  entry: CurrencyCacheEntry<unknown>,
  currentTime: number,
): boolean {
  return currentTime < entry.staleExpiresAt;
}

function removeOldestCacheEntries(): void {
  const maximumEntries =
    getMaximumCacheEntries();

  if (currencyCache.size < maximumEntries) {
    return;
  }

  const entriesToRemove =
    currencyCache.size - maximumEntries + 1;

  const sortedEntries = Array.from(
    currencyCache.entries(),
  ).sort(
    (
      [, firstEntry],
      [, secondEntry],
    ) => firstEntry.createdAt - secondEntry.createdAt,
  );

  for (
    let index = 0;
    index < entriesToRemove;
    index += 1
  ) {
    const entry = sortedEntries[index];

    if (!entry) {
      break;
    }

    currencyCache.delete(entry[0]);
  }
}

function removeExpiredCacheEntries(): number {
  const currentTime = Date.now();
  let removedEntries = 0;

  for (const [key, entry] of currencyCache) {
    if (
      !isEntryWithinStaleWindow(
        entry,
        currentTime,
      )
    ) {
      currencyCache.delete(key);
      removedEntries += 1;
    }
  }

  return removedEntries;
}

function createCacheResult<T>(
  entry: CurrencyCacheEntry<T>,
  stale: boolean,
  currentTime: number,
): CurrencyCacheResult<T> {
  return {
    value: entry.value,
    cached: true,
    stale,
    ageSeconds: calculateAgeSeconds(
      entry.createdAt,
      currentTime,
    ),
  };
}

export function createCurrencyCacheKey(
  namespace: string,
  ...parts: Array<string | number | boolean>
): string {
  const normalizedNamespace =
    normalizeCacheKeyPart(namespace);

  const normalizedParts = parts
    .map(normalizeCacheKeyPart)
    .filter(Boolean);

  return [
    normalizedNamespace || "currency",
    ...normalizedParts,
  ].join(":");
}

export function setCurrencyCache<T>(
  key: string,
  value: T,
  options: CurrencyCacheSetOptions = {},
): CurrencyCacheResult<T> {
  const normalizedKey = key.trim();

  if (!normalizedKey) {
    throw new Error(
      "A non-empty currency cache key is required.",
    );
  }

  const currentTime = Date.now();

  const freshTtlMs = getFreshTtlMs(
    options.ttlMs,
  );

  const staleTtlMs = getStaleTtlMs(
    options.staleTtlMs,
  );

  removeExpiredCacheEntries();
  removeOldestCacheEntries();

  const entry: CurrencyCacheEntry<T> = {
    value,
    createdAt: currentTime,
    expiresAt: currentTime + freshTtlMs,
    staleExpiresAt:
      currentTime + freshTtlMs + staleTtlMs,
  };

  currencyCache.set(
    normalizedKey,
    entry as CurrencyCacheEntry<unknown>,
  );

  return {
    value,
    cached: false,
    stale: false,
    ageSeconds: 0,
  };
}

export function getCurrencyCache<T>(
  key: string,
  options: CurrencyCacheGetOptions = {},
): CurrencyCacheResult<T> | null {
  const normalizedKey = key.trim();

  if (!normalizedKey) {
    return null;
  }

  const storedEntry = currencyCache.get(
    normalizedKey,
  );

  if (!storedEntry) {
    return null;
  }

  const currentTime = Date.now();

  if (
    !isEntryWithinStaleWindow(
      storedEntry,
      currentTime,
    )
  ) {
    currencyCache.delete(normalizedKey);
    return null;
  }

  const typedEntry =
    storedEntry as CurrencyCacheEntry<T>;

  if (
    isEntryFresh(
      storedEntry,
      currentTime,
    )
  ) {
    return createCacheResult(
      typedEntry,
      false,
      currentTime,
    );
  }

  if (options.allowStale) {
    return createCacheResult(
      typedEntry,
      true,
      currentTime,
    );
  }

  return null;
}

export function getStaleCurrencyCache<T>(
  key: string,
): CurrencyCacheResult<T> | null {
  const result = getCurrencyCache<T>(
    key,
    {
      allowStale: true,
    },
  );

  if (!result?.stale) {
    return null;
  }

  return result;
}

export async function getOrCreateCurrencyCache<T>(
  key: string,
  loader: () => Promise<T>,
  options: CurrencyCacheLoaderOptions = {},
): Promise<CurrencyCacheResult<T>> {
  const normalizedKey = key.trim();

  if (!normalizedKey) {
    throw new Error(
      "A non-empty currency cache key is required.",
    );
  }

  const freshResult = getCurrencyCache<T>(
    normalizedKey,
  );

  if (freshResult) {
    return freshResult;
  }

  const existingPendingRequest =
    pendingRequests.get(normalizedKey);

  if (existingPendingRequest) {
    const sharedValue =
      (await existingPendingRequest) as T;

    const sharedCacheResult =
      getCurrencyCache<T>(
        normalizedKey,
        {
          allowStale: true,
        },
      );

    if (sharedCacheResult) {
      return sharedCacheResult;
    }

    return {
      value: sharedValue,
      cached: false,
      stale: false,
      ageSeconds: 0,
    };
  }

  const staleFallback =
    options.staleIfError !== false
      ? getStaleCurrencyCache<T>(
          normalizedKey,
        )
      : null;

  const pendingRequest = loader();

  pendingRequests.set(
    normalizedKey,
    pendingRequest as Promise<unknown>,
  );

  try {
    const loadedValue = await pendingRequest;

    return setCurrencyCache(
      normalizedKey,
      loadedValue,
      options,
    );
  } catch (error) {
    if (staleFallback) {
      return staleFallback;
    }

    throw error;
  } finally {
    pendingRequests.delete(normalizedKey);
  }
}

export function deleteCurrencyCache(
  key: string,
): boolean {
  const normalizedKey = key.trim();

  if (!normalizedKey) {
    return false;
  }

  pendingRequests.delete(normalizedKey);

  return currencyCache.delete(normalizedKey);
}

export function deleteCurrencyCacheByPrefix(
  prefix: string,
): number {
  const normalizedPrefix = prefix.trim();

  if (!normalizedPrefix) {
    return 0;
  }

  let deletedEntries = 0;

  for (const key of currencyCache.keys()) {
    if (key.startsWith(normalizedPrefix)) {
      currencyCache.delete(key);
      pendingRequests.delete(key);
      deletedEntries += 1;
    }
  }

  return deletedEntries;
}

export function clearCurrencyCache(): void {
  currencyCache.clear();
  pendingRequests.clear();
}

export function cleanExpiredCurrencyCache(): number {
  return removeExpiredCacheEntries();
}

export function getCurrencyCacheStats(): CurrencyCacheStats {
  const currentTime = Date.now();

  let freshEntries = 0;
  let staleEntries = 0;
  let expiredEntries = 0;

  for (const entry of currencyCache.values()) {
    if (
      isEntryFresh(
        entry,
        currentTime,
      )
    ) {
      freshEntries += 1;
      continue;
    }

    if (
      isEntryWithinStaleWindow(
        entry,
        currentTime,
      )
    ) {
      staleEntries += 1;
      continue;
    }

    expiredEntries += 1;
  }

  return {
    entries: currencyCache.size,
    pendingRequests: pendingRequests.size,
    freshEntries,
    staleEntries,
    expiredEntries,
  };
}
