import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  createCurrencyCacheKey,
  getOrCreateCurrencyCache,
} from "@/lib/converter/currency-cache";

import {
  consumeCurrencyApiRateLimit,
  createRateLimitHeaders,
} from "@/lib/converter/currency-api-rate-limit";

import {
  fetchCryptoAssets,
} from "@/lib/converter/crypto-provider";

import {
  FIAT_CURRENCIES,
  POPULAR_CRYPTOCURRENCIES,
  PRECIOUS_METALS,
  mergeProviderAssets,
  removeDuplicateCurrencyAssets,
  searchCurrencyAssets,
  sortCurrencyAssets,
} from "@/lib/converter/currencies";

import {
  CurrencyProviderError,
  type CurrencyApiError,
  type CurrencyAsset,
  type CurrencyAssetSearchResponse,
  type CurrencyFilterType,
  type ProviderAssetListResult,
} from "@/lib/converter/currency-types";

const CRYPTO_ASSET_PROVIDER_LIMIT = 250;

const CRYPTO_ASSET_FRESH_TTL_MS =
  5 * 60_000;

const CRYPTO_ASSET_STALE_TTL_MS =
  60 * 60_000;

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

type NormalizedAssetQuery = {
  search: string;
  type: CurrencyFilterType;
  page: number;
  limit: number;
};

type AssetCollectionResult = {
  assets: CurrencyAsset[];
  updatedAt: string;
  source: string;
  cached: boolean;
  stale: boolean;
};

function normalizeSearchValue(
  value: string | null,
): string {
  return value?.trim() ?? "";
}

function normalizeFilterType(
  value: string | null,
): CurrencyFilterType | null {
  const normalizedValue =
    value?.trim().toLowerCase() || "all";

  if (
    normalizedValue === "all" ||
    normalizedValue === "fiat" ||
    normalizedValue === "crypto" ||
    normalizedValue === "metal"
  ) {
    return normalizedValue;
  }

  return null;
}

function normalizePositiveInteger(
  value: string | null,
  fallback: number,
  maximum?: number,
): number | null {
  if (!value) {
    return fallback;
  }

  if (!/^\d+$/.test(value)) {
    return null;
  }

  const numericValue = Number(value);

  if (
    !Number.isSafeInteger(numericValue) ||
    numericValue < 1
  ) {
    return null;
  }

  if (
    typeof maximum === "number" &&
    numericValue > maximum
  ) {
    return maximum;
  }

  return numericValue;
}

function parseAssetQuery(
  request: NextRequest,
):
  | {
      success: true;
      query: NormalizedAssetQuery;
    }
  | {
      success: false;
      error: CurrencyApiError;
    } {
  const searchParams =
    request.nextUrl.searchParams;

  const type = normalizeFilterType(
    searchParams.get("type"),
  );

  if (!type) {
    return {
      success: false,
      error: {
        code: "INVALID_REQUEST",
        message:
          "The currency asset type is invalid.",
        details:
          'Use "all", "fiat", "crypto", or "metal".',
      },
    };
  }

  const page = normalizePositiveInteger(
    searchParams.get("page"),
    DEFAULT_PAGE,
  );

  if (page === null) {
    return {
      success: false,
      error: {
        code: "INVALID_REQUEST",
        message:
          "The asset page number is invalid.",
        details:
          "Page must be a positive whole number.",
      },
    };
  }

  const limit = normalizePositiveInteger(
    searchParams.get("limit"),
    DEFAULT_LIMIT,
    MAX_LIMIT,
  );

  if (limit === null) {
    return {
      success: false,
      error: {
        code: "INVALID_REQUEST",
        message:
          "The asset page limit is invalid.",
        details:
          `Limit must be a positive whole number no greater than ${MAX_LIMIT}.`,
      },
    };
  }

  const search = normalizeSearchValue(
    searchParams.get("search"),
  );

  if (search.length > 100) {
    return {
      success: false,
      error: {
        code: "INVALID_REQUEST",
        message:
          "The currency search query is too long.",
        details:
          "Search text must contain 100 characters or fewer.",
      },
    };
  }

  return {
    success: true,
    query: {
      search,
      type,
      page,
      limit,
    },
  };
}

function createErrorResponse(
  error: CurrencyApiError,
  status: number,
  additionalHeaders: HeadersInit = {},
): NextResponse<CurrencyAssetSearchResponse> {
  return NextResponse.json(
    {
      success: false,
      error,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...Object.fromEntries(
          new Headers(additionalHeaders),
        ),
      },
    },
  );
}

function getLocalFallbackAssets(): CurrencyAsset[] {
  return sortCurrencyAssets(
    removeDuplicateCurrencyAssets([
      ...FIAT_CURRENCIES,
      ...POPULAR_CRYPTOCURRENCIES,
      ...PRECIOUS_METALS,
    ]),
  );
}

async function loadCryptoAssets(): Promise<
  ProviderAssetListResult
> {
  return fetchCryptoAssets({
    page: 1,
    limit: CRYPTO_ASSET_PROVIDER_LIMIT,
    quoteCurrency: "usd",
  });
}

async function getCompleteAssetCollection(): Promise<AssetCollectionResult> {
  const cacheKey = createCurrencyCacheKey(
    "currency-assets",
    "coingecko",
    CRYPTO_ASSET_PROVIDER_LIMIT,
  );

  try {
    const cacheResult =
      await getOrCreateCurrencyCache<ProviderAssetListResult>(
        cacheKey,
        loadCryptoAssets,
        {
          ttlMs:
            CRYPTO_ASSET_FRESH_TTL_MS,

          staleTtlMs:
            CRYPTO_ASSET_STALE_TTL_MS,

          staleIfError: true,
        },
      );

    const providerResult =
      cacheResult.value;

    const mergedAssets =
      mergeProviderAssets(
        providerResult.assets,
      );

    return {
      assets: mergedAssets,
      updatedAt:
        providerResult.updatedAt,
      source:
        `${providerResult.source} + AM Converter Tools metadata`,
      cached:
        cacheResult.cached,
      stale:
        cacheResult.stale,
    };
  } catch (error) {
    if (
      error instanceof CurrencyProviderError
    ) {
      console.warn(
        "Crypto asset provider unavailable; using local currency fallback:",
        error.message,
      );

      return {
        assets:
          getLocalFallbackAssets(),
        updatedAt:
          new Date().toISOString(),
        source:
          "AM Converter Tools local fallback",
        cached: false,
        stale: true,
      };
    }

    throw error;
  }
}

function filterAssetsByType(
  assets: CurrencyAsset[],
  type: CurrencyFilterType,
): CurrencyAsset[] {
  if (type === "all") {
    return assets;
  }

  return assets.filter(
    (asset) => asset.type === type,
  );
}

function paginateAssets(
  assets: CurrencyAsset[],
  page: number,
  limit: number,
): {
  items: CurrencyAsset[];
  total: number;
  totalPages: number;
  hasNextPage: boolean;
} {
  const total = assets.length;

  const totalPages =
    total === 0
      ? 0
      : Math.ceil(total / limit);

  const startIndex =
    (page - 1) * limit;

  const endIndex =
    startIndex + limit;

  return {
    items: assets.slice(
      startIndex,
      endIndex,
    ),

    total,
    totalPages,

    hasNextPage:
      page < totalPages,
  };
}

export async function GET(
  request: NextRequest,
): Promise<
  NextResponse<CurrencyAssetSearchResponse>
> {
  const rateLimit =
    consumeCurrencyApiRateLimit(request);

  if (!rateLimit.allowed) {
    return createErrorResponse(
      {
        code: "RATE_LIMITED",
        message:
          "Too many currency requests were received.",
        details:
          rateLimit.scope === "global"
            ? "The currency service is temporarily busy. Try again shortly."
            : "Wait before loading the currency list again.",
        retryAfterSeconds:
          rateLimit.retryAfterSeconds,
      },
      429,
      createRateLimitHeaders(rateLimit),
    );
  }

  const parsedQuery =
    parseAssetQuery(request);

  if (!parsedQuery.success) {
    return createErrorResponse(
      parsedQuery.error,
      400,
    );
  }

  const {
    search,
    type,
    page,
    limit,
  } = parsedQuery.query;

  try {
    const assetCollection =
      await getCompleteAssetCollection();

    const typeFilteredAssets =
      filterAssetsByType(
        assetCollection.assets,
        type,
      );

    const searchedAssets =
      searchCurrencyAssets(
        typeFilteredAssets,
        search,
      );

    const paginatedAssets =
      paginateAssets(
        searchedAssets,
        page,
        limit,
      );

    return NextResponse.json(
      {
        success: true,
        data: {
          assets:
            paginatedAssets.items,

          pagination: {
            page,
            limit,
            total:
              paginatedAssets.total,
            totalPages:
              paginatedAssets.totalPages,
            hasNextPage:
              paginatedAssets.hasNextPage,
          },

          updatedAt:
            assetCollection.updatedAt,

          cached:
            assetCollection.cached,

          stale:
            assetCollection.stale,

          source:
            assetCollection.source,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error(
      "Unexpected Currency Asset API route error:",
      error,
    );

    return createErrorResponse(
      {
        code: "INTERNAL_ERROR",
        message:
          "An unexpected error occurred while loading currency assets.",
        details:
          "Try loading the currency list again after a few moments.",
      },
      500,
    );
  }
}
