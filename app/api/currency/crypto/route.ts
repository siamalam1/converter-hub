import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  createCurrencyCacheKey,
  getOrCreateCurrencyCache,
} from "@/lib/converter/currency-cache";

import { fetchCryptoPrice } from "@/lib/converter/crypto-provider";

import {
  CurrencyProviderError,
  getMarketDirection,
  type CryptoProviderPriceResult,
  type CurrencyApiError,
  type MarketDirection,
} from "@/lib/converter/currency-types";

const CRYPTO_PRICE_FRESH_TTL_MS = 30_000;
const CRYPTO_PRICE_STALE_TTL_MS = 10 * 60_000;

type CryptoPriceData = {
  assetId: string;
  quoteCode: string;

  /**
   * Current value of one crypto asset in the quote currency.
   */
  price: number;

  previousPrice: number | null;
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

type CryptoPriceSuccessResponse = {
  success: true;
  data: CryptoPriceData;
};

type CryptoPriceErrorResponse = {
  success: false;
  error: CurrencyApiError;
};

type CryptoPriceResponse =
  | CryptoPriceSuccessResponse
  | CryptoPriceErrorResponse;

function normalizeCryptoAssetId(
  value: string | null,
): string {
  return value?.trim().toLowerCase() ?? "";
}

function normalizeQuoteCode(
  value: string | null,
): string {
  return value?.trim().toLowerCase() ?? "";
}

function validateCryptoAssetId(
  value: string,
): boolean {
  return (
    value.length <= 150 &&
    /^[a-z0-9][a-z0-9._-]*$/.test(value)
  );
}

function validateQuoteCode(
  value: string,
): boolean {
  return (
    value.length <= 20 &&
    /^[a-z0-9]+$/.test(value)
  );
}

function calculateCryptoMovement(
  currentPrice: number,
  previousPrice: number | null | undefined,
  providerChange: number | null | undefined,
  providerChangePercentage:
    | number
    | null
    | undefined,
): {
  change: number | null;
  changePercentage: number | null;
  direction: MarketDirection;
} {
  const normalizedChange =
    typeof providerChange === "number" &&
    Number.isFinite(providerChange)
      ? providerChange
      : typeof previousPrice === "number" &&
          Number.isFinite(previousPrice)
        ? currentPrice - previousPrice
        : null;

  const normalizedPercentage =
    typeof providerChangePercentage === "number" &&
    Number.isFinite(providerChangePercentage)
      ? providerChangePercentage
      : typeof previousPrice === "number" &&
          Number.isFinite(previousPrice) &&
          previousPrice > 0 &&
          normalizedChange !== null
        ? (normalizedChange / previousPrice) * 100
        : null;

  return {
    change:
      normalizedChange !== null &&
      Number.isFinite(normalizedChange)
        ? normalizedChange
        : null,

    changePercentage:
      normalizedPercentage !== null &&
      Number.isFinite(normalizedPercentage)
        ? normalizedPercentage
        : null,

    direction: getMarketDirection(
      normalizedPercentage,
    ),
  };
}

function createErrorResponse(
  error: CurrencyApiError,
  status: number,
): NextResponse<CryptoPriceErrorResponse> {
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
): NextResponse<CryptoPriceErrorResponse> {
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
): NextResponse<CryptoPriceErrorResponse> {
  const status = getProviderErrorStatus(error);

  const details =
    error.code === "RATE_LIMITED"
      ? "CoinGecko request limits may have been reached. Wait before trying again."
      : error.code === "PROVIDER_ERROR"
        ? "The cryptocurrency market provider could not complete the request."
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

function createUnexpectedErrorResponse(): NextResponse<CryptoPriceErrorResponse> {
  return createErrorResponse(
    {
      code: "INTERNAL_ERROR",
      message:
        "An unexpected error occurred while loading the cryptocurrency price.",
      details:
        "Try the request again after a few moments.",
    },
    500,
  );
}

export async function GET(
  request: NextRequest,
): Promise<NextResponse<CryptoPriceResponse>> {
  const searchParams =
    request.nextUrl.searchParams;

  const assetId = normalizeCryptoAssetId(
    searchParams.get("asset"),
  );

  const quoteCode = normalizeQuoteCode(
    searchParams.get("quote"),
  );

  if (!assetId) {
    return createInvalidRequestResponse(
      "The cryptocurrency asset ID is required.",
      'Add a CoinGecko asset ID using the "asset" query parameter, for example: ?asset=bitcoin&quote=usd',
    );
  }

  if (!quoteCode) {
    return createInvalidRequestResponse(
      "The quote currency is required.",
      'Add a quote currency using the "quote" query parameter, for example: ?asset=bitcoin&quote=usd',
    );
  }

  if (!validateCryptoAssetId(assetId)) {
    return createInvalidRequestResponse(
      "The cryptocurrency asset ID is invalid.",
      "Use a valid provider asset ID such as bitcoin, ethereum, solana, or usd-coin.",
    );
  }

  if (!validateQuoteCode(quoteCode)) {
    return createInvalidRequestResponse(
      "The cryptocurrency quote code is invalid.",
      "Use a supported quote code such as usd, eur, gbp, bdt, or btc.",
    );
  }

  const cacheKey = createCurrencyCacheKey(
    "crypto-price",
    assetId,
    quoteCode,
  );

  try {
    const cacheResult =
      await getOrCreateCurrencyCache<CryptoProviderPriceResult>(
        cacheKey,
        () =>
          fetchCryptoPrice(
            assetId,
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

    const providerPrice = cacheResult.value;

    const movement =
      calculateCryptoMovement(
        providerPrice.price,
        providerPrice.previousPrice,
        providerPrice.change24h,
        providerPrice.changePercentage24h,
      );

    const warning = cacheResult.stale
      ? "The latest cryptocurrency provider request was unavailable, so ConverterHub returned the most recent successful cached market price."
      : undefined;

    return NextResponse.json(
      {
        success: true,
        data: {
          assetId:
            providerPrice.assetId,

          quoteCode:
            providerPrice.quoteId.toUpperCase(),

          price:
            providerPrice.price,

          previousPrice:
            providerPrice.previousPrice ??
            null,

          change:
            movement.change,

          changePercentage:
            movement.changePercentage,

          direction:
            movement.direction,

          updatedAt:
            providerPrice.updatedAt,

          source:
            providerPrice.source,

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
           * ConverterHub controls provider caching internally.
           * Browser caching remains disabled so stale and age fields
           * always describe the current server response.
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
      "Unexpected Crypto API route error:",
      error,
    );

    return createUnexpectedErrorResponse();
  }
}