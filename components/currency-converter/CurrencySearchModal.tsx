"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  getLocalCurrencyAssets,
  searchCurrencyAssets,
  sortCurrencyAssets,
} from "@/lib/converter/currencies";

import type {
  CurrencyAsset,
  CurrencyFilterType,
  CurrencySelectorSide,
} from "@/lib/converter/currency-types";

import CurrencyTypeFilter from "./CurrencyTypeFilter";

type CurrencySearchModalProps = {
  isOpen: boolean;
  side: CurrencySelectorSide;
  assets?: CurrencyAsset[];
  selectedAsset?: CurrencyAsset | null;
  excludedAsset?: CurrencyAsset | null;
  isLoading?: boolean;
  error?: string;
  onSelect: (asset: CurrencyAsset) => void;
  onClose: () => void;
};

type AssetIconProps = {
  asset: CurrencyAsset;
};

function AssetIcon({ asset }: AssetIconProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (
    asset.type === "crypto" &&
    asset.iconUrl &&
    !imageFailed
  ) {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white">
        {/* Remote provider images use native img to avoid requiring
            Next.js remotePatterns configuration at this stage. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset.iconUrl}
          alt=""
          width={40}
          height={40}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  if (asset.flag) {
    return (
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-2xl"
      >
        {asset.flag}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700"
    >
      {asset.symbol || asset.code.slice(0, 2)}
    </span>
  );
}

function createAssetKey(asset: CurrencyAsset): string {
  return `${asset.type}:${asset.id}`.toLowerCase();
}

export default function CurrencySearchModal({
  isOpen,
  side,
  assets,
  selectedAsset = null,
  excludedAsset = null,
  isLoading = false,
  error = "",
  onSelect,
  onClose,
}: CurrencySearchModalProps) {
  const [filter, setFilter] =
    useState<CurrencyFilterType>("all");

  const [searchQuery, setSearchQuery] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const availableAssets = useMemo(() => {
    const sourceAssets =
      assets && assets.length > 0
        ? assets
        : getLocalCurrencyAssets("all");

    const activeAssets = sourceAssets.filter(
      (asset) => asset.isActive !== false,
    );

    return sortCurrencyAssets(activeAssets);
  }, [assets]);

  const counts = useMemo<
    Partial<Record<CurrencyFilterType, number>>
  >(() => {
    return {
      all: availableAssets.length,
      fiat: availableAssets.filter(
        (asset) => asset.type === "fiat",
      ).length,
      crypto: availableAssets.filter(
        (asset) => asset.type === "crypto",
      ).length,
      metal: availableAssets.filter(
        (asset) => asset.type === "metal",
      ).length,
    };
  }, [availableAssets]);

  const filteredAssets = useMemo(() => {
    const typeFilteredAssets =
      filter === "all"
        ? availableAssets
        : availableAssets.filter(
            (asset) => asset.type === filter,
          );

    return searchCurrencyAssets(
      typeFilteredAssets,
      searchQuery,
    );
  }, [availableAssets, filter, searchQuery]);

  useEffect(() => {
  if (!isOpen) {
    return;
  }

  const focusTimer = window.setTimeout(() => {
    searchInputRef.current?.focus();
  }, 50);

  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  return () => {
    window.clearTimeout(focusTimer);
    document.body.style.overflow = previousOverflow;
  };
}, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const modalElement = modalRef.current;

      if (!modalElement) {
        return;
      }

      const focusableElements =
        modalElement.querySelectorAll<HTMLElement>(
          [
            "button:not([disabled])",
            "input:not([disabled])",
            "select:not([disabled])",
            '[tabindex]:not([tabindex="-1"])',
          ].join(","),
        );

      const firstElement = focusableElements[0];
      const lastElement =
        focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        return;
      }

      if (
        event.shiftKey &&
        document.activeElement === firstElement
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const modalTitle =
    side === "from"
      ? "Select source currency"
      : "Select target currency";

  return (
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="currency-search-modal-title"
        className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-2xl sm:rounded-3xl"
      >
        <header className="border-b border-gray-200 px-5 py-5 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="currency-search-modal-title"
                className="text-xl font-bold text-gray-950"
              >
                {modalTitle}
              </h2>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Search fiat currencies, cryptocurrencies, and
                supported precious metals.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close currency selector"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="h-5 w-5"
              >
                <path
                  d="M6 6L18 18M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div className="relative mt-5">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            >
              <circle
                cx="11"
                cy="11"
                r="6.5"
                stroke="currentColor"
                strokeWidth="1.8"
              />

              <path
                d="M16 16L20 20"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>

            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Search by name, code, or symbol"
              aria-label="Search currencies"
              className="min-h-12 w-full rounded-xl border border-gray-300 bg-white py-3 pl-12 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="mt-4">
            <CurrencyTypeFilter
              selectedFilter={filter}
              onFilterChange={setFilter}
              counts={counts}
              compact
            />
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4">
          {isLoading && (
            <div
              role="status"
              className="space-y-3 px-2 py-2"
            >
              <span className="sr-only">
                Loading currencies
              </span>

              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="flex animate-pulse items-center gap-3 rounded-xl border border-gray-200 p-3"
                >
                  <div className="h-10 w-10 rounded-full bg-gray-200" />

                  <div className="flex-1">
                    <div className="h-4 w-28 rounded bg-gray-200" />
                    <div className="mt-2 h-3 w-40 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && error && (
            <div
              role="alert"
              className="m-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
            >
              <p className="text-sm font-semibold text-amber-900">
                Live asset list unavailable
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-800">
                {error} Local fallback currencies are shown where
                available.
              </p>
            </div>
          )}

          {!isLoading && filteredAssets.length === 0 && (
            <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
              <span
                aria-hidden="true"
                className="text-4xl"
              >
                🔍
              </span>

              <h3 className="mt-4 text-base font-semibold text-gray-900">
                No currencies found
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-gray-600">
                Try another currency name, code, symbol, or asset
                category.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setFilter("all");
                }}
                className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                Clear search and filters
              </button>
            </div>
          )}

          {!isLoading && filteredAssets.length > 0 && (
            <ul
              aria-label="Available currencies"
              className="space-y-1"
            >
              {filteredAssets.map((asset) => {
                const assetKey = createAssetKey(asset);

                const isSelected =
                  selectedAsset &&
                  createAssetKey(selectedAsset) === assetKey;

                const isExcluded =
                  excludedAsset &&
                  createAssetKey(excludedAsset) === assetKey;

                return (
                  <li key={assetKey}>
                    <button
                      type="button"
                      onClick={() => {
                        if (isExcluded) {
                          return;
                        }

                        onSelect(asset);
                        onClose();
                      }}
                      disabled={Boolean(isExcluded)}
                      aria-current={
                        isSelected ? "true" : undefined
                      }
                      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-45 ${
                        isSelected
                          ? "border-blue-500 bg-blue-50"
                          : "border-transparent hover:border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <AssetIcon asset={asset} />

                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-gray-950">
                            {asset.code}
                          </span>

                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                              asset.type === "fiat"
                                ? "bg-green-50 text-green-700"
                                : asset.type === "crypto"
                                  ? "bg-purple-50 text-purple-700"
                                  : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {asset.type}
                          </span>

                          {asset.isStablecoin && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              Stablecoin
                            </span>
                          )}
                        </span>

                        <span className="mt-1 block truncate text-sm text-gray-600">
                          {asset.name}
                        </span>
                      </span>

                      <span className="shrink-0 text-right">
                        <span className="block text-sm font-semibold text-gray-700">
                          {asset.symbol}
                        </span>

                        {isSelected && (
                          <span className="mt-1 block text-xs font-semibold text-blue-700">
                            Selected
                          </span>
                        )}

                        {isExcluded && (
                          <span className="mt-1 block text-xs text-gray-500">
                            Already used
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className="border-t border-gray-200 bg-gray-50 px-5 py-3 sm:px-6">
          <p className="text-xs leading-5 text-gray-500">
            Cryptocurrency symbols are not always unique. Assets are
            identified internally using their provider-specific IDs.
          </p>
        </footer>
      </div>
    </div>
  );
}
