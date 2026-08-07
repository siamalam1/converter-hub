"use client";

import { useEffect, useState } from "react";

import type {
  CurrencyAsset,
  CurrencyRateSnapshot,
} from "@/lib/converter/currency-types";

import MarketChangeBadge from "./MarketChangeBadge";
import StaleDataWarning from "./StaleDataWarning";

type RateInformationProps = {
  fromAsset: CurrencyAsset;
  toAsset: CurrencyAsset;
  market: CurrencyRateSnapshot | null;
  cached?: boolean;
  stale?: boolean;
  ageSeconds?: number;
  warning?: string;
  autoRefreshEnabled?: boolean;
  refreshIntervalSeconds?: number;
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
};

function formatRateValue(value: number): string {
  if (!Number.isFinite(value)) {
    return "Unavailable";
  }

  if (value === 0 || Object.is(value, -0)) {
    return "0";
  }

  const absoluteValue = Math.abs(value);

  if (
    absoluteValue >= 1_000_000_000_000 ||
    absoluteValue < 0.00000001
  ) {
    return value.toExponential(8);
  }

  if (absoluteValue < 0.0001) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 12,
    }).format(value);
  }

  if (absoluteValue < 1) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 10,
    }).format(value);
  }

  return new Intl.NumberFormat("en-US", {
    maximumSignificantDigits: 12,
  }).format(value);
}

function formatExactUpdateTime(timestamp: string): string {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "Update time unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(date);
}

function formatRelativeUpdateTime(
  timestamp: string,
  currentTime: number,
): string {
  const updatedTime = new Date(timestamp).getTime();

  if (!Number.isFinite(updatedTime)) {
    return "Update time unavailable";
  }

  const differenceSeconds = Math.max(
    0,
    Math.floor((currentTime - updatedTime) / 1000),
  );

  if (differenceSeconds < 10) {
    return "Updated just now";
  }

  if (differenceSeconds < 60) {
    return `Updated ${differenceSeconds} seconds ago`;
  }

  const differenceMinutes = Math.floor(
    differenceSeconds / 60,
  );

  if (differenceMinutes < 60) {
    return `Updated ${differenceMinutes} minute${
      differenceMinutes === 1 ? "" : "s"
    } ago`;
  }

  const differenceHours = Math.floor(
    differenceMinutes / 60,
  );

  if (differenceHours < 24) {
    return `Updated ${differenceHours} hour${
      differenceHours === 1 ? "" : "s"
    } ago`;
  }

  const differenceDays = Math.floor(
    differenceHours / 24,
  );

  return `Updated ${differenceDays} day${
    differenceDays === 1 ? "" : "s"
  } ago`;
}

function RateInformationSkeleton() {
  return (
    <section
      role="status"
      aria-label="Loading exchange-rate information"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <span className="sr-only">
        Loading exchange-rate information
      </span>

      <div className="animate-pulse">
        <div className="h-4 w-36 rounded bg-gray-200" />
        <div className="mt-4 h-9 w-64 max-w-full rounded bg-gray-200" />

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="h-9 w-28 rounded-full bg-gray-200" />
          <div className="h-9 w-36 rounded-full bg-gray-100" />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="h-20 rounded-xl bg-gray-100" />
          <div className="h-20 rounded-xl bg-gray-100" />
        </div>
      </div>
    </section>
  );
}

export default function RateInformation({
  fromAsset,
  toAsset,
  market,
  cached = false,
  stale = false,
  ageSeconds = 0,
  warning,
  autoRefreshEnabled = true,
  refreshIntervalSeconds = 60,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
}: RateInformationProps) {
  const [currentTime, setCurrentTime] = useState(
    () => Date.now(),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 30_000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  if (isLoading && !market) {
    return <RateInformationSkeleton />;
  }

  if (!market) {
    return (
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Exchange-rate information
        </h2>

        <div className="mt-5 flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 text-center">
          <span
            aria-hidden="true"
            className="text-3xl"
          >
            📊
          </span>

          <p className="mt-3 text-sm font-semibold text-gray-800">
            Rate information will appear here
          </p>

          <p className="mt-1 max-w-md text-sm leading-6 text-gray-600">
            Enter an amount and select two supported currencies to load
            the latest available market rate.
          </p>
        </div>
      </section>
    );
  }

  const formattedRate = formatRateValue(market.rate);

  const relativeUpdateTime = formatRelativeUpdateTime(
    market.updatedAt,
    currentTime,
  );

  const exactUpdateTime = formatExactUpdateTime(
    market.updatedAt,
  );

  return (
    <section
      aria-labelledby="currency-rate-information-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Current market rate
          </p>

          <h2
            id="currency-rate-information-heading"
            className="mt-1 text-lg font-semibold text-gray-900"
          >
            {fromAsset.code} to {toAsset.code}
          </h2>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh currency market rate"
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className={`h-4 w-4 ${
                isRefreshing ? "animate-spin" : ""
              }`}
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

            {isRefreshing ? "Refreshing..." : "Refresh rate"}
          </button>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-5">
        <p className="text-sm font-medium text-blue-800">
          1 {fromAsset.code} equals
        </p>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <p className="min-w-0 break-all text-3xl font-bold tracking-tight text-blue-950 sm:text-4xl">
            {formattedRate}
          </p>

          <p className="text-lg font-semibold text-blue-800">
            {toAsset.code}
          </p>
        </div>

        <div className="mt-4">
          <MarketChangeBadge
            direction={market.direction}
            changePercentage={market.changePercentage}
            change={market.change}
            comparisonPeriod={market.comparisonPeriod}
            showAbsoluteChange
            isLoading={isRefreshing}
          />
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Last updated
          </dt>

          <dd
            title={exactUpdateTime}
            className="mt-2 text-sm font-semibold text-gray-900"
          >
            {relativeUpdateTime}
          </dd>

          <dd className="mt-1 text-xs text-gray-500">
            {exactUpdateTime}
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Data source
          </dt>

          <dd className="mt-2 break-words text-sm font-semibold text-gray-900">
            {market.source}
          </dd>

          <dd className="mt-1 text-xs text-gray-500">
            {cached
              ? "Served from AM Converter Tools cache"
              : "Retrieved from the market provider"}
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Market comparison
          </dt>

          <dd className="mt-2 text-sm font-semibold text-gray-900">
            {market.comparisonPeriod === "24h"
              ? "Last 24 hours"
              : market.comparisonPeriod === "1d"
                ? "Previous day"
                : "Latest available period"}
          </dd>

          <dd className="mt-1 text-xs text-gray-500">
            Movement applies to the selected currency pair.
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Automatic refresh
          </dt>

          <dd className="mt-2 text-sm font-semibold text-gray-900">
            {autoRefreshEnabled
              ? `Every ${refreshIntervalSeconds} seconds`
              : "Disabled"}
          </dd>

          <dd className="mt-1 text-xs text-gray-500">
            Automatic requests may pause while the browser tab is
            hidden.
          </dd>
        </div>
      </dl>

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <p className="text-xs leading-5 text-gray-600">
          Displayed rates are provider-supplied market estimates.
          Banks, exchanges, cards, wallets, and payment services may
          apply different rates, spreads, or fees.
        </p>
      </div>

      <div className="mt-5">
        <StaleDataWarning
          isStale={stale}
          ageSeconds={ageSeconds}
          warning={warning}
          isRefreshing={isRefreshing}
          onRefresh={onRefresh}
        />
      </div>
    </section>
  );
}
