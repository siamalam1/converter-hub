import "server-only";

import {
  CurrencyProviderError,
  type CurrencyProviderRequestOptions,
  type FiatProviderRateResult,
} from "@/lib/converter/currency-types";

const PROVIDER_NAME = "ExchangeRate-API";

const DEFAULT_API_BASE_URL =
  "https://v6.exchangerate-api.com/v6";

const ALLOWED_API_HOSTNAMES = new Set([
  "v6.exchangerate-api.com",
]);

const REQUIRED_API_PATHNAME = "/v6";

const DEFAULT_TIMEOUT_MS = 10_000;

const MIN_TIMEOUT_MS = 1_000;
const MAX_TIMEOUT_MS = 30_000;

type ExchangeRateApiSuccessResponse = {
  result: "success";
  documentation?: string;
  terms_of_use?: string;
  time_last_update_unix: number;
  time_last_update_utc?: string;
  time_next_update_unix?: number;
  time_next_update_utc?: string;
  base_code: string;
  target_code: string;
  conversion_rate: number;
  conversion_result?: number;
};

function getRequiredEnvironmentVariable(
  name: string,
): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new CurrencyProviderError(
      `The ${PROVIDER_NAME} API key is not configured.`,
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  return value;
}

function getApiBaseUrl(): string {
  const configuredUrl =
    process.env.EXCHANGE_RATE_API_BASE_URL?.trim();

  const baseUrl =
    configuredUrl || DEFAULT_API_BASE_URL;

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
    process.env.FIAT_PROVIDER_TIMEOUT_MS,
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

function normalizeFiatCode(code: string): string {
  return code.trim().toUpperCase();
}

function validateFiatCode(
  code: string,
  fieldName: "base" | "target",
): string {
  const normalizedCode = normalizeFiatCode(code);

  if (!/^[A-Z]{3}$/.test(normalizedCode)) {
    throw new CurrencyProviderError(
      `The ${fieldName} currency code must contain exactly three letters.`,
      "INVALID_ASSET",
      {
        provider: PROVIDER_NAME,
      },
    );
  }

  return normalizedCode;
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

function isSuccessResponse(
  value: unknown,
): value is ExchangeRateApiSuccessResponse {
  if (!isRecord(value)) {
    return false;
  }

  return (
    value.result === "success" &&
    typeof value.time_last_update_unix === "number" &&
    Number.isFinite(value.time_last_update_unix) &&
    typeof value.base_code === "string" &&
    typeof value.target_code === "string" &&
    typeof value.conversion_rate === "number" &&
    Number.isFinite(value.conversion_rate) &&
    value.conversion_rate > 0
  );
}

function getProviderErrorType(
  value: unknown,
): string | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const errorType = value["error-type"];

  return typeof errorType === "string"
    ? errorType
    : undefined;
}

function getRetryAfterSeconds(
  response: Response,
): number | undefined {
  const retryAfterHeader =
    response.headers.get("retry-after");

  if (!retryAfterHeader) {
    return undefined;
  }

  const numericRetryAfter = Number(retryAfterHeader);

  if (
    Number.isFinite(numericRetryAfter) &&
    numericRetryAfter >= 0
  ) {
    return Math.ceil(numericRetryAfter);
  }

  const retryDate = new Date(
    retryAfterHeader,
  ).getTime();

  if (!Number.isFinite(retryDate)) {
    return undefined;
  }

  return Math.max(
    0,
    Math.ceil((retryDate - Date.now()) / 1000),
  );
}

function createProviderResponseError(
  errorType: string | undefined,
  statusCode?: number,
  retryAfterSeconds?: number,
): CurrencyProviderError {
  switch (errorType) {
    case "unsupported-code":
      return new CurrencyProviderError(
        "One or both selected fiat currencies are not supported by the rate provider.",
        "INVALID_ASSET",
        {
          provider: PROVIDER_NAME,
          statusCode,
        },
      );

    case "malformed-request":
      return new CurrencyProviderError(
        "The fiat exchange-rate provider rejected the request format.",
        "INVALID_REQUEST",
        {
          provider: PROVIDER_NAME,
          statusCode,
        },
      );

    case "invalid-key":
      return new CurrencyProviderError(
        "The configured fiat provider API key is invalid.",
        "PROVIDER_ERROR",
        {
          provider: PROVIDER_NAME,
          statusCode,
        },
      );

    case "inactive-account":
      return new CurrencyProviderError(
        "The fiat provider account is currently inactive.",
        "PROVIDER_ERROR",
        {
          provider: PROVIDER_NAME,
          statusCode,
        },
      );

    case "quota-reached":
      return new CurrencyProviderError(
        "The fiat exchange-rate request quota has been reached.",
        "RATE_LIMITED",
        {
          provider: PROVIDER_NAME,
          statusCode,
          retryAfterSeconds,
        },
      );

    default:
      if (statusCode === 429) {
        return new CurrencyProviderError(
          "The fiat exchange-rate provider is temporarily rate limiting requests.",
          "RATE_LIMITED",
          {
            provider: PROVIDER_NAME,
            statusCode,
            retryAfterSeconds,
          },
        );
      }

      return new CurrencyProviderError(
        "The fiat exchange-rate provider returned an unexpected error.",
        "PROVIDER_ERROR",
        {
          provider: PROVIDER_NAME,
          statusCode,
        },
      );
  }
}

function createRequestController(
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
): {
  signal: AbortSignal;
  cleanup: () => void;
  didTimeout: () => boolean;
} {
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
        `The ${PROVIDER_NAME} request timed out.`,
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
      "The fiat exchange-rate provider returned an invalid response.",
      "PROVIDER_ERROR",
      {
        provider: PROVIDER_NAME,
        statusCode: response.status,
        cause: error,
      },
    );
  }
}

function createUpdatedAtTimestamp(
  unixTimestamp: number,
): string {
  const timestampMilliseconds =
    unixTimestamp * 1000;

  const date = new Date(timestampMilliseconds);

  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }

  return date.toISOString();
}

function createSameCurrencyResult(
  currencyCode: string,
): FiatProviderRateResult {
  return {
    baseCode: currencyCode,
    targetCode: currencyCode,
    rate: 1,
    previousRate: 1,
    updatedAt: new Date().toISOString(),
    source: "AM Converter Tools identity rate",
  };
}

export async function fetchFiatRate(
  baseCurrencyCode: string,
  targetCurrencyCode: string,
  options: CurrencyProviderRequestOptions = {},
): Promise<FiatProviderRateResult> {
  const baseCode = validateFiatCode(
    baseCurrencyCode,
    "base",
  );

  const targetCode = validateFiatCode(
    targetCurrencyCode,
    "target",
  );

  if (baseCode === targetCode) {
    return createSameCurrencyResult(baseCode);
  }

  const apiKey = getRequiredEnvironmentVariable(
    "EXCHANGE_RATE_API_KEY",
  );

  const apiBaseUrl = getApiBaseUrl();

  const timeoutMs = getConfiguredTimeoutMs(
    options.timeoutMs,
  );

  const requestController = createRequestController(
    options.signal,
    timeoutMs,
  );

  const requestUrl =
    `${apiBaseUrl}/${encodeURIComponent(apiKey)}` +
    `/pair/${encodeURIComponent(baseCode)}` +
    `/${encodeURIComponent(targetCode)}`;

  try {
    const response = await fetch(requestUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      redirect: "error",
      signal: requestController.signal,
    });

    const responseData = await readJsonResponse(response);

    if (!response.ok) {
      throw createProviderResponseError(
        getProviderErrorType(responseData),
        response.status,
        getRetryAfterSeconds(response),
      );
    }

    if (!isSuccessResponse(responseData)) {
      throw createProviderResponseError(
        getProviderErrorType(responseData),
        response.status,
        getRetryAfterSeconds(response),
      );
    }

    const responseBaseCode =
      normalizeFiatCode(responseData.base_code);

    const responseTargetCode =
      normalizeFiatCode(responseData.target_code);

    if (
      responseBaseCode !== baseCode ||
      responseTargetCode !== targetCode
    ) {
      throw new CurrencyProviderError(
        "The fiat provider returned a rate for an unexpected currency pair.",
        "PROVIDER_ERROR",
        {
          provider: PROVIDER_NAME,
          statusCode: response.status,
        },
      );
    }

    return {
      baseCode: responseBaseCode,
      targetCode: responseTargetCode,
      rate: responseData.conversion_rate,

      /*
       * The Pair endpoint returns the current rate but does not return
       * the previous-day rate in this response. A historical comparison
       * or stored snapshot will be connected in a later API step.
       */
      previousRate: null,

      updatedAt: createUpdatedAtTimestamp(
        responseData.time_last_update_unix,
      ),

      source: PROVIDER_NAME,
    };
  } catch (error) {
    if (error instanceof CurrencyProviderError) {
      throw error;
    }

    if (
      error instanceof DOMException &&
      error.name === "AbortError"
    ) {
      if (requestController.didTimeout()) {
        throw new CurrencyProviderError(
          `The fiat exchange-rate provider did not respond within ${timeoutMs} milliseconds.`,
          "PROVIDER_TIMEOUT",
          {
            provider: PROVIDER_NAME,
            cause: error,
          },
        );
      }

      throw new CurrencyProviderError(
        "The fiat exchange-rate request was cancelled.",
        "PROVIDER_ERROR",
        {
          provider: PROVIDER_NAME,
          cause: error,
        },
      );
    }

    if (requestController.didTimeout()) {
      throw new CurrencyProviderError(
        `The fiat exchange-rate provider did not respond within ${timeoutMs} milliseconds.`,
        "PROVIDER_TIMEOUT",
        {
          provider: PROVIDER_NAME,
          cause: error,
        },
      );
    }

    throw new CurrencyProviderError(
      "Unable to connect to the fiat exchange-rate provider.",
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
