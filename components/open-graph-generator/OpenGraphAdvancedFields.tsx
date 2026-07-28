"use client";

import {
  useId,
  useMemo,
  useState,
} from "react";

import {
  OPEN_GRAPH_DETERMINER_OPTIONS,
  OPEN_GRAPH_LOCALE_OPTIONS,
  OPEN_GRAPH_MAX_ALTERNATE_LOCALES,
} from "@/lib/seo/open-graph-generator-constants";

import {
  isValidOpenGraphLocale,
  normalizeOpenGraphLocale,
} from "@/lib/seo/open-graph-generator-utils";

import type {
  OpenGraphAdvancedData,
  OpenGraphDeterminer,
} from "@/lib/seo/open-graph-generator-types";

type OpenGraphAdvancedFieldsProps = {
  advancedData: OpenGraphAdvancedData;
  onAdvancedDataChange: (
    nextAdvancedData: OpenGraphAdvancedData,
  ) => void;
  disabled?: boolean;
};

export default function OpenGraphAdvancedFields({
  advancedData,
  onAdvancedDataChange,
  disabled = false,
}: OpenGraphAdvancedFieldsProps) {
  const componentId =
    useId();

  const localeId =
    `${componentId}-locale`;

  const customLocaleId =
    `${componentId}-custom-locale`;

  const alternateLocaleId =
    `${componentId}-alternate-locale`;

  const determinerId =
    `${componentId}-determiner`;

  const audioUrlId =
    `${componentId}-audio-url`;

  const videoUrlId =
    `${componentId}-video-url`;

  const [
    customLocale,
    setCustomLocale,
  ] =
    useState("");

  const [
    alternateLocaleInput,
    setAlternateLocaleInput,
  ] =
    useState("");

  const localeOptionValues =
    useMemo(
      () =>
        new Set(
          OPEN_GRAPH_LOCALE_OPTIONS.map(
            (option) =>
              option.value,
          ),
        ),
      [],
    );

  const primaryLocaleUsesCustomValue =
    Boolean(
      advancedData.locale &&
        !localeOptionValues.has(
          advancedData.locale,
        ),
    );

  const selectedLocaleValue =
    primaryLocaleUsesCustomValue
      ? "__custom__"
      : advancedData.locale;

  const normalizedAlternateLocaleInput =
    normalizeOpenGraphLocale(
      alternateLocaleInput,
    );

  const isAlternateLocaleValid =
    !alternateLocaleInput.trim() ||
    isValidOpenGraphLocale(
      normalizedAlternateLocaleInput,
    );

  const hasReachedAlternateLocaleLimit =
    advancedData.alternateLocales.length >=
    OPEN_GRAPH_MAX_ALTERNATE_LOCALES;

  const hasDuplicateAlternateLocale =
    Boolean(
      normalizedAlternateLocaleInput &&
        advancedData.alternateLocales.some(
          (locale) =>
            normalizeOpenGraphLocale(
              locale,
            ).toLowerCase() ===
            normalizedAlternateLocaleInput.toLowerCase(),
        ),
    );

  const matchesPrimaryLocale =
    Boolean(
      normalizedAlternateLocaleInput &&
        advancedData.locale &&
        normalizedAlternateLocaleInput.toLowerCase() ===
          normalizeOpenGraphLocale(
            advancedData.locale,
          ).toLowerCase(),
    );

  const updateAdvancedData = (
    partialData: Partial<OpenGraphAdvancedData>,
  ) => {
    onAdvancedDataChange({
      ...advancedData,
      ...partialData,
    });
  };

  const handlePrimaryLocaleSelect = (
    value: string,
  ) => {
    if (value === "__custom__") {
      const nextCustomLocale =
        primaryLocaleUsesCustomValue
          ? advancedData.locale
          : customLocale;

      updateAdvancedData({
        locale:
          nextCustomLocale,
      });

      return;
    }

    setCustomLocale("");

    updateAdvancedData({
      locale:
        value,
    });
  };

  const handleCustomLocaleChange = (
    value: string,
  ) => {
    setCustomLocale(
      value,
    );

    updateAdvancedData({
      locale:
        value,
    });
  };

  const handleAddAlternateLocale = () => {
    if (
      disabled ||
      !normalizedAlternateLocaleInput ||
      !isAlternateLocaleValid ||
      hasReachedAlternateLocaleLimit ||
      hasDuplicateAlternateLocale ||
      matchesPrimaryLocale
    ) {
      return;
    }

    updateAdvancedData({
      alternateLocales: [
        ...advancedData.alternateLocales,
        normalizedAlternateLocaleInput,
      ],
    });

    setAlternateLocaleInput(
      "",
    );
  };

  const handleRemoveAlternateLocale = (
    localeIndex: number,
  ) => {
    if (disabled) {
      return;
    }

    updateAdvancedData({
      alternateLocales:
        advancedData.alternateLocales.filter(
          (
            _locale,
            index,
          ) =>
            index !==
            localeIndex,
        ),
    });
  };

  const handleAlternateLocaleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      event.key !== "Enter"
    ) {
      return;
    }

    event.preventDefault();

    handleAddAlternateLocale();
  };

  return (
    <section
      aria-labelledby="open-graph-advanced-fields-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Additional properties
        </p>

        <h2
          id="open-graph-advanced-fields-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Advanced Open Graph fields
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Configure language targeting,
          alternate locales, title determiner
          and optional audio or video resources.
        </p>
      </div>

      <div className="mt-6 space-y-7">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <label
              htmlFor={localeId}
              className="text-sm font-semibold text-gray-900"
            >
              Primary locale
            </label>

            <select
              id={localeId}
              value={
                selectedLocaleValue
              }
              onChange={(event) => {
                handlePrimaryLocaleSelect(
                  event.target.value,
                );
              }}
              disabled={disabled}
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            >
              {OPEN_GRAPH_LOCALE_OPTIONS.map(
                (option) => (
                  <option
                    key={
                      option.value ||
                      "not-specified"
                    }
                    value={
                      option.value
                    }
                  >
                    {option.label}
                  </option>
                ),
              )}

              <option value="__custom__">
                Custom locale
              </option>
            </select>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Open Graph locales normally use
              the language_REGION format, such
              as en_US or bn_BD.
            </p>
          </div>

          <div>
            <label
              htmlFor={customLocaleId}
              className="text-sm font-semibold text-gray-900"
            >
              Custom locale
            </label>

            <input
              id={customLocaleId}
              type="text"
              value={
                primaryLocaleUsesCustomValue
                  ? advancedData.locale
                  : customLocale
              }
              onChange={(event) => {
                handleCustomLocaleChange(
                  event.target.value,
                );
              }}
              disabled={
                disabled ||
                selectedLocaleValue !==
                  "__custom__"
              }
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="en_CA"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p
              className={`mt-2 text-xs leading-5 ${
                advancedData.locale &&
                !isValidOpenGraphLocale(
                  normalizeOpenGraphLocale(
                    advancedData.locale,
                  ),
                )
                  ? "text-red-700"
                  : "text-gray-500"
              }`}
            >
              {advancedData.locale &&
              !isValidOpenGraphLocale(
                normalizeOpenGraphLocale(
                  advancedData.locale,
                ),
              )
                ? "Use a valid value such as en_US or bn_BD."
                : "The value will be normalized during generation."}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <label
                htmlFor={alternateLocaleId}
                className="text-sm font-semibold text-gray-900"
              >
                Alternate locales
              </label>

              <p className="mt-1 text-xs leading-5 text-gray-600">
                Add translated or regional
                versions available for this
                page.
              </p>
            </div>

            <span className="shrink-0 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
              {advancedData.alternateLocales.length.toLocaleString()}{" "}
              /{" "}
              {OPEN_GRAPH_MAX_ALTERNATE_LOCALES.toLocaleString()}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              id={alternateLocaleId}
              type="text"
              value={
                alternateLocaleInput
              }
              onChange={(event) => {
                setAlternateLocaleInput(
                  event.target.value,
                );
              }}
              onKeyDown={
                handleAlternateLocaleKeyDown
              }
              disabled={
                disabled ||
                hasReachedAlternateLocaleLimit
              }
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="en_GB"
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <button
              type="button"
              onClick={
                handleAddAlternateLocale
              }
              disabled={
                disabled ||
                hasReachedAlternateLocaleLimit ||
                !normalizedAlternateLocaleInput ||
                !isAlternateLocaleValid ||
                hasDuplicateAlternateLocale ||
                matchesPrimaryLocale
              }
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                +
              </span>

              Add locale
            </button>
          </div>

          {!isAlternateLocaleValid && (
            <p className="mt-3 text-sm font-medium text-red-700">
              Enter a locale such as en_GB,
              bn_BD or fr_FR.
            </p>
          )}

          {hasDuplicateAlternateLocale && (
            <p className="mt-3 text-sm font-medium text-amber-700">
              This alternate locale has already
              been added.
            </p>
          )}

          {matchesPrimaryLocale && (
            <p className="mt-3 text-sm font-medium text-amber-700">
              The primary locale should not be
              repeated as an alternate locale.
            </p>
          )}

          {advancedData.alternateLocales.length >
          0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {advancedData.alternateLocales.map(
                (
                  locale,
                  localeIndex,
                ) => (
                  <div
                    key={`${locale}-${localeIndex}`}
                    className="inline-flex min-h-10 items-center overflow-hidden rounded-full border border-blue-200 bg-white"
                  >
                    <span className="px-3 py-2 font-mono text-xs font-semibold text-blue-800">
                      {locale}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        handleRemoveAlternateLocale(
                          localeIndex,
                        );
                      }}
                      disabled={disabled}
                      aria-label={`Remove alternate locale ${locale}`}
                      className="inline-flex h-10 w-10 items-center justify-center border-l border-blue-200 text-blue-700 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span aria-hidden="true">
                        ×
                      </span>
                    </button>
                  </div>
                ),
              )}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
              No alternate locale has been
              added.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={determinerId}
            className="text-sm font-semibold text-gray-900"
          >
            Title determiner
          </label>

          <select
            id={determinerId}
            value={
              advancedData.determiner
            }
            onChange={(event) => {
              updateAdvancedData({
                determiner:
                  event.target
                    .value as OpenGraphDeterminer,
              });
            }}
            disabled={disabled}
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            {OPEN_GRAPH_DETERMINER_OPTIONS.map(
              (option) => (
                <option
                  key={
                    option.value ||
                    "not-specified"
                  }
                  value={
                    option.value
                  }
                >
                  {option.label}
                </option>
              ),
            )}
          </select>

          <p className="mt-2 text-xs leading-5 text-gray-500">
            {
              OPEN_GRAPH_DETERMINER_OPTIONS.find(
                (option) =>
                  option.value ===
                  advancedData.determiner,
              )?.description
            }
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <label
              htmlFor={audioUrlId}
              className="text-sm font-semibold text-gray-900"
            >
              Audio URL
            </label>

            <input
              id={audioUrlId}
              type="url"
              value={
                advancedData.audioUrl
              }
              onChange={(event) => {
                updateAdvancedData({
                  audioUrl:
                    event.target.value,
                });
              }}
              disabled={disabled}
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="https://example.com/audio/episode.mp3"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Generates the optional og:audio
              property.
            </p>
          </div>

          <div>
            <label
              htmlFor={videoUrlId}
              className="text-sm font-semibold text-gray-900"
            >
              Video URL
            </label>

            <input
              id={videoUrlId}
              type="url"
              value={
                advancedData.videoUrl
              }
              onChange={(event) => {
                updateAdvancedData({
                  videoUrl:
                    event.target.value,
                });
              }}
              disabled={disabled}
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="https://example.com/videos/tutorial.mp4"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Generates the optional og:video
              property.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-950">
          Advanced properties
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            og:locale
          </span>

          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            og:locale:alternate
          </span>

          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            og:determiner
          </span>

          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            og:audio
          </span>

          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            og:video
          </span>
        </div>
      </div>
    </section>
  );
}