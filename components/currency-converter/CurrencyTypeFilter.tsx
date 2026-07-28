"use client";

import type { CurrencyFilterType } from "@/lib/converter/currency-types";

type CurrencyTypeFilterProps = {
  selectedFilter: CurrencyFilterType;
  onFilterChange: (filter: CurrencyFilterType) => void;
  counts?: Partial<Record<CurrencyFilterType, number>>;
  disabled?: boolean;
  compact?: boolean;
};

type FilterOption = {
  value: CurrencyFilterType;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
};

const FILTER_OPTIONS: FilterOption[] = [
  {
    value: "all",
    label: "All currencies",
    shortLabel: "All",
    icon: "🌐",
    description: "Fiat, crypto, and precious metals",
  },
  {
    value: "fiat",
    label: "Fiat currencies",
    shortLabel: "Fiat",
    icon: "💵",
    description: "Government-issued currencies",
  },
  {
    value: "crypto",
    label: "Cryptocurrencies",
    shortLabel: "Crypto",
    icon: "₿",
    description: "Coins, tokens, and stablecoins",
  },
  {
    value: "metal",
    label: "Precious metals",
    shortLabel: "Metals",
    icon: "🪙",
    description: "Gold, silver, platinum, and palladium",
  },
];

export default function CurrencyTypeFilter({
  selectedFilter,
  onFilterChange,
  counts,
  disabled = false,
  compact = false,
}: CurrencyTypeFilterProps) {
  if (compact) {
    return (
      <div
        role="tablist"
        aria-label="Filter currency types"
        className="flex max-w-full gap-2 overflow-x-auto pb-1"
      >
        {FILTER_OPTIONS.map((option) => {
          const isSelected =
            selectedFilter === option.value;

          const count = counts?.[option.value];

          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() =>
                onFilterChange(option.value)
              }
              disabled={disabled}
              className={`inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              <span aria-hidden="true">
                {option.icon}
              </span>

              <span>{option.shortLabel}</span>

              {typeof count === "number" && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="currency-type-filter-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="currency-type-filter-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Currency type
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Filter the available assets by currency category.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Filter available currencies"
        className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {FILTER_OPTIONS.map((option) => {
          const isSelected =
            selectedFilter === option.value;

          const count = counts?.[option.value];

          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() =>
                onFilterChange(option.value)
              }
              disabled={disabled}
              className={`rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected
                  ? "border-blue-600 bg-blue-50 shadow-sm"
                  : "border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl ${
                    isSelected
                      ? "bg-white"
                      : "bg-gray-100"
                  }`}
                >
                  {option.icon}
                </span>

                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-blue-600 bg-blue-600"
                      : "border-gray-300 bg-white"
                  }`}
                >
                  {isSelected && (
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      className="h-3.5 w-3.5 text-white"
                    >
                      <path
                        d="M5 10.5L8.2 13.5L15 6.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <h3
                  className={`text-sm font-semibold ${
                    isSelected
                      ? "text-blue-700"
                      : "text-gray-900"
                  }`}
                >
                  {option.label}
                </h3>

                {typeof count === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isSelected
                        ? "bg-blue-100 text-blue-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}