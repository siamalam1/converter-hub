export type CurrencyAssetType =
  | "fiat"
  | "crypto"
  | "metal";

export type CurrencyFilterType =
  | "all"
  | CurrencyAssetType;

export type MarketDirection =
  | "up"
  | "down"
  | "unchanged";

export type CurrencyProviderType =
  | "fiat-provider"
  | "crypto-provider"
  | "combined";

export type CurrencyAsset = {
  /**
   * Unique provider-safe identifier.
   *
   * Fiat example: "USD"
   * Crypto example: "bitcoin"
   */
  id: string;

  /**
   * User-facing currency or asset code.
   *
   * Examples: "USD", "BDT", "BTC", "ETH"
   */
  code: string;

  /**
   * Complete display name.
   *
   * Examples: "US Dollar", "Bangladeshi Taka", "Bitcoin"
   */
  name: string;

  /**
   * Currency symbol when available.
   *
   * Examples: "$", "৳", "₿"
   */
  symbol: string;

  type: CurrencyAssetType;

  /**
   * Emoji flag for fiat currencies.
   */
  flag?: string;

  /**
   * Remote or local icon URL for crypto assets.
   */
  iconUrl?: string;

  /**
   * ISO country or region code where applicable.
   */
  countryCode?: string;

  /**
   * Whether the asset is a stablecoin.
   */
  isStablecoin?: boolean;

  /**
   * Market-cap ranking supplied by the crypto provider.
   */
  marketCapRank?: number | null;

  /**
   * Helps prioritize common assets in selectors.
   */
  isPopular?: boolean;

  /**
   * Whether this asset can currently be converted.
   */
  isActive?: boolean;

  /**
   * Provider that supplied the asset metadata.
   */
  provider?: string;
};

export type CurrencyPair = {
  from: CurrencyAsset;
  to: CurrencyAsset;
};

export type CurrencyConversionRequest = {
  amount: number;
  fromId: string;
  fromType: CurrencyAssetType;
  toId: string;
  toType: CurrencyAssetType;
};

export type CurrencyRateSnapshot = {
  /**
   * Amount of target asset represented by one source asset.
   */
  rate: number;

  /**
   * Previous comparison rate used to calculate market movement.
   */
  previousRate?: number | null;

  /**
   * Absolute rate movement during the comparison period.
   */
  change?: number | null;

  /**
   * Percentage rate movement during the comparison period.
   */
  changePercentage?: number | null;

  direction: MarketDirection;

  /**
   * ISO timestamp supplied by the provider or server.
   */
  updatedAt: string;

  /**
   * Market comparison period.
   */
  comparisonPeriod: "24h" | "1d" | "latest";

  source: string;
};

export type CurrencyConversionData = {
  amount: number;
  convertedAmount: number;

  from: CurrencyAsset;
  to: CurrencyAsset;

  market: CurrencyRateSnapshot;

  /**
   * True when the response came from cache.
   */
  cached: boolean;

  /**
   * True when the latest provider call failed and an older successful
   * response was returned.
   */
  stale: boolean;

  /**
   * Age of the returned information in seconds.
   */
  ageSeconds: number;

  /**
   * Optional message explaining stale or fallback data.
   */
  warning?: string;
};

export type CurrencyConversionSuccessResponse = {
  success: true;
  data: CurrencyConversionData;
};

export type CurrencyApiErrorCode =
  | "INVALID_REQUEST"
  | "INVALID_AMOUNT"
  | "INVALID_ASSET"
  | "UNSUPPORTED_PAIR"
  | "RATE_NOT_FOUND"
  | "PROVIDER_ERROR"
  | "PROVIDER_TIMEOUT"
  | "RATE_LIMITED"
  | "STALE_DATA_UNAVAILABLE"
  | "INTERNAL_ERROR";

export type CurrencyApiError = {
  code: CurrencyApiErrorCode;
  message: string;

  /**
   * Optional human-readable recovery instruction.
   */
  details?: string;

  /**
   * Number of seconds before another request should be attempted.
   */
  retryAfterSeconds?: number;
};

export type CurrencyConversionErrorResponse = {
  success: false;
  error: CurrencyApiError;
};

export type CurrencyConversionResponse =
  | CurrencyConversionSuccessResponse
  | CurrencyConversionErrorResponse;

export type CurrencyAssetSearchRequest = {
  search?: string;
  type?: CurrencyFilterType;
  page?: number;
  limit?: number;
};

export type CurrencyAssetSearchPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
};

export type CurrencyAssetSearchSuccessResponse = {
  success: true;
  data: {
    assets: CurrencyAsset[];
    pagination: CurrencyAssetSearchPagination;
    updatedAt: string;
    cached: boolean;
    stale: boolean;
    source: string;
  };
};

export type CurrencyAssetSearchErrorResponse = {
  success: false;
  error: CurrencyApiError;
};

export type CurrencyAssetSearchResponse =
  | CurrencyAssetSearchSuccessResponse
  | CurrencyAssetSearchErrorResponse;

export type FiatProviderRateResult = {
  baseCode: string;
  targetCode: string;
  rate: number;
  previousRate?: number | null;
  updatedAt: string;
  source: string;
};

export type CryptoProviderPriceResult = {
  assetId: string;
  quoteId: string;
  price: number;
  previousPrice?: number | null;
  change24h?: number | null;
  changePercentage24h?: number | null;
  updatedAt: string;
  source: string;
};

export type ProviderAssetListResult = {
  assets: CurrencyAsset[];
  updatedAt: string;
  source: string;
};

export type CurrencyCacheEntry<T> = {
  value: T;

  /**
   * Time at which the cache entry was created.
   */
  createdAt: number;

  /**
   * Time after which the entry should no longer be treated as fresh.
   */
  expiresAt: number;

  /**
   * Time after which the entry must not be returned at all.
   */
  staleExpiresAt: number;
};

export type CurrencyCacheResult<T> = {
  value: T;
  cached: boolean;
  stale: boolean;
  ageSeconds: number;
};

export type CurrencyFetchStatus =
  | "idle"
  | "loading"
  | "refreshing"
  | "success"
  | "error";

export type CurrencyConversionClientState = {
  status: CurrencyFetchStatus;
  result: CurrencyConversionData | null;
  error: CurrencyApiError | null;
};

export type CurrencyAssetClientState = {
  status: CurrencyFetchStatus;
  assets: CurrencyAsset[];
  error: CurrencyApiError | null;
};

export type CurrencyAutoRefreshConfig = {
  enabled: boolean;

  /**
   * Refresh interval in milliseconds.
   */
  intervalMs: number;

  /**
   * Prevent automatic refresh while the browser tab is hidden.
   */
  pauseWhenHidden: boolean;
};

export type CurrencySelectorSide =
  | "from"
  | "to";

export type CurrencySelectorState = {
  isOpen: boolean;
  side: CurrencySelectorSide | null;
  filter: CurrencyFilterType;
  searchQuery: string;
};

export type CurrencyProviderRequestOptions = {
  signal?: AbortSignal;
  timeoutMs?: number;
};

export type CurrencyProviderErrorContext = {
  provider: string;
  statusCode?: number;
  retryAfterSeconds?: number;
  cause?: unknown;
};

export class CurrencyProviderError extends Error {
  readonly code: CurrencyApiErrorCode;
  readonly provider: string;
  readonly statusCode?: number;
  readonly retryAfterSeconds?: number;
  readonly cause?: unknown;

  constructor(
    message: string,
    code: CurrencyApiErrorCode,
    context: CurrencyProviderErrorContext,
  ) {
    super(message);

    this.name = "CurrencyProviderError";
    this.code = code;
    this.provider = context.provider;
    this.statusCode = context.statusCode;
    this.retryAfterSeconds =
      context.retryAfterSeconds;
    this.cause = context.cause;
  }
}

export function isCurrencyConversionSuccessResponse(
  response: CurrencyConversionResponse,
): response is CurrencyConversionSuccessResponse {
  return response.success;
}

export function isCurrencyAssetSearchSuccessResponse(
  response: CurrencyAssetSearchResponse,
): response is CurrencyAssetSearchSuccessResponse {
  return response.success;
}

export function getMarketDirection(
  changePercentage: number | null | undefined,
): MarketDirection {
  if (
    changePercentage === null ||
    changePercentage === undefined ||
    !Number.isFinite(changePercentage) ||
    changePercentage === 0
  ) {
    return "unchanged";
  }

  return changePercentage > 0
    ? "up"
    : "down";
}