"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  convertCurrency,
  getCurrencyClientError,
  loadCurrencyAssets,
} from "@/lib/converter/currency-converter";

import {
  DEFAULT_FROM_ASSET,
  DEFAULT_TO_ASSET,
  getLocalCurrencyAssets,
  mergeProviderAssets,
} from "@/lib/converter/currencies";

import type {
  CurrencyApiError,
  CurrencyAsset,
  CurrencyAssetClientState,
  CurrencyConversionClientState,
} from "@/lib/converter/currency-types";

import CurrencyConversionPanel from "./CurrencyConversionPanel";
import RateInformation from "./RateInformation";

const CONVERSION_DEBOUNCE_MS = 500;
const ASSET_REQUEST_LIMIT = 100;

const AUTO_REFRESH_INTERVAL_MS = 60_000;
const AUTO_REFRESH_INTERVAL_SECONDS =
  AUTO_REFRESH_INTERVAL_MS / 1000;

const INITIAL_ASSETS =
  getLocalCurrencyAssets("all");

const INITIAL_CONVERSION_STATE: CurrencyConversionClientState = {
  status: "idle",
  result: null,
  error: null,
};

const INITIAL_ASSET_STATE: CurrencyAssetClientState = {
  status: "idle",
  assets: INITIAL_ASSETS,
  error: null,
};

function parseConversionAmount(
  amount: string,
): number | null {
  const normalizedAmount = amount.trim();

  if (!normalizedAmount) {
    return null;
  }

  const numericAmount = Number(normalizedAmount);

  if (
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0
  ) {
    return null;
  }

  return numericAmount;
}

function createAmountError(): CurrencyApiError {
  return {
    code: "INVALID_AMOUNT",
    message:
      "Enter a valid conversion amount greater than zero.",
    details:
      "The amount must be a finite positive number.",
  };
}

function createAssetError(
  message: string,
): CurrencyApiError {
  return {
    code: "INVALID_ASSET",
    message,
  };
}

function createAssetRequestError(
  error: unknown,
): CurrencyApiError {
  const clientError =
    getCurrencyClientError(error);

  return {
    code: clientError.code,
    message: clientError.message,
    details: clientError.details,
    retryAfterSeconds:
      clientError.retryAfterSeconds,
  };
}

function createConversionRequestError(
  error: unknown,
): CurrencyApiError {
  const clientError =
    getCurrencyClientError(error);

  return {
    code: clientError.code,
    message: clientError.message,
    details: clientError.details,
    retryAfterSeconds:
      clientError.retryAfterSeconds,
  };
}

function findMatchingAsset(
  assets: CurrencyAsset[],
  selectedAsset: CurrencyAsset,
): CurrencyAsset {
  return (
    assets.find(
      (asset) =>
        asset.type === selectedAsset.type &&
        asset.id.toLowerCase() ===
          selectedAsset.id.toLowerCase(),
    ) ?? selectedAsset
  );
}

export default function CurrencyConverter() {
  const [amount, setAmount] =
    useState("1");

  const [fromAsset, setFromAsset] =
    useState<CurrencyAsset>(
      DEFAULT_FROM_ASSET,
    );

  const [toAsset, setToAsset] =
    useState<CurrencyAsset>(
      DEFAULT_TO_ASSET,
    );

  const [
    conversionState,
    setConversionState,
  ] = useState<CurrencyConversionClientState>(
    INITIAL_CONVERSION_STATE,
  );

  const [
    assetState,
    setAssetState,
  ] = useState<CurrencyAssetClientState>(
    INITIAL_ASSET_STATE,
  );

  const conversionRequestRef =
    useRef<AbortController | null>(null);

  const assetRequestRef =
    useRef<AbortController | null>(null);

  const conversionRequestIdRef =
    useRef(0);

  const performConversion = useCallback(
    async (
      options: {
        preserveResult?: boolean;
      } = {},
    ) => {
      const numericAmount =
        parseConversionAmount(amount);

        if (numericAmount === null) {
  conversionRequestRef.current?.abort();

  const isAmountEmpty =
    amount.trim() === "";

  if (isAmountEmpty) {
    setConversionState({
      status: "idle",
      result: null,
      error: null,
    });

    return;
  }

  setConversionState((currentState) => ({
    status: "error",

    result:
      options.preserveResult
        ? currentState.result
        : null,

    error: createAmountError(),
  }));

  return;
}


      if (!fromAsset?.id) {
        setConversionState({
          status: "error",
          result: null,
          error: createAssetError(
            "Select a source currency.",
          ),
        });

        return;
      }

      if (!toAsset?.id) {
        setConversionState({
          status: "error",
          result: null,
          error: createAssetError(
            "Select a target currency.",
          ),
        });

        return;
      }

      conversionRequestRef.current?.abort();

      const requestController =
        new AbortController();

      conversionRequestRef.current =
        requestController;

      conversionRequestIdRef.current += 1;

      const requestId =
        conversionRequestIdRef.current;

setConversionState((currentState) => {
  const shouldPreserveResult =
    options.preserveResult === true;

  return {
    status:
      shouldPreserveResult &&
      currentState.result
        ? "refreshing"
        : "loading",

    result:
      shouldPreserveResult
        ? currentState.result
        : null,

    error: null,
  };
});

      try {
        const result =
          await convertCurrency(
            {
              amount: numericAmount,

              fromId:
                fromAsset.id,

              fromType:
                fromAsset.type,

              toId:
                toAsset.id,

              toType:
                toAsset.type,
            },
            {
              signal:
                requestController.signal,

              timeoutMs: 20_000,
            },
          );

        if (
          requestController.signal.aborted ||
          requestId !==
            conversionRequestIdRef.current
        ) {
          return;
        }

        setConversionState({
          status: "success",
          result,
          error: null,
        });
      } catch (error) {
        if (
          requestController.signal.aborted ||
          requestId !==
            conversionRequestIdRef.current
        ) {
          return;
        }

        setConversionState(
          (currentState) => ({
            status: "error",

            result:
              options.preserveResult
                ? currentState.result
                : null,

            error:
              createConversionRequestError(
                error,
              ),
          }),
        );
      } finally {
        if (
          conversionRequestRef.current ===
          requestController
        ) {
          conversionRequestRef.current =
            null;
        }
      }
    },
    [
      amount,
      fromAsset,
      toAsset,
    ],
  );

  const loadAssets = useCallback(
    async () => {
      assetRequestRef.current?.abort();

      const requestController =
        new AbortController();

      assetRequestRef.current =
        requestController;

      setAssetState(
        (currentState) => ({
          status:
            currentState.assets.length > 0
              ? "refreshing"
              : "loading",

          assets:
            currentState.assets.length > 0
              ? currentState.assets
              : INITIAL_ASSETS,

          error: null,
        }),
      );

      try {
        const response =
          await loadCurrencyAssets({
            type: "all",
            page: 1,
            limit:
              ASSET_REQUEST_LIMIT,
            signal:
              requestController.signal,
            timeoutMs: 20_000,
          });

        if (
          requestController.signal.aborted
        ) {
          return;
        }

        const mergedAssets =
          mergeProviderAssets(
            response.assets,
          );

        setAssetState({
          status: "success",
          assets: mergedAssets,
          error: response.stale
            ? {
                code:
                  "STALE_DATA_UNAVAILABLE",

                message:
                  "The complete live cryptocurrency list is temporarily unavailable.",

                details:
                  "AM Converter Tools is showing cached or local fallback assets.",
              }
            : null,
        });

        setFromAsset(
          (currentAsset) =>
            findMatchingAsset(
              mergedAssets,
              currentAsset,
            ),
        );

        setToAsset(
          (currentAsset) =>
            findMatchingAsset(
              mergedAssets,
              currentAsset,
            ),
        );
      } catch (error) {
        if (
          requestController.signal.aborted
        ) {
          return;
        }

        setAssetState({
          status: "error",
          assets: INITIAL_ASSETS,
          error:
            createAssetRequestError(
              error,
            ),
        });
      } finally {
        if (
          assetRequestRef.current ===
          requestController
        ) {
          assetRequestRef.current =
            null;
        }
      }
    },
    [],
  );

  useEffect(() => {
    void loadAssets();

    return () => {
      assetRequestRef.current?.abort();
    };
  }, [loadAssets]);

  useEffect(() => {
    const conversionTimer =
      window.setTimeout(() => {
        void performConversion();
      }, CONVERSION_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(
        conversionTimer,
      );
    };
  }, [performConversion]);

  useEffect(() => {
  const canRefreshAutomatically = () => {
    const hasValidAmount =
      parseConversionAmount(amount) !== null;

    const pageIsVisible =
      document.visibilityState === "visible";

    const browserIsOnline =
      navigator.onLine;

    return (
      hasValidAmount &&
      pageIsVisible &&
      browserIsOnline &&
      Boolean(fromAsset.id) &&
      Boolean(toAsset.id)
    );
  };

  const refreshLatestRate = () => {
    if (!canRefreshAutomatically()) {
      return;
    }

    void performConversion({
      preserveResult: true,
    });
  };

  const intervalId = window.setInterval(
    refreshLatestRate,
    AUTO_REFRESH_INTERVAL_MS,
  );

  const handleVisibilityChange = () => {
    if (
      document.visibilityState ===
      "visible"
    ) {
      refreshLatestRate();
    }
  };

  const handleOnline = () => {
    refreshLatestRate();
  };

  document.addEventListener(
    "visibilitychange",
    handleVisibilityChange,
  );

  window.addEventListener(
    "online",
    handleOnline,
  );

  return () => {
    window.clearInterval(intervalId);

    document.removeEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    window.removeEventListener(
      "online",
      handleOnline,
    );
  };
}, [
  amount,
  fromAsset.id,
  toAsset.id,
  performConversion,
]);

  useEffect(() => {
    return () => {
        conversionRequestRef.current?.abort();
  };
}, []);

  const handleAmountChange = (
    nextAmount: string,
  ) => {
    setAmount(nextAmount);
  };

  const handleFromAssetChange = (
    nextAsset: CurrencyAsset,
  ) => {
    setFromAsset(nextAsset);
  };

  const handleToAssetChange = (
    nextAsset: CurrencyAsset,
  ) => {
    setToAsset(nextAsset);
  };

  const handleSwapAssets = () => {
    conversionRequestRef.current?.abort();

    setFromAsset(toAsset);
    setToAsset(fromAsset);
  };

  const handleRefresh = () => {
    void performConversion({
      preserveResult: true,
    });
  };

  const convertedAmount =
    conversionState.result
      ?.convertedAmount ?? null;

  const conversionError =
    conversionState.error?.details
      ? `${conversionState.error.message} ${conversionState.error.details}`
      : conversionState.error
        ?.message ?? "";

  const assetListError =
    assetState.error?.details
      ? `${assetState.error.message} ${assetState.error.details}`
      : assetState.error
        ?.message ?? "";

  const isAssetListLoading =
    assetState.status === "loading";

  const isRateLoading =
    conversionState.status ===
      "loading";

  const isRateRefreshing =
    conversionState.status ===
      "refreshing";

  return (
    <div className="space-y-6">
      <CurrencyConversionPanel
        amount={amount}
        fromAsset={fromAsset}
        toAsset={toAsset}
        assets={assetState.assets}
        convertedAmount={
          convertedAmount
        }
        status={
          conversionState.status
        }
        conversionError={
          conversionError
        }
        assetListError={
          assetListError
        }
        isAssetListLoading={
          isAssetListLoading
        }
        onAmountChange={
          handleAmountChange
        }
        onFromAssetChange={
          handleFromAssetChange
        }
        onToAssetChange={
          handleToAssetChange
        }
        onSwapAssets={
          handleSwapAssets
        }
      />

      <RateInformation
        fromAsset={
          conversionState.result
            ?.from ?? fromAsset
        }
        toAsset={
          conversionState.result
            ?.to ?? toAsset
        }
        market={
          conversionState.result
            ?.market ?? null
        }
        cached={
          conversionState.result
            ?.cached ?? false
        }
        stale={
          conversionState.result
            ?.stale ?? false
        }
        ageSeconds={
          conversionState.result
            ?.ageSeconds ?? 0
        }
        warning={
          conversionState.result
            ?.warning
        }
        autoRefreshEnabled
        refreshIntervalSeconds={
            AUTO_REFRESH_INTERVAL_SECONDS
        }
        isLoading={
          isRateLoading
        }
        isRefreshing={
          isRateRefreshing
        }
        onRefresh={
          handleRefresh
        }
      />

      {assetState.error && (
        <aside
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="text-lg"
            >
              ⚠️
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-amber-950">
                Limited currency list
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-900">
                {assetListError}
              </p>

              <button
                type="button"
                onClick={() => {
                  void loadAssets();
                }}
                disabled={
                  assetState.status ===
                    "loading" ||
                  assetState.status ===
                    "refreshing"
                }
                className="mt-3 inline-flex min-h-9 items-center justify-center rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {assetState.status ===
                "refreshing"
                  ? "Reloading..."
                  : "Reload currency list"}
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
