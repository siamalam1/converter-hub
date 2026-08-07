import type {
  CurrencyApiError,
  CurrencyApiErrorCode,
  CurrencyAsset,
  CurrencyAssetSearchRequest,
  CurrencyAssetSearchResponse,
  CurrencyAssetType,
  CurrencyConversionData,
  CurrencyConversionRequest,
  CurrencyConversionResponse,
  CurrencyFilterType,
} from "@/lib/converter/currency-types";

type CurrencyAssetSearchData = {
  assets: CurrencyAsset[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
  };

  updatedAt: string;
  cached: boolean;
  stale: boolean;
  source: string;
};

const DEFAULT_REQUEST_TIMEOUT_MS = 15_000;

const MIN_REQUEST_TIMEOUT_MS = 1_000;
const MAX_REQUEST_TIMEOUT_MS = 60_000;

const MAX_CONVERSION_AMOUNT =
  1_000_000_000_000_000_000;

const DEFAULT_ASSET_PAGE = 1;
const DEFAULT_ASSET_LIMIT = 100;
const MAX_ASSET_LIMIT = 100;

export type CurrencyClientRequestOptions = {
  signal?: AbortSignal;
  timeoutMs?: number;
};

export type LoadCurrencyAssetsOptions =
  CurrencyClientRequestOptions & {
    search?: string;
    type?: CurrencyFilterType;
    page?: number;
    limit?: number;
  };

export class CurrencyClientError extends Error {
  readonly code: CurrencyApiErrorCode;
  readonly details?: string;
  readonly retryAfterSeconds?: number;
  readonly statusCode?: number;
  readonly cause?: unknown;

  constructor(
    error: CurrencyApiError,
    options: {
      statusCode?: number;
      cause?: unknown;
    } = {},
  ) {
    super(error.message);

    this.name = "CurrencyClientError";
    this.code = error.code;
    this.details = error.details;
    this.retryAfterSeconds =
      error.retryAfterSeconds;
    this.statusCode = options.statusCode;
    this.cause = options.cause;
  }
}

type RequestController = {
  signal: AbortSignal;
  cleanup: () => void;
  didTimeout: () => boolean;
};

function normalizeTimeoutMs(
  timeoutMs?: number,
): number {
  if (
    typeof timeoutMs !== "number" ||
    !Number.isFinite(timeoutMs)
  ) {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  return Math.min(
    MAX_REQUEST_TIMEOUT_MS,
    Math.max(
      MIN_REQUEST_TIMEOUT_MS,
      Math.round(timeoutMs),
    ),
  );
}

function normalizeAssetType(
  value: string,
): CurrencyAssetType | null {
  const normalizedValue =
    value.trim().toLowerCase();

  if (
    normalizedValue === "fiat" ||
    normalizedValue === "crypto" ||
    normalizedValue === "metal"
  ) {
    return normalizedValue;
  }

  return null;
}

function normalizeFilterType(
  value: CurrencyFilterType | undefined,
): CurrencyFilterType {
  if (
    value === "fiat" ||
    value === "crypto" ||
    value === "metal"
  ) {
    return value;
  }

  return "all";
}

function normalizePositiveInteger(
  value: number | undefined,
  fallback: number,
  maximum?: number,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return fallback;
  }

  const normalizedValue = Math.max(
    1,
    Math.floor(value),
  );

  if (
    typeof maximum === "number"
  ) {
    return Math.min(
      maximum,
      normalizedValue,
    );
  }

  return normalizedValue;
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

function isFiniteNumber(
  value: unknown,
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

function isCurrencyAssetType(
  value: unknown,
): value is CurrencyAssetType {
  return (
    value === "fiat" ||
    value === "crypto" ||
    value === "metal"
  );
}

function isCurrencyAsset(
  value: unknown,
): value is CurrencyAsset {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.code === "string" &&
    value.code.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.symbol === "string" &&
    isCurrencyAssetType(value.type)
  );
}

function isCurrencyApiErrorCode(
  value: unknown,
): value is CurrencyApiErrorCode {
  return (
    value === "INVALID_REQUEST" ||
    value === "INVALID_AMOUNT" ||
    value === "INVALID_ASSET" ||
    value === "UNSUPPORTED_PAIR" ||
    value === "RATE_NOT_FOUND" ||
    value === "PROVIDER_ERROR" ||
    value === "PROVIDER_TIMEOUT" ||
    value === "RATE_LIMITED" ||
    value === "STALE_DATA_UNAVAILABLE" ||
    value === "INTERNAL_ERROR"
  );
}

function isCurrencyApiError(
  value: unknown,
): value is CurrencyApiError {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isCurrencyApiErrorCode(value.code) &&
    typeof value.message === "string" &&
    value.message.trim().length > 0 &&
    (
      value.details === undefined ||
      typeof value.details === "string"
    ) &&
    (
      value.retryAfterSeconds === undefined ||
      (
        typeof value.retryAfterSeconds ===
          "number" &&
        Number.isFinite(
          value.retryAfterSeconds,
        )
      )
    )
  );
}

function isCurrencyConversionData(
  value: unknown,
): value is CurrencyConversionData {
  if (!isRecord(value)) {
    return false;
  }

  if (
    !isFiniteNumber(value.amount) ||
    !isFiniteNumber(value.convertedAmount) ||
    !isCurrencyAsset(value.from) ||
    !isCurrencyAsset(value.to) ||
    typeof value.cached !== "boolean" ||
    typeof value.stale !== "boolean" ||
    !isFiniteNumber(value.ageSeconds)
  ) {
    return false;
  }

  const market = value.market;

  if (!isRecord(market)) {
    return false;
  }

  return (
    isFiniteNumber(market.rate) &&
    (
      market.previousRate === null ||
      market.previousRate === undefined ||
      isFiniteNumber(market.previousRate)
    ) &&
    (
      market.change === null ||
      market.change === undefined ||
      isFiniteNumber(market.change)
    ) &&
    (
      market.changePercentage === null ||
      market.changePercentage === undefined ||
      isFiniteNumber(
        market.changePercentage,
      )
    ) &&
    (
      market.direction === "up" ||
      market.direction === "down" ||
      market.direction === "unchanged"
    ) &&
    typeof market.updatedAt === "string" &&
    (
      market.comparisonPeriod === "24h" ||
      market.comparisonPeriod === "1d" ||
      market.comparisonPeriod === "latest"
    ) &&
    typeof market.source === "string"
  );
}

function isCurrencyConversionResponse(
  value: unknown,
): value is CurrencyConversionResponse {
  if (!isRecord(value)) {
    return false;
  }

  if (value.success === true) {
    return isCurrencyConversionData(
      value.data,
    );
  }

  if (value.success === false) {
    return isCurrencyApiError(
      value.error,
    );
  }

  return false;
}

function isCurrencyAssetSearchResponse(
  value: unknown,
): value is CurrencyAssetSearchResponse {
  if (!isRecord(value)) {
    return false;
  }

  if (value.success === false) {
    return isCurrencyApiError(
      value.error,
    );
  }

  if (
    value.success !== true ||
    !isRecord(value.data)
  ) {
    return false;
  }

  const data = value.data;

  if (
    !Array.isArray(data.assets) ||
    !data.assets.every(isCurrencyAsset) ||
    !isRecord(data.pagination)
  ) {
    return false;
  }

  const pagination = data.pagination;

  return (
    isFiniteNumber(pagination.page) &&
    isFiniteNumber(pagination.limit) &&
    isFiniteNumber(pagination.total) &&
    isFiniteNumber(
      pagination.totalPages,
    ) &&
    typeof pagination.hasNextPage ===
      "boolean" &&
    typeof data.updatedAt === "string" &&
    typeof data.cached === "boolean" &&
    typeof data.stale === "boolean" &&
    typeof data.source === "string"
  );
}

function createRequestController(
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
): RequestController {
  const controller =
    new AbortController();

  let timedOut = false;

  const handleExternalAbort = () => {
    controller.abort(
      externalSignal?.reason,
    );
  };

  if (externalSignal?.aborted) {
    controller.abort(
      externalSignal.reason,
    );
  } else {
    externalSignal?.addEventListener(
      "abort",
      handleExternalAbort,
      {
        once: true,
      },
    );
  }

  const timeoutId = window.setTimeout(
    () => {
      timedOut = true;

      controller.abort(
        new Error(
          "The currency request timed out.",
        ),
      );
    },
    timeoutMs,
  );

  return {
    signal: controller.signal,

    cleanup: () => {
      window.clearTimeout(timeoutId);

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
    throw new CurrencyClientError(
      {
        code: "INTERNAL_ERROR",
        message:
          "AM Converter Tools returned an invalid response.",
        details:
          "The server response could not be read as JSON.",
      },
      {
        statusCode: response.status,
        cause: error,
      },
    );
  }
}

function createHttpError(
  response: Response,
  responseData: unknown,
): CurrencyClientError {
  if (
    isRecord(responseData) &&
    responseData.success === false &&
    isCurrencyApiError(
      responseData.error,
    )
  ) {
    return new CurrencyClientError(
      responseData.error,
      {
        statusCode: response.status,
      },
    );
  }

  const fallbackError: CurrencyApiError = {
    code:
      response.status === 429
        ? "RATE_LIMITED"
        : response.status === 504
          ? "PROVIDER_TIMEOUT"
          : response.status >= 500
            ? "PROVIDER_ERROR"
            : "INVALID_REQUEST",

    message:
      response.status === 429
        ? "Too many currency requests were made."
        : response.status === 504
          ? "The currency provider took too long to respond."
          : response.status >= 500
            ? "The currency service is temporarily unavailable."
            : "The currency request could not be completed.",

    details:
      "Try the request again after a few moments.",
  };

  return new CurrencyClientError(
    fallbackError,
    {
      statusCode: response.status,
    },
  );
}

function createRequestFailureError(
  error: unknown,
  controller: RequestController,
  timeoutMs: number,
): CurrencyClientError {
  if (error instanceof CurrencyClientError) {
    return error;
  }

  if (controller.didTimeout()) {
    return new CurrencyClientError(
      {
        code: "PROVIDER_TIMEOUT",
        message:
          "The currency request took too long.",
        details:
          `The request was cancelled after ${timeoutMs} milliseconds.`,
      },
      {
        cause: error,
      },
    );
  }

  if (isAbortError(error)) {
    return new CurrencyClientError(
      {
        code: "PROVIDER_ERROR",
        message:
          "The currency request was cancelled.",
        details:
          "A newer request may have replaced this request.",
      },
      {
        cause: error,
      },
    );
  }

  return new CurrencyClientError(
    {
      code: "PROVIDER_ERROR",
      message:
        "Unable to connect to the currency service.",
      details:
        "Check the network connection and try again.",
    },
    {
      cause: error,
    },
  );
}

function validateConversionRequest(
  request: CurrencyConversionRequest,
): void {
  if (
    !Number.isFinite(request.amount) ||
    request.amount <= 0 ||
    request.amount >
      MAX_CONVERSION_AMOUNT
  ) {
    throw new CurrencyClientError({
      code: "INVALID_AMOUNT",
      message:
        "Enter a valid amount greater than zero.",
      details:
        `The amount cannot exceed ${MAX_CONVERSION_AMOUNT}.`,
    });
  }

  if (!request.fromId.trim()) {
    throw new CurrencyClientError({
      code: "INVALID_ASSET",
      message:
        "Select a source currency.",
    });
  }

  if (!request.toId.trim()) {
    throw new CurrencyClientError({
      code: "INVALID_ASSET",
      message:
        "Select a target currency.",
    });
  }

  if (
    !normalizeAssetType(
      request.fromType,
    )
  ) {
    throw new CurrencyClientError({
      code: "INVALID_ASSET",
      message:
        "The source currency type is invalid.",
    });
  }

  if (
    !normalizeAssetType(
      request.toType,
    )
  ) {
    throw new CurrencyClientError({
      code: "INVALID_ASSET",
      message:
        "The target currency type is invalid.",
    });
  }
}

function createConversionUrl(
  request: CurrencyConversionRequest,
): string {
  const searchParams =
    new URLSearchParams();

  searchParams.set(
    "amount",
    String(request.amount),
  );

  searchParams.set(
    "fromId",
    request.fromId.trim(),
  );

  searchParams.set(
    "fromType",
    request.fromType,
  );

  searchParams.set(
    "toId",
    request.toId.trim(),
  );

  searchParams.set(
    "toType",
    request.toType,
  );

  return `/api/currency?${searchParams.toString()}`;
}

function createAssetListUrl(
  request: CurrencyAssetSearchRequest,
): string {
  const searchParams =
    new URLSearchParams();

  const filter =
    normalizeFilterType(request.type);

  const page =
    normalizePositiveInteger(
      request.page,
      DEFAULT_ASSET_PAGE,
    );

  const limit =
    normalizePositiveInteger(
      request.limit,
      DEFAULT_ASSET_LIMIT,
      MAX_ASSET_LIMIT,
    );

  const search =
    request.search?.trim() ?? "";

  searchParams.set("type", filter);
  searchParams.set("page", String(page));
  searchParams.set(
    "limit",
    String(limit),
  );

  if (search) {
    searchParams.set(
      "search",
      search.slice(0, 100),
    );
  }

  return `/api/currency/assets?${searchParams.toString()}`;
}

export function isAbortError(
  error: unknown,
): boolean {
  return (
    error instanceof DOMException &&
    error.name === "AbortError"
  );
}

export function isCurrencyClientError(
  error: unknown,
): error is CurrencyClientError {
  return error instanceof CurrencyClientError;
}

export function getCurrencyClientError(
  error: unknown,
): CurrencyClientError {
  if (error instanceof CurrencyClientError) {
    return error;
  }

  return new CurrencyClientError(
    {
      code: "INTERNAL_ERROR",
      message:
        "An unexpected currency error occurred.",
      details:
        "Try the request again.",
    },
    {
      cause: error,
    },
  );
}

export async function convertCurrency(
  request: CurrencyConversionRequest,
  options: CurrencyClientRequestOptions = {},
): Promise<CurrencyConversionData> {
  validateConversionRequest(request);

  const timeoutMs =
    normalizeTimeoutMs(
      options.timeoutMs,
    );

  const requestController =
    createRequestController(
      options.signal,
      timeoutMs,
    );

  try {
    const response = await fetch(
      createConversionUrl(request),
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal:
          requestController.signal,
      },
    );

    const responseData =
      await readJsonResponse(response);

    if (!response.ok) {
      throw createHttpError(
        response,
        responseData,
      );
    }

    if (
      !isCurrencyConversionResponse(
        responseData,
      )
    ) {
      throw new CurrencyClientError(
        {
          code: "INTERNAL_ERROR",
          message:
            "AM Converter Tools returned an invalid conversion response.",
          details:
            "The response did not match the expected currency data structure.",
        },
        {
          statusCode:
            response.status,
        },
      );
    }

    if (!responseData.success) {
      throw new CurrencyClientError(
        responseData.error,
        {
          statusCode:
            response.status,
        },
      );
    }

    return responseData.data;
  } catch (error) {
    throw createRequestFailureError(
      error,
      requestController,
      timeoutMs,
    );
  } finally {
    requestController.cleanup();
  }
}

export async function loadCurrencyAssets(
  options: LoadCurrencyAssetsOptions = {},
): Promise<CurrencyAssetSearchData> {
    
  const timeoutMs =
    normalizeTimeoutMs(
      options.timeoutMs,
    );

  const requestController =
    createRequestController(
      options.signal,
      timeoutMs,
    );

  const request: CurrencyAssetSearchRequest = {
    search: options.search,
    type: options.type,
    page: options.page,
    limit: options.limit,
  };

  try {
    const response = await fetch(
      createAssetListUrl(request),
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal:
          requestController.signal,
      },
    );

    const responseData =
      await readJsonResponse(response);

    if (!response.ok) {
      throw createHttpError(
        response,
        responseData,
      );
    }

    if (
      !isCurrencyAssetSearchResponse(
        responseData,
      )
    ) {
      throw new CurrencyClientError(
        {
          code: "INTERNAL_ERROR",
          message:
            "AM Converter Tools returned an invalid currency-list response.",
          details:
            "The response did not match the expected asset data structure.",
        },
        {
          statusCode:
            response.status,
        },
      );
    }

    if (!responseData.success) {
      throw new CurrencyClientError(
        responseData.error,
        {
          statusCode:
            response.status,
        },
      );
    }

    return responseData.data;
  } catch (error) {
    throw createRequestFailureError(
      error,
      requestController,
      timeoutMs,
    );
  } finally {
    requestController.cleanup();
  }
}
