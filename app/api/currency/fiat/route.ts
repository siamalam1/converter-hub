import { NextRequest, NextResponse } from "next/server";

import {
  createCurrencyCacheKey,
  getOrCreateCurrencyCache,
} from "@/lib/converter/currency-cache";

import { fetchFiatRate } from "@/lib/converter/fiat-provider";

import {
  CurrencyProviderError,
  getMarketDirection,
  type CurrencyApiError,
  type FiatProviderRateResult,
  type MarketDirection,
} from "@/lib/converter/currency-types";

const FIAT_RATE_FRESH_TTL_MS = 60_000;
const FIAT_RATE_STALE_TTL_MS = 15 * 60_000;

type FiatRateData = {
  baseCode: string;
  targetCode: string;

  /**
   * Amount of target currency represented by one base currency.
   */
  rate: number;

  previousRate: number | null;
  change: number | null;
  changePercentage: number | null;
  direction: MarketDirection;

  updatedAt: string;
  source: string;

  cached: boolean;
  stale: boolean;
  ageSeconds: number;

  warning?: string;
};

type FiatRateSuccessResponse = {
  success: true;
  data: FiatRateData;
};

type FiatRateErrorResponse = {
  success: false;
  error: CurrencyApiError;
};

type FiatRateResponse =
  | FiatRateSuccessResponse
  | FiatRateErrorResponse;

function normalizeCurrencyCode(
  value: string | null,
): string {
  return value?.trim().toUpperCase() ?? "";
}

function validateCurrencyCode(
  value: string,
): boolean {
  return /^[A-Z]{3}$/.test(value);
}

function calculateRateMovement(
  currentRate: number,
  previousRate: number | null | undefined,
): {
  change: number | null;
  changePercentage: number | null;
  direction: MarketDirection;
} {
  if (
    typeof previousRate !== "number" ||
    !Number.isFinite(previousRate) ||
    previousRate <= 0
  ) {
    return {
      change: null,
      changePercentage: null,
      direction: "unchanged",
    };
  }

  const change = currentRate - previousRate;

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

function createErrorResponse(
  error: CurrencyApiError,
  status: number,
): NextResponse<FiatRateErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

function createInvalidRequestResponse(
  message: string,
  details: string,
): NextResponse<FiatRateErrorResponse> {
  return createErrorResponse(
    {
      code: "INVALID_REQUEST",
      message,
      details,
    },
    400,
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
): NextResponse<FiatRateErrorResponse> {
  const status = getProviderErrorStatus(error);

  const details =
    error.code === "PROVIDER_ERROR"
      ? "The exchange-rate service could not complete the request. Check the server provider configuration or try again later."
      : undefined;

  return createErrorResponse(
    {
      code: error.code,
      message: error.message,
      details,
      retryAfterSeconds:
        error.retryAfterSeconds,
    },
    status,
  );
}

function createUnexpectedErrorResponse(): NextResponse<FiatRateErrorResponse> {
  return createErrorResponse(
    {
      code: "INTERNAL_ERROR",
      message:
        "An unexpected error occurred while loading the fiat exchange rate.",
      details:
        "Try the request again after a few moments.",
    },
    500,
  );
}

export async function GET(
  request: NextRequest,
): Promise<NextResponse<FiatRateResponse>> {
  const searchParams =
    request.nextUrl.searchParams;

  const fromCode = normalizeCurrencyCode(
    searchParams.get("from"),
  );

  const toCode = normalizeCurrencyCode(
    searchParams.get("to"),
  );

  if (!fromCode) {
    return createInvalidRequestResponse(
      "The source currency is required.",
      'Add a three-letter currency code using the "from" query parameter, for example: ?from=USD&to=BDT',
    );
  }

  if (!toCode) {
    return createInvalidRequestResponse(
      "The target currency is required.",
      'Add a three-letter currency code using the "to" query parameter, for example: ?from=USD&to=BDT',
    );
  }

  if (!validateCurrencyCode(fromCode)) {
    return createInvalidRequestResponse(
      "The source currency code is invalid.",
      'The "from" value must contain exactly three letters, such as USD, BDT, EUR, or GBP.',
    );
  }

  if (!validateCurrencyCode(toCode)) {
    return createInvalidRequestResponse(
      "The target currency code is invalid.",
      'The "to" value must contain exactly three letters, such as USD, BDT, EUR, or GBP.',
    );
  }

  const cacheKey = createCurrencyCacheKey(
    "fiat-rate",
    fromCode,
    toCode,
  );

  try {
    const cacheResult =
      await getOrCreateCurrencyCache<FiatProviderRateResult>(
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

    const providerRate = cacheResult.value;

    const movement = calculateRateMovement(
      providerRate.rate,
      providerRate.previousRate,
    );

    const warning = cacheResult.stale
      ? "The latest fiat provider request was unavailable, so ConverterHub returned the most recent successful cached rate."
      : undefined;

    return NextResponse.json(
      {
        success: true,
        data: {
          baseCode:
            providerRate.baseCode,
          targetCode:
            providerRate.targetCode,

          rate: providerRate.rate,

          previousRate:
            providerRate.previousRate ??
            null,

          change: movement.change,

          changePercentage:
            movement.changePercentage,

          direction:
            movement.direction,

          updatedAt:
            providerRate.updatedAt,

          source:
            providerRate.source,

          cached:
            cacheResult.cached,

          stale:
            cacheResult.stale,

          ageSeconds:
            cacheResult.ageSeconds,

          warning,
        },
      },
      {
        status: 200,
        headers: {
          /*
           * Provider responses are cached by ConverterHub's own
           * server cache. Browser and intermediary caching remain
           * disabled so stale status stays accurate.
           */
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    if (error instanceof CurrencyProviderError) {
      return createProviderErrorResponse(error);
    }

    console.error(
      "Unexpected Fiat API route error:",
      error,
    );

    return createUnexpectedErrorResponse();
  }
}