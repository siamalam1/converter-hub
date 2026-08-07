"use client";

import {
  TWITTER_CARD_DESCRIPTION_MAX_LENGTH,
  TWITTER_CARD_DESCRIPTION_RECOMMENDED_MAX_LENGTH,
  TWITTER_CARD_DESCRIPTION_RECOMMENDED_MIN_LENGTH,
  TWITTER_CARD_TITLE_MAX_LENGTH,
  TWITTER_CARD_TITLE_RECOMMENDED_MAX_LENGTH,
  TWITTER_CARD_TITLE_RECOMMENDED_MIN_LENGTH,
  TWITTER_CARD_TYPE_OPTIONS,
  TWITTER_CARD_USERNAME_MAX_LENGTH,
} from "@/lib/seo/twitter-card-generator-constants";

import {
  normalizeTwitterUsername,
} from "@/lib/seo/twitter-card-generator-utils";

import type {
  TwitterCardBasicData,
  TwitterCardType,
} from "@/lib/seo/twitter-card-generator-types";

type TwitterCardBasicFieldsProps = {
  basicData: TwitterCardBasicData;
  onBasicDataChange: (
    value: TwitterCardBasicData,
  ) => void;
  disabled?: boolean;
};

type CharacterCounterProps = {
  currentLength: number;
  maximumLength: number;
  recommendedMinimum?: number;
  recommendedMaximum?: number;
};

function CharacterCounter({
  currentLength,
  maximumLength,
  recommendedMinimum,
  recommendedMaximum,
}: CharacterCounterProps) {
  const isOverMaximum =
    currentLength >
    maximumLength;

  const isBelowRecommended =
    typeof recommendedMinimum ===
      "number" &&
    currentLength > 0 &&
    currentLength <
      recommendedMinimum;

  const isAboveRecommended =
    typeof recommendedMaximum ===
      "number" &&
    currentLength >
      recommendedMaximum &&
    currentLength <=
      maximumLength;

  const statusClassName =
    isOverMaximum
      ? "text-red-700"
      : isBelowRecommended ||
          isAboveRecommended
        ? "text-amber-700"
        : currentLength > 0
          ? "text-emerald-700"
          : "text-gray-500";

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
      <span className={statusClassName}>
        {currentLength.toLocaleString()}
        {" / "}
        {maximumLength.toLocaleString()}
        {" characters"}
      </span>

      {typeof recommendedMinimum ===
        "number" &&
        typeof recommendedMaximum ===
          "number" && (
          <span className="text-gray-500">
            Recommended:{" "}
            {recommendedMinimum.toLocaleString()}
            {"–"}
            {recommendedMaximum.toLocaleString()}
          </span>
        )}
    </div>
  );
}

function getCardTypeDescription(
  cardType: TwitterCardType,
): string {
  return (
    TWITTER_CARD_TYPE_OPTIONS.find(
      (option) =>
        option.value ===
        cardType,
    )?.description ??
    ""
  );
}

export default function TwitterCardBasicFields({
  basicData,
  onBasicDataChange,
  disabled = false,
}: TwitterCardBasicFieldsProps) {
  const updateBasicData = <
    TField extends keyof TwitterCardBasicData,
  >(
    field: TField,
    value: TwitterCardBasicData[TField],
  ) => {
    onBasicDataChange({
      ...basicData,
      [field]:
        value,
    });
  };

  const handleUsernameBlur = (
    field:
      | "siteUsername"
      | "creatorUsername",
  ) => {
    const normalizedUsername =
      normalizeTwitterUsername(
        basicData[field],
      );

    if (
      normalizedUsername ===
      basicData[field]
    ) {
      return;
    }

    updateBasicData(
      field,
      normalizedUsername,
    );
  };

  const cardTypeDescription =
    getCardTypeDescription(
      basicData.cardType,
    );

  return (
    <section
      aria-labelledby="twitter-card-basic-fields-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Core metadata
        </p>

        <h2
          id="twitter-card-basic-fields-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Basic Twitter Card fields
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Choose the card layout and provide
          the account, title and description
          metadata used in the social-sharing
          preview.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        <div>
          <label
            htmlFor="twitter-card-type"
            className="block text-sm font-semibold text-gray-900"
          >
            Card type
            <span
              aria-hidden="true"
              className="ml-1 text-red-600"
            >
              *
            </span>
          </label>

          <select
            id="twitter-card-type"
            value={basicData.cardType}
            onChange={(event) => {
              updateBasicData(
                "cardType",
                event.target
                  .value as TwitterCardType,
              );
            }}
            disabled={disabled}
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            {TWITTER_CARD_TYPE_OPTIONS.map(
              (option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ),
            )}
          </select>

          {cardTypeDescription && (
            <p className="mt-2 text-sm leading-6 text-gray-600">
              {cardTypeDescription}
            </p>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <label
              htmlFor="twitter-site-username"
              className="block text-sm font-semibold text-gray-900"
            >
              Site username
            </label>

            <input
              id="twitter-site-username"
              type="text"
              value={
                basicData.siteUsername
              }
              onChange={(event) => {
                updateBasicData(
                  "siteUsername",
                  event.target.value,
                );
              }}
              onBlur={() => {
                handleUsernameBlur(
                  "siteUsername",
                );
              }}
              disabled={disabled}
              maxLength={
                TWITTER_CARD_USERNAME_MAX_LENGTH +
                1
              }
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="@amconvertertools"
              aria-describedby="twitter-site-username-description"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p
              id="twitter-site-username-description"
              className="mt-2 text-xs leading-5 text-gray-500"
            >
              Publisher or website account.
              The leading @ symbol is added
              automatically after leaving the
              field.
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Maximum{" "}
              {TWITTER_CARD_USERNAME_MAX_LENGTH.toLocaleString()}{" "}
              username characters, excluding
              @.
            </p>
          </div>

          <div>
            <label
              htmlFor="twitter-creator-username"
              className="block text-sm font-semibold text-gray-900"
            >
              Creator username
            </label>

            <input
              id="twitter-creator-username"
              type="text"
              value={
                basicData.creatorUsername
              }
              onChange={(event) => {
                updateBasicData(
                  "creatorUsername",
                  event.target.value,
                );
              }}
              onBlur={() => {
                handleUsernameBlur(
                  "creatorUsername",
                );
              }}
              disabled={disabled}
              maxLength={
                TWITTER_CARD_USERNAME_MAX_LENGTH +
                1
              }
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="@author"
              aria-describedby="twitter-creator-username-description"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p
              id="twitter-creator-username-description"
              className="mt-2 text-xs leading-5 text-gray-500"
            >
              Optional account for the content
              author or creator.
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Letters, numbers and underscores
              are supported.
            </p>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="twitter-card-title"
              className="block text-sm font-semibold text-gray-900"
            >
              Page title
              <span
                aria-hidden="true"
                className="ml-1 text-red-600"
              >
                *
              </span>
            </label>

            <span className="text-xs text-gray-500">
              twitter:title
            </span>
          </div>

          <input
            id="twitter-card-title"
            type="text"
            value={basicData.title}
            onChange={(event) => {
              updateBasicData(
                "title",
                event.target.value,
              );
            }}
            disabled={disabled}
            maxLength={
              TWITTER_CARD_TITLE_MAX_LENGTH +
              50
            }
            placeholder="Enter a clear page-specific title"
            aria-describedby="twitter-card-title-description"
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <div
            id="twitter-card-title-description"
            className="mt-2"
          >
            <CharacterCounter
              currentLength={
                basicData.title.length
              }
              maximumLength={
                TWITTER_CARD_TITLE_MAX_LENGTH
              }
              recommendedMinimum={
                TWITTER_CARD_TITLE_RECOMMENDED_MIN_LENGTH
              }
              recommendedMaximum={
                TWITTER_CARD_TITLE_RECOMMENDED_MAX_LENGTH
              }
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="twitter-card-description"
              className="block text-sm font-semibold text-gray-900"
            >
              Page description
              <span
                aria-hidden="true"
                className="ml-1 text-red-600"
              >
                *
              </span>
            </label>

            <span className="text-xs text-gray-500">
              twitter:description
            </span>
          </div>

          <textarea
            id="twitter-card-description"
            value={basicData.description}
            onChange={(event) => {
              updateBasicData(
                "description",
                event.target.value,
              );
            }}
            disabled={disabled}
            maxLength={
              TWITTER_CARD_DESCRIPTION_MAX_LENGTH +
              100
            }
            rows={6}
            placeholder="Summarize what users will find after opening the shared page"
            aria-describedby="twitter-card-description-counter"
            className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-7 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <div
            id="twitter-card-description-counter"
            className="mt-2"
          >
            <CharacterCounter
              currentLength={
                basicData.description
                  .length
              }
              maximumLength={
                TWITTER_CARD_DESCRIPTION_MAX_LENGTH
              }
              recommendedMinimum={
                TWITTER_CARD_DESCRIPTION_RECOMMENDED_MIN_LENGTH
              }
              recommendedMaximum={
                TWITTER_CARD_DESCRIPTION_RECOMMENDED_MAX_LENGTH
              }
            />
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ℹ️
          </span>

          <p className="text-sm leading-6 text-blue-800">
            Social platforms can truncate
            titles and descriptions differently
            depending on device, layout and
            cached preview data. Character
            ranges shown here are editorial
            recommendations rather than fixed
            display guarantees.
          </p>
        </div>
      </div>
    </section>
  );
}
