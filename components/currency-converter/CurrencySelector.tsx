"use client";

import { useState } from "react";

import type {
  CurrencyAsset,
  CurrencySelectorSide,
} from "@/lib/converter/currency-types";

import CurrencySearchModal from "./CurrencySearchModal";

type CurrencySelectorProps = {
  label: string;
  side: CurrencySelectorSide;
  selectedAsset: CurrencyAsset;
  assets?: CurrencyAsset[];
  excludedAsset?: CurrencyAsset | null;
  isLoading?: boolean;
  error?: string;
  disabled?: boolean;
  onChange: (asset: CurrencyAsset) => void;
};

type SelectedAssetIconProps = {
  asset: CurrencyAsset;
};

function SelectedAssetIcon({
  asset,
}: SelectedAssetIconProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (
    asset.type === "crypto" &&
    asset.iconUrl &&
    !imageFailed
  ) {
    return (
      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset.iconUrl}
          alt=""
          width={44}
          height={44}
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
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-2xl"
      >
        {asset.flag}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700"
    >
      {asset.symbol || asset.code.slice(0, 2)}
    </span>
  );
}

export default function CurrencySelector({
  label,
  side,
  selectedAsset,
  assets,
  excludedAsset = null,
  isLoading = false,
  error = "",
  disabled = false,
  onChange,
}: CurrencySelectorProps) {
  const [isModalOpen, setIsModalOpen] =
    useState(false);

  return (
    <>
      <div>
        <span className="text-sm font-semibold text-gray-900">
          {label}
        </span>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={isModalOpen}
          className="mt-2 flex min-h-16 w-full items-center gap-3 rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-left transition hover:border-blue-400 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-70"
        >
          <SelectedAssetIcon asset={selectedAsset} />

          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-gray-950">
                {selectedAsset.code}
              </span>

              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  selectedAsset.type === "fiat"
                    ? "bg-green-50 text-green-700"
                    : selectedAsset.type === "crypto"
                      ? "bg-purple-50 text-purple-700"
                      : "bg-amber-50 text-amber-700"
                }`}
              >
                {selectedAsset.type}
              </span>
            </span>

            <span className="mt-1 block truncate text-sm text-gray-600">
              {selectedAsset.name}
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-2">
            <span className="hidden text-sm font-semibold text-gray-500 sm:inline">
              {selectedAsset.symbol}
            </span>

            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5 text-gray-500"
            >
              <path
                d="M8 10L12 14L16 10"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>

      {isModalOpen && (
  <CurrencySearchModal
    isOpen={isModalOpen}
    side={side}
    assets={assets}
    selectedAsset={selectedAsset}
    excludedAsset={excludedAsset}
    isLoading={isLoading}
    error={error}
    onSelect={onChange}
    onClose={() => setIsModalOpen(false)}
  />
)}
    </>
  );
}
