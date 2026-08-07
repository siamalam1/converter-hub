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
  fetchCryptoPrice,
} from "@/lib/converter/crypto-provider";

import {
  getCurrencyAssetById,
  isSameCurrencyAsset,
} from "@/lib/converter/currencies";

import { fetchFiatRate } from "@/lib/converter/fiat-provider";

import {
  CurrencyProviderError,
  getMarketDirection,
  type CryptoProviderPriceResult,
  type CurrencyApiError,
  type CurrencyAsset,
  type CurrencyAssetType,
  type CurrencyCacheResult,
  type CurrencyConversionData,
  type CurrencyConversionResponse,
  type CurrencyRateSnapshot,
  type FiatProviderRateResult,
  type MarketDirection,
  type ProviderAssetListResult,
} from "@/lib/converter/currency-types";

const MAX_CONVERSION_AMOUNT = 1_000_000_000_000_000_000;

const FIAT_RATE_FRESH_TTL_MS = 60_000;
const FIAT_RATE_STALE_TTL_MS = 15 * 60_000;

const CRYPTO_PRICE_FRESH_TTL_MS = 30_000;
const CRYPTO_PRICE_STALE_TTL_MS = 10 * 60_000;

const CRYPTO_ASSET_FRESH_TTL_MS = 5 * 60_000;
const CRYPTO_ASSET_STALE_TTL_MS = 60 * 60_000;

const CRYPTO_ASSET_PROVIDER_LIMIT = 250;

type ParsedConversionQuery = {
  amount: number;
  fromId: string;
  fromType: CurrencyAssetType;
  toId: string;
  toType: CurrencyAssetType;
};

type ParsedQueryResult =
  | {
      success: true;
      query: ParsedConversionQuery;
    }
  | {
      success: false;
      error: CurrencyApiError;
    };

type RateCalculationResult = {
  rate: number;
  previousRate: number | null;
  updatedAt: string;
  source: string;
  cached: boolean;
  stale: boolean;
  ageSeconds: number;
  comparisonPeriod: "24h" | "1d" | "latest";
  warning?: string;
};

function normalizeAssetType(
  value: string | null,
): CurrencyAssetType | null {
  const normalizedValue =
    value?.trim().toLowerCase();

  if (
    normalizedValue === "fiat" ||
    normalizedValue === "crypto" ||
    normalizedValue === "metal"
  ) {
    return normalizedValue;
  }

  return null;
}

function normalizeAssetId(
  value: string | null,
): string {
  return value?.trim() ?? "";
}

function parseAmount(
  value: string | null,
): number | null {
  if (!value?.trim()) {
    return null;
  }

  const amount = Number(value);

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > MAX_CONVERSION_AMOUNT
  ) {
    return null;
  }

  return amount;
}

function parseConversionQuery(
  request: NextRequest,
): ParsedQueryResult {
  const searchParams =
    request.nextUrl.searchParams;

  const amount = parseAmount(
    searchParams.get("amount"),
  );

  if (amount === null) {
    return {
      success: false,
      error: {
        code: "INVALID_AMOUNT",
        message:
          "Enter a valid conversion amount greater than zero.",
        details:
          `The amount must be a finite number no greater than ${MAX_CONVERSION_AMOUNT}.`,
      },
    };
  }

  const fromId = normalizeAssetId(
    searchParams.get("fromId"),
  );

  const toId = normalizeAssetId(
    searchParams.get("toId"),
  );

  if (!fromId) {
    return {
      success: false,
      error: {
        code: "INVALID_REQUEST",
        message:
          "The source currency ID is required.",
        details:
          'Add the source asset using the "fromId" query parameter.',
      },
    };
  }

  if (!toId) {
    return {
      success: false,
      error: {
        code: "INVALID_REQUEST",
        message:
          "The target currency ID is required.",
        details:
          'Add the target asset using the "toId" query parameter.',
      },
    };
  }

  const fromType = normalizeAssetType(
    searchParams.get("fromType"),
  );

  const toType = normalizeAssetType(
    searchParams.get("toType"),
  );

  if (!fromType) {
    return {
      success: false,
      error: {
        code: "INVALID_REQUEST",
        message:
          "The source currency type is invalid.",
        details:
          'Use "fiat", "crypto", or "metal" for the "fromType" value.',
      },
    };
  }

  if (!toType) {
    return {
      success: false,
      error: {
        code: "INVALID_REQUEST",
        message:
          "The target currency type is invalid.",
        details:
          'Use "fiat", "crypto", or "metal" for the "toType" value.',
      },
    };
  }

  return {
    success: true,
    query: {
      amount,
      fromId,
      fromType,
      toId,
      toType,
    },
  };
}

function createErrorResponse(
  error: CurrencyApiError,
  status: number,
  additionalHeaders: HeadersInit = {},
): NextResponse<CurrencyConversionResponse> {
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

function getProviderErrorStatus(
  error: CurrencyProviderError,
): number {
  switch (error.code) {
    case "INVALID_REQUEST":
    case "INVALID_AMOUNT":
    case "INVALID_ASSET":
      return 400;

    case "UNSUPPORTED_PAIR":
    case "RATE_NOT_FOUND":
      return 422;

    case "RATE_LIMITED":
      return 429;

    case "PROVIDER_TIMEOUT":
      return 504;

    case "PROVIDER_ERROR":
      return error.statusCode &&
        error.statusCode >= 500
        ? 502
        : 503;

    default:
      return 500;
  }
}

function createProviderErrorResponse(
  error: CurrencyProviderError,
): NextResponse<CurrencyConversionResponse> {
  const additionalHeaders =
    error.code === "RATE_LIMITED" &&
    error.retryAfterSeconds !== undefined
      ? {
          "Retry-After": String(
            Math.max(
              0,
              error.retryAfterSeconds,
            ),
          ),
        }
      : undefined;

  return createErrorResponse(
    {
      code: error.code,
      message: error.message,
      details:
        error.code === "RATE_LIMITED"
          ? "The provider request limit may have been reached. Wait before trying again."
          : error.code === "PROVIDER_ERROR"
            ? "The market-data provider could not complete this conversion."
            : undefined,
      retryAfterSeconds:
        error.retryAfterSeconds,
    },
    getProviderErrorStatus(error),
    additionalHeaders,
  );
}

function createUnsupportedPairError(
  message: string,
): CurrencyProviderError {
  return new CurrencyProviderError(
    message,
    "UNSUPPORTED_PAIR",
    {
      provider: "AM Converter Tools",
    },
  );
}

async function getCryptoAssetCatalog(): Promise<
  CurrencyCacheResult<ProviderAssetListResult>
> {
  const cacheKey = createCurrencyCacheKey(
    "currency-assets",
    "unified-converter",
    CRYPTO_ASSET_PROVIDER_LIMIT,
  );

  return getOrCreateCurrencyCache(
    cacheKey,
    () =>
      fetchCryptoAssets({
        page: 1,
        limit: CRYPTO_ASSET_PROVIDER_LIMIT,
        quoteCurrency: "usd",
      }),
    {
      ttlMs: CRYPTO_ASSET_FRESH_TTL_MS,
      staleTtlMs:
        CRYPTO_ASSET_STALE_TTL_MS,
      staleIfError: true,
    },
  );
}

async function resolveCurrencyAsset(
  assetId: string,
  assetType: CurrencyAssetType,
): Promise<CurrencyAsset> {
  const localAsset = getCurrencyAssetById(
    assetId,
    assetType,
  );

  if (localAsset) {
    return localAsset;
  }

  if (assetType !== "crypto") {
    throw new CurrencyProviderError(
      `The selected ${assetType} asset could not be found.`,
      "INVALID_ASSET",
      {
        provider: "AM Converter Tools",
      },
    );
  }

  const assetCatalog =
    await getCryptoAssetCatalog();

  const normalizedId =
    assetId.trim().toLowerCase();

  const providerAsset =
    assetCatalog.value.assets.find(
      (asset) =>
        asset.type === "crypto" &&
        asset.id.toLowerCase() === normalizedId,
    );

  if (!providerAsset) {
    throw new CurrencyProviderError(
      "The selected cryptocurrency could not be found in the supported provider asset list.",
      "INVALID_ASSET",
      {
        provider:
          assetCatalog.value.source,
      },
    );
  }

  return providerAsset;
}

async function getCachedFiatRate(
  fromCode: string,
  toCode: string,
): Promise<
  CurrencyCacheResult<FiatProviderRateResult>
> {
  const cacheKey = createCurrencyCacheKey(
    "fiat-rate",
    fromCode,
    toCode,
  );

  return getOrCreateCurrencyCache(
    cacheKey,
    () =>
      fetchFiatRate(
        fromCode,
        toCode,
      ),
    {
      ttlMs: FIAT_RATE_FRESH_TTL_MS,
      staleTtlMs:
        FIAT_RATE_STALE_TTL_MS,
      staleIfError: true,
    },
  );
}

async function getCachedCryptoPrice(
  cryptoId: string,
  quoteCode: string,
): Promise<
  CurrencyCacheResult<CryptoProviderPriceResult>
> {
  const cacheKey = createCurrencyCacheKey(
    "crypto-price",
    cryptoId,
    quoteCode,
  );

  return getOrCreateCurrencyCache(
    cacheKey,
    () =>
      fetchCryptoPrice(
        cryptoId,
        quoteCode,
      ),
    {
      ttlMs:
        CRYPTO_PRICE_FRESH_TTL_MS,
      staleTtlMs:
        CRYPTO_PRICE_STALE_TTL_MS,
      staleIfError: true,
    },
  );
}

function getOlderTimestamp(
  firstTimestamp: string,
  secondTimestamp: string,
): string {
  const firstTime =
    new Date(firstTimestamp).getTime();

  const secondTime =
    new Date(secondTimestamp).getTime();

  if (
    !Number.isFinite(firstTime) &&
    !Number.isFinite(secondTime)
  ) {
    return new Date().toISOString();
  }

  if (!Number.isFinite(firstTime)) {
    return new Date(secondTime).toISOString();
  }

  if (!Number.isFinite(secondTime)) {
    return new Date(firstTime).toISOString();
  }

  return new Date(
    Math.min(firstTime, secondTime),
  ).toISOString();
}

function getMaximumAgeSeconds(
  ...ages: number[]
): number {
  return Math.max(
    0,
    ...ages.filter(Number.isFinite),
  );
}

function calculatePairMovement(
  rate: number,
  previousRate: number | null,
): {
  change: number | null;
  changePercentage: number | null;
  direction: MarketDirection;
} {
  if (
    previousRate === null ||
    !Number.isFinite(previousRate) ||
    previousRate <= 0
  ) {
    return {
      change: null,
      changePercentage: null,
      direction: "unchanged",
    };
  }

  const change = rate - previousRate;

  const changePercentage =
    (change / previousRate) * 100;

  if (
    !Number.isFinite(change) ||
    !Number.isFinite(changePercentage)
  ) {
    return {
      change: null,
      changePercentage: null,
      direction: "unchanged",
    };
  }

  return {
    change,
    changePercentage,
    direction: getMarketDirection(
      changePercentage,
    ),
  };
}

function createIdentityRate(): RateCalculationResult {
  return {
    rate: 1,
    previousRate: 1,
    updatedAt: new Date().toISOString(),
    source: "AM Converter Tools identity rate",
    cached: false,
    stale: false,
    ageSeconds: 0,
    comparisonPeriod: "latest",
    warning: undefined,
  };
}

async function calculateFiatToFiatRate(
  fromAsset: CurrencyAsset,
  toAsset: CurrencyAsset,
): Promise<RateCalculationResult> {
  const result = await getCachedFiatRate(
    fromAsset.code,
    toAsset.code,
  );

  return {
    rate: result.value.rate,
    previousRate:
      result.value.previousRate ??
      null,
    updatedAt:
      result.value.updatedAt,
    source:
      result.value.source,
    cached:
      result.cached,
    stale:
      result.stale,
    ageSeconds:
      result.ageSeconds,
    comparisonPeriod:
      result.value.previousRate !== null &&
      result.value.previousRate !== undefined
        ? "1d"
        : "latest",
    warning: result.stale
      ? "The latest fiat provider request was unavailable, so the most recent cached rate was used."
      : undefined,
  };
}

async function calculateCryptoToFiatRate(
  fromAsset: CurrencyAsset,
  toAsset: CurrencyAsset,
): Promise<RateCalculationResult> {
  const result =
    await getCachedCryptoPrice(
      fromAsset.id,
      toAsset.code,
    );

  return {
    rate: result.value.price,
    previousRate:
      result.value.previousPrice ??
      null,
    updatedAt:
      result.value.updatedAt,
    source:
      result.value.source,
    cached:
      result.cached,
    stale:
      result.stale,
    ageSeconds:
      result.ageSeconds,
    comparisonPeriod: "24h",
    warning: result.stale
      ? "The latest cryptocurrency price request was unavailable, so the most recent cached price was used."
      : undefined,
  };
}

async function calculateFiatToCryptoRate(
  fromAsset: CurrencyAsset,
  toAsset: CurrencyAsset,
): Promise<RateCalculationResult> {
  const result =
    await getCachedCryptoPrice(
      toAsset.id,
      fromAsset.code,
    );

  const currentCryptoPrice =
    result.value.price;

  const previousCryptoPrice =
    result.value.previousPrice;

  if (
    !Number.isFinite(currentCryptoPrice) ||
    currentCryptoPrice <= 0
  ) {
    throw new CurrencyProviderError(
      "The cryptocurrency provider returned an invalid inverse conversion price.",
      "PROVIDER_ERROR",
      {
        provider:
          result.value.source,
      },
    );
  }

  const rate =
    1 / currentCryptoPrice;

  const previousRate =
    typeof previousCryptoPrice === "number" &&
    Number.isFinite(previousCryptoPrice) &&
    previousCryptoPrice > 0
      ? 1 / previousCryptoPrice
      : null;

  return {
    rate,
    previousRate,
    updatedAt:
      result.value.updatedAt,
    source:
      result.value.source,
    cached:
      result.cached,
    stale:
      result.stale,
    ageSeconds:
      result.ageSeconds,
    comparisonPeriod: "24h",
    warning: result.stale
      ? "The latest cryptocurrency price request was unavailable, so the inverse of the most recent cached price was used."
      : undefined,
  };
}

async function calculateCryptoToCryptoRate(
  fromAsset: CurrencyAsset,
  toAsset: CurrencyAsset,
): Promise<RateCalculationResult> {
  const [
    fromPriceResult,
    toPriceResult,
  ] = await Promise.all([
    getCachedCryptoPrice(
      fromAsset.id,
      "usd",
    ),
    getCachedCryptoPrice(
      toAsset.id,
      "usd",
    ),
  ]);

  const fromCurrentPrice =
    fromPriceResult.value.price;

  const toCurrentPrice =
    toPriceResult.value.price;

  if (
    !Number.isFinite(fromCurrentPrice) ||
    fromCurrentPrice <= 0 ||
    !Number.isFinite(toCurrentPrice) ||
    toCurrentPrice <= 0
  ) {
    throw new CurrencyProviderError(
      "The cryptocurrency provider returned an invalid cross-rate price.",
      "PROVIDER_ERROR",
      {
        provider: "CoinGecko",
      },
    );
  }

  const rate =
    fromCurrentPrice /
    toCurrentPrice;

  const fromPreviousPrice =
    fromPriceResult.value.previousPrice;

  const toPreviousPrice =
    toPriceResult.value.previousPrice;

  const previousRate =
    typeof fromPreviousPrice === "number" &&
    Number.isFinite(fromPreviousPrice) &&
    fromPreviousPrice > 0 &&
    typeof toPreviousPrice === "number" &&
    Number.isFinite(toPreviousPrice) &&
    toPreviousPrice > 0
      ? fromPreviousPrice /
        toPreviousPrice
      : null;

  const stale =
    fromPriceResult.stale ||
    toPriceResult.stale;

  return {
    rate,
    previousRate,

    /*
     * The older timestamp is used because the cross rate depends on
     * both provider prices.
     */
    updatedAt:
      getOlderTimestamp(
        fromPriceResult.value.updatedAt,
        toPriceResult.value.updatedAt,
      ),

    source:
      `${fromPriceResult.value.source} cross rate`,

    cached:
      fromPriceResult.cached ||
      toPriceResult.cached,

    stale,

    ageSeconds:
      getMaximumAgeSeconds(
        fromPriceResult.ageSeconds,
        toPriceResult.ageSeconds,
      ),

    comparisonPeriod: "24h",

    warning: stale
      ? "At least one cryptocurrency price came from stale cache because the latest provider request was unavailable."
      : undefined,
  };
}

async function calculateConversionRate(
  fromAsset: CurrencyAsset,
  toAsset: CurrencyAsset,
): Promise<RateCalculationResult> {
  if (
    isSameCurrencyAsset(
      fromAsset,
      toAsset,
    )
  ) {
    return createIdentityRate();
  }

  if (
    fromAsset.type === "metal" ||
    toAsset.type === "metal"
  ) {
    throw createUnsupportedPairError(
      "Precious-metal conversion is not available until a verified metals-rate provider is connected.",
    );
  }

  if (
    fromAsset.type === "fiat" &&
    toAsset.type === "fiat"
  ) {
    return calculateFiatToFiatRate(
      fromAsset,
      toAsset,
    );
  }

  if (
    fromAsset.type === "crypto" &&
    toAsset.type === "fiat"
  ) {
    return calculateCryptoToFiatRate(
      fromAsset,
      toAsset,
    );
  }

  if (
    fromAsset.type === "fiat" &&
    toAsset.type === "crypto"
  ) {
    return calculateFiatToCryptoRate(
      fromAsset,
      toAsset,
    );
  }

  if (
    fromAsset.type === "crypto" &&
    toAsset.type === "crypto"
  ) {
    return calculateCryptoToCryptoRate(
      fromAsset,
      toAsset,
    );
  }

  throw createUnsupportedPairError(
    "The selected currency pair is not currently supported.",
  );
}

function createMarketSnapshot(
  calculation: RateCalculationResult,
): CurrencyRateSnapshot {
  const movement =
    calculatePairMovement(
      calculation.rate,
      calculation.previousRate,
    );

  return {
    rate: calculation.rate,
    previousRate:
      calculation.previousRate,
    change:
      movement.change,
    changePercentage:
      movement.changePercentage,
    direction:
      movement.direction,
    updatedAt:
      calculation.updatedAt,
    comparisonPeriod:
      calculation.comparisonPeriod,
    source:
      calculation.source,
  };
}

function createConversionData(
  amount: number,
  fromAsset: CurrencyAsset,
  toAsset: CurrencyAsset,
  calculation: RateCalculationResult,
): CurrencyConversionData {
  const convertedAmount =
    amount * calculation.rate;

  if (!Number.isFinite(convertedAmount)) {
    throw new CurrencyProviderError(
      "The converted amount is outside the supported numeric range.",
      "INVALID_AMOUNT",
      {
        provider: "AM Converter Tools",
      },
    );
  }

  return {
    amount,
    convertedAmount,
    from: fromAsset,
    to: toAsset,
    market:
      createMarketSnapshot(calculation),
    cached:
      calculation.cached,
    stale:
      calculation.stale,
    ageSeconds:
      calculation.ageSeconds,
    warning:
      calculation.warning,
  };
}

export async function GET(
  request: NextRequest,
): Promise<
  NextResponse<CurrencyConversionResponse>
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
            : "Wait before sending another currency request.",
        retryAfterSeconds:
          rateLimit.retryAfterSeconds,
      },
      429,
      createRateLimitHeaders(rateLimit),
    );
  }

  const parsedQuery =
    parseConversionQuery(request);

  if (!parsedQuery.success) {
    return createErrorResponse(
      parsedQuery.error,
      parsedQuery.error.code ===
        "INVALID_AMOUNT"
        ? 400
        : 400,
    );
  }

  const {
    amount,
    fromId,
    fromType,
    toId,
    toType,
  } = parsedQuery.query;

  try {
    const [
      fromAsset,
      toAsset,
    ] = await Promise.all([
      resolveCurrencyAsset(
        fromId,
        fromType,
      ),
      resolveCurrencyAsset(
        toId,
        toType,
      ),
    ]);

    const rateCalculation =
      await calculateConversionRate(
        fromAsset,
        toAsset,
      );

    const conversionData =
      createConversionData(
        amount,
        fromAsset,
        toAsset,
        rateCalculation,
      );

    return NextResponse.json(
      {
        success: true,
        data: conversionData,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    if (
      error instanceof
      CurrencyProviderError
    ) {
      return createProviderErrorResponse(
        error,
      );
    }

    console.error(
      "Unexpected unified currency API error:",
      error,
    );

    return createErrorResponse(
      {
        code: "INTERNAL_ERROR",
        message:
          "An unexpected error occurred while converting the selected currencies.",
        details:
          "Try the conversion again after a few moments.",
      },
      500,
    );
  }
}
