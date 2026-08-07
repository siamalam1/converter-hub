import "server-only";

import {
  CurrencyProviderError,
  type CryptoProviderPriceResult,
  type CurrencyAsset,
  type CurrencyProviderRequestOptions,
  type ProviderAssetListResult,
} from "@/lib/converter/currency-types";

const PROVIDER_NAME = "CoinGecko";

const DEFAULT_API_BASE_URL =
  "https://api.coingecko.com/api/v3";

const ALLOWED_API_HOSTNAMES = new Set([
  "api.coingecko.com",
]);

const REQUIRED_API_PATHNAME = "/api/v3";

const ALLOWED_ICON_HOSTNAMES = new Set([
  "assets.coingecko.com",
  "coin-images.coingecko.com",
]);

const DEFAULT_TIMEOUT_MS = 10_000;
const MIN_TIMEOUT_MS = 1_000;
const MAX_TIMEOUT_MS = 30_000;

const DEFAULT_ASSET_PAGE = 1;
const DEFAULT_ASSET_LIMIT = 100;
const MAX_ASSET_LIMIT = 250;

type CoinGeckoSimplePriceRecord = {
  [quoteCurrency: string]:
    | number
    | null
    | undefined;

  [key: `${string}_24h_change`]:
    | number
    | null
    | undefined;

  last_updated_at?: number | null;
};

type CoinGeckoMarketAsset = {
  id: string;
  symbol: string;
  name: string;
  image?: string | null;
  current_price?: number | null;
  market_cap?: number | null;
  market_cap_rank?: number | null;
  fully_diluted_valuation?: number | null;
  total_volume?: number | null;
  high_24h?: number | null;
  low_24h?: number | null;
  price_change_24h?: number | null;
  price_change_percentage_24h?: number | null;
  market_cap_change_24h?: number | null;
  market_cap_change_percentage_24h?: number | null;
  circulating_supply?: number | null;
  total_supply?: number | null;
  max_supply?: number | null;
  ath?: number | null;
  ath_change_percentage?: number | null;
  ath_date?: string | null;
  atl?: number | null;
  atl_change_percentage?: number | null;
  atl_date?: string | null;
  last_updated?: string | null;
};

type RequestController = {
  signal: AbortSignal;
  cleanup: () => void;
  didTimeout: () => boolean;
};

type FetchCryptoAssetListOptions =
  CurrencyProviderRequestOptions & {
    page?: number;
    limit?: number;
    quoteCurrency?: string;
  };

function getApiBaseUrl(): string {
  const configuredBaseUrl =
    process.env.COINGECKO_API_BASE_URL?.trim();

  const baseUrl =
    configuredBaseUrl || DEFAULT_API_BASE_URL;

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(baseUrl);
  } catch {
    throw new CurrencyProviderError(
      `The configured ${PROVIDER_NAME} API base URL is invalid.`,
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  const normalizedPathname =
    parsedUrl.pathname.replace(/\/+$/, "") ||
    "/";

  const isAllowed =
    parsedUrl.protocol === "https:" &&
    !parsedUrl.username &&
    !parsedUrl.password &&
    !parsedUrl.port &&
    !parsedUrl.search &&
    !parsedUrl.hash &&
    ALLOWED_API_HOSTNAMES.has(
      parsedUrl.hostname.toLowerCase(),
    ) &&
    normalizedPathname ===
      REQUIRED_API_PATHNAME;

  if (!isAllowed) {
    throw new CurrencyProviderError(
      `The configured ${PROVIDER_NAME} API base URL must use the official HTTPS endpoint.`,
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  parsedUrl.pathname = normalizedPathname;

  return parsedUrl.toString().replace(/\/$/, "");
}

function getOptionalApiKey(): string | undefined {
  const apiKey =
    process.env.COINGECKO_API_KEY?.trim();

  return apiKey || undefined;
}

function getRequestHeaders(): HeadersInit {
  const apiKey = getOptionalApiKey();

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (apiKey) {
    headers["x-cg-demo-api-key"] = apiKey;
  }

  return headers;
}

function getConfiguredTimeoutMs(
  requestedTimeout?: number,
): number {
  if (
    typeof requestedTimeout === "number" &&
    Number.isFinite(requestedTimeout)
  ) {
    return Math.min(
      MAX_TIMEOUT_MS,
      Math.max(
        MIN_TIMEOUT_MS,
        Math.round(requestedTimeout),
      ),
    );
  }

  const environmentTimeout = Number(
    process.env.CRYPTO_PROVIDER_TIMEOUT_MS,
  );

  if (Number.isFinite(environmentTimeout)) {
    return Math.min(
      MAX_TIMEOUT_MS,
      Math.max(
        MIN_TIMEOUT_MS,
        Math.round(environmentTimeout),
      ),
    );
  }

  return DEFAULT_TIMEOUT_MS;
}

function normalizeCryptoId(id: string): string {
  return id.trim().toLowerCase();
}

function validateCryptoId(id: string): string {
  const normalizedId = normalizeCryptoId(id);

  if (!normalizedId) {
    throw new CurrencyProviderError(
      "The cryptocurrency ID is required.",
      "INVALID_ASSET",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  if (
    normalizedId.length > 150 ||
    !/^[a-z0-9][a-z0-9._-]*$/.test(normalizedId)
  ) {
    throw new CurrencyProviderError(
      "The cryptocurrency ID is invalid.",
      "INVALID_ASSET",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  return normalizedId;
}

function normalizeQuoteCurrency(
  currencyCode: string,
): string {
  return currencyCode.trim().toLowerCase();
}

function validateQuoteCurrency(
  currencyCode: string,
): string {
  const normalizedCode =
    normalizeQuoteCurrency(currencyCode);

  if (
    !normalizedCode ||
    normalizedCode.length > 20 ||
    !/^[a-z0-9]+$/.test(normalizedCode)
  ) {
    throw new CurrencyProviderError(
      "The cryptocurrency quote currency is invalid.",
      "INVALID_ASSET",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  return normalizedCode;
}

function normalizePage(page?: number): number {
  if (
    typeof page !== "number" ||
    !Number.isFinite(page)
  ) {
    return DEFAULT_ASSET_PAGE;
  }

  return Math.max(1, Math.floor(page));
}

function normalizeLimit(limit?: number): number {
  if (
    typeof limit !== "number" ||
    !Number.isFinite(limit)
  ) {
    return DEFAULT_ASSET_LIMIT;
  }

  return Math.min(
    MAX_ASSET_LIMIT,
    Math.max(1, Math.floor(limit)),
  );
}

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isFinitePositiveNumber(
  value: unknown,
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
  );
}

function isFiniteNumberOrNull(
  value: unknown,
): value is number | null | undefined {
  return (
    value === null ||
    value === undefined ||
    (typeof value === "number" &&
      Number.isFinite(value))
  );
}

function isSimplePriceRecord(
  value: unknown,
  quoteCurrency: string,
): value is CoinGeckoSimplePriceRecord {
  if (!isRecord(value)) {
    return false;
  }

  const price = value[quoteCurrency];

  return isFinitePositiveNumber(price);
}

function isMarketAsset(
  value: unknown,
): value is CoinGeckoMarketAsset {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.symbol === "string" &&
    value.symbol.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    isFiniteNumberOrNull(value.current_price) &&
    isFiniteNumberOrNull(value.market_cap_rank)
  );
}

function getProviderErrorMessage(
  value: unknown,
): string | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  if (typeof value.error === "string") {
    return value.error;
  }

  const status = value.status;

  if (
    isRecord(status) &&
    typeof status.error_message === "string"
  ) {
    return status.error_message;
  }

  return undefined;
}

function getRetryAfterSeconds(
  response: Response,
): number | undefined {
  const retryAfter =
    response.headers.get("retry-after");

  if (!retryAfter) {
    return undefined;
  }

  const numericValue = Number(retryAfter);

  if (
    Number.isFinite(numericValue) &&
    numericValue >= 0
  ) {
    return Math.ceil(numericValue);
  }

  const retryDate = new Date(retryAfter).getTime();

  if (!Number.isFinite(retryDate)) {
    return undefined;
  }

  return Math.max(
    0,
    Math.ceil((retryDate - Date.now()) / 1000),
  );
}

function createRequestController(
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
): RequestController {
  const controller = new AbortController();

  let timedOut = false;

  const handleExternalAbort = () => {
    controller.abort(externalSignal?.reason);
  };

  if (externalSignal?.aborted) {
    controller.abort(externalSignal.reason);
  } else {
    externalSignal?.addEventListener(
      "abort",
      handleExternalAbort,
      {
        once: true,
      },
    );
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;

    controller.abort(
      new Error(
        `${PROVIDER_NAME} request timed out.`,
      ),
    );
  }, timeoutMs);

  return {
    signal: controller.signal,

    cleanup: () => {
      clearTimeout(timeoutId);

      externalSignal?.removeEventListener(
        "abort",
        handleExternalAbort,
      );
    },

    didTimeout: () => timedOut,
  };
}

async function readJsonResponse(
  response: Response,
): Promise<unknown> {
  try {
    return await response.json();
  } catch (error) {
    throw new CurrencyProviderError(
      "The cryptocurrency provider returned invalid JSON.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
        statusCode: response.status,
        cause: error,
      },
    );
  }
}

function createProviderResponseError(
  response: Response,
  responseData: unknown,
): CurrencyProviderError {
  const providerMessage =
    getProviderErrorMessage(responseData);

  const retryAfterSeconds =
    getRetryAfterSeconds(response);

  if (response.status === 429) {
    return new CurrencyProviderError(
      "The cryptocurrency provider is temporarily rate limiting requests.",
      "RATE_LIMITED",
      {
        provider: PROVIDER_NAME,
        statusCode: response.status,
        retryAfterSeconds,
      },
    );
  }

  if (
    response.status === 401 ||
    response.status === 403
  ) {
    return new CurrencyProviderError(
      "The configured CoinGecko API key is missing, invalid, or not authorized for this request.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
        statusCode: response.status,
      },
    );
  }

  if (response.status === 404) {
    return new CurrencyProviderError(
      "The requested cryptocurrency or endpoint was not found.",
      "INVALID_ASSET",
      {
        provider: PROVIDER_NAME,
        statusCode: response.status,
      },
    );
  }

  if (response.status >= 500) {
    return new CurrencyProviderError(
      "The cryptocurrency provider is temporarily unavailable.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
        statusCode: response.status,
      },
    );
  }

  return new CurrencyProviderError(
    providerMessage ||
      "The cryptocurrency provider rejected the request.",
    "PROVIDER_ERROR",
    {
      provider: PROVIDER_NAME,
      statusCode: response.status,
      retryAfterSeconds,
    },
  );
}

function createUpdatedAt(
  unixTimestamp: number | null | undefined,
): string {
  if (
    typeof unixTimestamp !== "number" ||
    !Number.isFinite(unixTimestamp) ||
    unixTimestamp <= 0
  ) {
    return new Date().toISOString();
  }

  const updatedAt = new Date(unixTimestamp * 1000);

  if (Number.isNaN(updatedAt.getTime())) {
    return new Date().toISOString();
  }

  return updatedAt.toISOString();
}

function normalizeIsoTimestamp(
  timestamp: string | null | undefined,
): string {
  if (!timestamp) {
    return new Date().toISOString();
  }

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }

  return date.toISOString();
}

function calculatePreviousPrice(
  currentPrice: number,
  changePercentage:
    | number
    | null
    | undefined,
): number | null {
  if (
    typeof changePercentage !== "number" ||
    !Number.isFinite(changePercentage)
  ) {
    return null;
  }

  const multiplier =
    1 + changePercentage / 100;

  if (
    !Number.isFinite(multiplier) ||
    multiplier <= 0
  ) {
    return null;
  }

  const previousPrice =
    currentPrice / multiplier;

  return Number.isFinite(previousPrice) &&
    previousPrice > 0
    ? previousPrice
    : null;
}

function calculateAbsoluteChange(
  currentPrice: number,
  previousPrice: number | null,
): number | null {
  if (
    previousPrice === null ||
    !Number.isFinite(previousPrice)
  ) {
    return null;
  }

  const change = currentPrice - previousPrice;

  return Number.isFinite(change)
    ? change
    : null;
}

function isLikelyStablecoin(
  id: string,
  symbol: string,
  name: string,
): boolean {
  const normalizedId = id.toLowerCase();
  const normalizedSymbol = symbol.toLowerCase();
  const normalizedName = name.toLowerCase();

  const stablecoinIds = new Set([
    "tether",
    "usd-coin",
    "dai",
    "first-digital-usd",
    "true-usd",
    "paypal-usd",
    "usdd",
    "frax",
    "gemini-dollar",
  ]);

  return (
    stablecoinIds.has(normalizedId) ||
    normalizedSymbol === "usdt" ||
    normalizedSymbol === "usdc" ||
    normalizedSymbol === "dai" ||
    normalizedName.includes("stablecoin")
  );
}

function normalizeIconUrl(
  value: string | null | undefined,
): string | undefined {
  const normalizedValue = value?.trim();

  if (!normalizedValue) {
    return undefined;
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(normalizedValue);
  } catch {
    return undefined;
  }

  const isAllowed =
    parsedUrl.protocol === "https:" &&
    !parsedUrl.username &&
    !parsedUrl.password &&
    !parsedUrl.port &&
    ALLOWED_ICON_HOSTNAMES.has(
      parsedUrl.hostname.toLowerCase(),
    );

  return isAllowed
    ? parsedUrl.toString()
    : undefined;
}

function normalizeMarketAsset(
  asset: CoinGeckoMarketAsset,
): CurrencyAsset {
  const symbol = asset.symbol.trim().toUpperCase();

  return {
    id: asset.id.trim().toLowerCase(),
    code: symbol,
    name: asset.name.trim(),
    symbol,
    type: "crypto",
    iconUrl: normalizeIconUrl(
      asset.image,
    ),
    isStablecoin: isLikelyStablecoin(
      asset.id,
      asset.symbol,
      asset.name,
    ),
    marketCapRank:
      typeof asset.market_cap_rank === "number" &&
      Number.isFinite(asset.market_cap_rank)
        ? asset.market_cap_rank
        : null,
    isPopular:
      typeof asset.market_cap_rank === "number" &&
      asset.market_cap_rank > 0 &&
      asset.market_cap_rank <= 25,
    isActive: true,
    provider: PROVIDER_NAME,
  };
}

function createSameAssetPriceResult(
  assetId: string,
): CryptoProviderPriceResult {
  return {
    assetId,
    quoteId: assetId,
    price: 1,
    previousPrice: 1,
    change24h: 0,
    changePercentage24h: 0,
    updatedAt: new Date().toISOString(),
    source: "AM Converter Tools identity rate",
  };
}

async function performCoinGeckoRequest(
  requestUrl: string,
  options: CurrencyProviderRequestOptions,
): Promise<unknown> {
  const timeoutMs = getConfiguredTimeoutMs(
    options.timeoutMs,
  );

  const requestController =
    createRequestController(
      options.signal,
      timeoutMs,
    );

  try {
    const response = await fetch(requestUrl, {
      method: "GET",
      headers: getRequestHeaders(),
      cache: "no-store",
      redirect: "error",
      signal: requestController.signal,
    });

    const responseData =
      await readJsonResponse(response);

    if (!response.ok) {
      throw createProviderResponseError(
        response,
        responseData,
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof CurrencyProviderError) {
      throw error;
    }

    if (requestController.didTimeout()) {
      throw new CurrencyProviderError(
        `The cryptocurrency provider did not respond within ${timeoutMs} milliseconds.`,
        "PROVIDER_TIMEOUT",
        {
          provider: PROVIDER_NAME,
          cause: error,
        },
      );
    }

    if (
      error instanceof DOMException &&
      error.name === "AbortError"
    ) {
      throw new CurrencyProviderError(
        "The cryptocurrency provider request was cancelled.",
        "PROVIDER_ERROR",
        {
          provider: PROVIDER_NAME,
          cause: error,
        },
      );
    }

    throw new CurrencyProviderError(
      "Unable to connect to the cryptocurrency provider.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
        cause: error,
      },
    );
  } finally {
    requestController.cleanup();
  }
}

export async function fetchCryptoPrice(
  cryptoAssetId: string,
  quoteCurrencyCode: string,
  options: CurrencyProviderRequestOptions = {},
): Promise<CryptoProviderPriceResult> {
  const assetId = validateCryptoId(
    cryptoAssetId,
  );

  const quoteId = validateQuoteCurrency(
    quoteCurrencyCode,
  );

  if (assetId === quoteId) {
    return createSameAssetPriceResult(assetId);
  }

  const requestUrl = new URL(
    `${getApiBaseUrl()}/simple/price`,
  );

  requestUrl.searchParams.set(
    "ids",
    assetId,
  );

  requestUrl.searchParams.set(
    "vs_currencies",
    quoteId,
  );

  requestUrl.searchParams.set(
    "include_24hr_change",
    "true",
  );

  requestUrl.searchParams.set(
    "include_last_updated_at",
    "true",
  );

  const responseData =
    await performCoinGeckoRequest(
      requestUrl.toString(),
      options,
    );

  if (!isRecord(responseData)) {
    throw new CurrencyProviderError(
      "The cryptocurrency provider returned an invalid price response.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  const assetPriceData =
    responseData[assetId];

  if (
    !isSimplePriceRecord(
      assetPriceData,
      quoteId,
    )
  ) {
    throw new CurrencyProviderError(
      "A market price was not found for the selected cryptocurrency pair.",
      "RATE_NOT_FOUND",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  const currentPrice =
    assetPriceData[quoteId];

  if (
    typeof currentPrice !== "number" ||
    !Number.isFinite(currentPrice) ||
    currentPrice <= 0
  ) {
    throw new CurrencyProviderError(
      "The cryptocurrency provider returned an invalid market price.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  const changeKey =
    `${quoteId}_24h_change`;

  const rawChangePercentage =
    assetPriceData[changeKey];

  const changePercentage24h =
    typeof rawChangePercentage === "number" &&
    Number.isFinite(rawChangePercentage)
      ? rawChangePercentage
      : null;

  const previousPrice =
    calculatePreviousPrice(
      currentPrice,
      changePercentage24h,
    );

  const change24h =
    calculateAbsoluteChange(
      currentPrice,
      previousPrice,
    );

  return {
    assetId,
    quoteId,
    price: currentPrice,
    previousPrice,
    change24h,
    changePercentage24h,
    updatedAt: createUpdatedAt(
      assetPriceData.last_updated_at,
    ),
    source: PROVIDER_NAME,
  };
}

export async function fetchCryptoAssets(
  options: FetchCryptoAssetListOptions = {},
): Promise<ProviderAssetListResult> {
  const page = normalizePage(options.page);
  const limit = normalizeLimit(options.limit);

  const quoteCurrency =
    validateQuoteCurrency(
      options.quoteCurrency || "usd",
    );

  const requestUrl = new URL(
    `${getApiBaseUrl()}/coins/markets`,
  );

  requestUrl.searchParams.set(
    "vs_currency",
    quoteCurrency,
  );

  requestUrl.searchParams.set(
    "order",
    "market_cap_desc",
  );

  requestUrl.searchParams.set(
    "per_page",
    String(limit),
  );

  requestUrl.searchParams.set(
    "page",
    String(page),
  );

  requestUrl.searchParams.set(
    "sparkline",
    "false",
  );

  requestUrl.searchParams.set(
    "price_change_percentage",
    "24h",
  );

  requestUrl.searchParams.set(
    "locale",
    "en",
  );

  const responseData =
    await performCoinGeckoRequest(
      requestUrl.toString(),
      options,
    );

  if (!Array.isArray(responseData)) {
    throw new CurrencyProviderError(
      "The cryptocurrency provider returned an invalid asset-list response.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  const validMarketAssets =
    responseData.filter(isMarketAsset);

  if (
    responseData.length > 0 &&
    validMarketAssets.length === 0
  ) {
    throw new CurrencyProviderError(
      "The cryptocurrency provider returned no valid assets.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  const assets =
    validMarketAssets.map(
      normalizeMarketAsset,
    );

  const latestUpdateTimestamp =
    validMarketAssets
      .map((asset) =>
        normalizeIsoTimestamp(
          asset.last_updated,
        ),
      )
      .sort()
      .at(-1) ??
    new Date().toISOString();

  return {
    assets,
    updatedAt: latestUpdateTimestamp,
    source: PROVIDER_NAME,
  };
}
