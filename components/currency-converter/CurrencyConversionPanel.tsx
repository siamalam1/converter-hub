"use client";

import { useEffect, useState } from "react";

import type {
  CurrencyAsset,
  CurrencyFetchStatus,
} from "@/lib/converter/currency-types";

import CurrencySelector from "./CurrencySelector";

type CurrencyConversionPanelProps = {
  amount: string;
  fromAsset: CurrencyAsset;
  toAsset: CurrencyAsset;
  assets: CurrencyAsset[];
  convertedAmount: number | null;
  status: CurrencyFetchStatus;
  conversionError?: string;
  assetListError?: string;
  isAssetListLoading?: boolean;
  onAmountChange: (amount: string) => void;
  onFromAssetChange: (asset: CurrencyAsset) => void;
  onToAssetChange: (asset: CurrencyAsset) => void;
  onSwapAssets: () => void;
};

type CopyStatus = "idle" | "copied" | "failed";

function formatConvertedAmount(
  value: number,
  asset: CurrencyAsset,
): string {
  if (!Number.isFinite(value)) {
    return "";
  }

  if (value === 0 || Object.is(value, -0)) {
    return "0";
  }

  const absoluteValue = Math.abs(value);

  if (
    absoluteValue >= 1_000_000_000_000_000 ||
    absoluteValue < 0.000000000001
  ) {
    return value.toExponential(10);
  }

  if (asset.type === "crypto") {
    if (absoluteValue < 0.000001) {
      return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 12,
        useGrouping: true,
      }).format(value);
    }

    if (absoluteValue < 1) {
      return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 10,
        useGrouping: true,
      }).format(value);
    }

    return new Intl.NumberFormat("en-US", {
      maximumSignificantDigits: 12,
      useGrouping: true,
    }).format(value);
  }

  if (asset.type === "metal") {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
      useGrouping: true,
    }).format(value);
  }

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
    useGrouping: true,
  }).format(value);
}

function getAssetDisplayPrefix(
  asset: CurrencyAsset,
): string {
  if (
    asset.symbol &&
    asset.symbol.length <= 3 &&
    asset.type === "fiat"
  ) {
    return asset.symbol;
  }

  return "";
}

function getAccessibleResult(
  formattedAmount: string,
  asset: CurrencyAsset,
): string {
  return `${formattedAmount} ${asset.code}`;
}

export default function CurrencyConversionPanel({
  amount,
  fromAsset,
  toAsset,
  assets,
  convertedAmount,
  status,
  conversionError = "",
  assetListError = "",
  isAssetListLoading = false,
  onAmountChange,
  onFromAssetChange,
  onToAssetChange,
  onSwapAssets,
}: CurrencyConversionPanelProps) {
  const [copyStatus, setCopyStatus] =
    useState<CopyStatus>("idle");

  const isLoading = status === "loading";
  const isRefreshing = status === "refreshing";
  const isBusy = isLoading || isRefreshing;

  const hasResult =
    convertedAmount !== null &&
    Number.isFinite(convertedAmount) &&
    !conversionError;

  const formattedResult = hasResult
    ? formatConvertedAmount(convertedAmount, toAsset)
    : "";

  const resultPrefix = getAssetDisplayPrefix(toAsset);

  useEffect(() => {
    if (copyStatus === "idle") {
      return;
    }

    const timer = window.setTimeout(() => {
      setCopyStatus("idle");
    }, 1800);

    return () => {
      window.clearTimeout(timer);
    };
  }, [copyStatus]);

  const handleCopyResult = async () => {
    if (!hasResult) {
      return;
    }

    const copyText = getAccessibleResult(
      formattedResult,
      toAsset,
    );

    try {
      await navigator.clipboard.writeText(copyText);
      setCopyStatus("copied");
    } catch (error) {
      console.error(
        "Unable to copy currency conversion result:",
        error,
      );

      setCopyStatus("failed");
    }
  };

  return (
    <section
      aria-labelledby="currency-conversion-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="currency-conversion-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Convert currencies
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Enter an amount and select any supported fiat currency,
          cryptocurrency, or precious metal pair.
        </p>
      </div>

      <div className="mt-6">
        <label
          htmlFor="currency-converter-amount"
          className="text-sm font-semibold text-gray-900"
        >
          Amount
        </label>

        <div className="mt-2 flex overflow-hidden rounded-xl border border-gray-300 bg-white transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
          <span className="flex min-w-14 items-center justify-center border-r border-gray-300 bg-gray-50 px-3 text-sm font-bold text-gray-700">
            {fromAsset.symbol || fromAsset.code}
          </span>

          <input
            id="currency-converter-amount"
            type="number"
            inputMode="decimal"
            value={amount}
            onChange={(event) =>
              onAmountChange(event.target.value)
            }
            min="0"
            step="any"
            disabled={isLoading}
            placeholder="Enter an amount"
            autoComplete="off"
            className="min-h-14 min-w-0 flex-1 border-0 bg-transparent px-4 py-3 text-lg font-semibold text-gray-950 outline-none placeholder:text-base placeholder:font-normal placeholder:text-gray-400 disabled:cursor-not-allowed disabled:bg-gray-100"
          />

          <span className="flex items-center border-l border-gray-300 bg-gray-50 px-4 text-sm font-bold text-gray-700">
            {fromAsset.code}
          </span>
        </div>

        <p className="mt-2 text-xs leading-5 text-gray-500">
          Enter a value greater than zero. Market conversions use the
          latest available provider rate.
        </p>
      </div>

      <div className="mt-6 grid items-end gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <CurrencySelector
          label="From currency"
          side="from"
          selectedAsset={fromAsset}
          excludedAsset={toAsset}
          assets={assets}
          isLoading={isAssetListLoading}
          error={assetListError}
          disabled={isLoading}
          onChange={onFromAssetChange}
        />

        <div className="flex justify-center lg:pb-2">
          <button
            type="button"
            onClick={onSwapAssets}
            disabled={isBusy}
            aria-label={`Swap ${fromAsset.code} and ${toAsset.code}`}
            title="Swap currencies"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 shadow-sm transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5 rotate-90 lg:rotate-0"
            >
              <path
                d="M7 7H19M19 7L16 4M19 7L16 10"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                d="M17 17H5M5 17L8 14M5 17L8 20"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <CurrencySelector
          label="To currency"
          side="to"
          selectedAsset={toAsset}
          excludedAsset={fromAsset}
          assets={assets}
          isLoading={isAssetListLoading}
          error={assetListError}
          disabled={isLoading}
          onChange={onToAssetChange}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-blue-800">
              Converted amount
            </p>

            <div
              aria-live="polite"
              aria-atomic="true"
              className="mt-2 min-h-12"
            >
              {isLoading ? (
                <div
                  role="status"
                  className="space-y-2"
                >
                  <span className="sr-only">
                    Loading converted amount
                  </span>

                  <div className="h-9 w-72 max-w-full animate-pulse rounded-lg bg-blue-200" />
                  <div className="h-4 w-40 animate-pulse rounded bg-blue-100" />
                </div>
              ) : conversionError ? (
                <div>
                  <p className="text-base font-semibold text-red-700">
                    Conversion unavailable
                  </p>

                  <p className="mt-1 text-sm leading-6 text-red-700">
                    {conversionError}
                  </p>
                </div>
              ) : hasResult ? (
                <>
                  <p className="break-all text-3xl font-bold tracking-tight text-blue-950 sm:text-4xl">
                    {resultPrefix && (
                      <span className="mr-1">
                        {resultPrefix}
                      </span>
                    )}

                    {formattedResult}
                  </p>

                  <p className="mt-2 text-sm font-semibold text-blue-800">
                    {toAsset.code} · {toAsset.name}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xl font-semibold text-blue-900">
                    Result will appear here
                  </p>

                  <p className="mt-1 text-sm leading-6 text-blue-800">
                    Enter a valid amount and select two supported
                    currencies.
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyResult}
            disabled={!hasResult || isBusy}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <rect
                x="8"
                y="8"
                width="11"
                height="11"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.8"
              />

              <path
                d="M16 8V6C16 4.89543 15.1046 4 14 4H6C4.89543 4 4 4.89543 4 6V14C4 15.1046 4.89543 16 6 16H8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>

            {copyStatus === "copied"
              ? "Copied!"
              : copyStatus === "failed"
                ? "Copy failed"
                : "Copy result"}
          </button>
        </div>

        {isRefreshing && hasResult && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 border-t border-blue-200 pt-4 text-sm font-medium text-blue-800"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-4 w-4 animate-spin"
            >
              <path
                d="M20 11A8 8 0 1 0 18.2 16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              <path
                d="M20 5V11H14"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            Refreshing the market rate…
          </div>
        )}
      </div>

      {hasResult && (
        <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
          <p className="break-words text-sm leading-6 text-green-900">
            <span className="font-semibold">
              {amount} {fromAsset.code}
            </span>{" "}
            equals approximately{" "}
            <span className="font-semibold">
              {formattedResult} {toAsset.code}
            </span>
            .
          </p>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <p className="text-xs leading-5 text-gray-600">
          Market rates are indicative estimates. Trading platforms,
          banks, card issuers, wallets, and payment providers may include
          different spreads, commissions, or transaction fees.
        </p>
      </div>
    </section>
  );
}