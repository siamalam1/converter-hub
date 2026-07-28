"use client";

import {
  TWITTER_CARD_APP_ID_MAX_LENGTH,
  TWITTER_CARD_APP_NAME_MAX_LENGTH,
  TWITTER_CARD_APP_URL_MAX_LENGTH,
  TWITTER_CARD_COUNTRY_OPTIONS,
} from "@/lib/seo/twitter-card-generator-constants";

import type {
  TwitterCardAppData,
  TwitterCardAppPlatformData,
  TwitterCardType,
} from "@/lib/seo/twitter-card-generator-types";

type TwitterCardAppFieldsProps = {
  cardType: TwitterCardType;
  appData: TwitterCardAppData;
  onAppDataChange: (
    value: TwitterCardAppData,
  ) => void;
  disabled?: boolean;
};

type AppPlatformKey =
  | "iphone"
  | "ipad"
  | "googlePlay";

type PlatformConfiguration = {
  key: AppPlatformKey;
  title: string;
  icon: string;
  idLabel: string;
  idPlaceholder: string;
  urlPlaceholder: string;
  generatedSuffix:
    | "iphone"
    | "ipad"
    | "googleplay";
};

const PLATFORM_CONFIGURATIONS: readonly PlatformConfiguration[] =
  [
    {
      key:
        "iphone",

      title:
        "iPhone",

      icon:
        "📱",

      idLabel:
        "App Store ID",

      idPlaceholder:
        "123456789",

      urlPlaceholder:
        "exampleapp://page",

      generatedSuffix:
        "iphone",
    },
    {
      key:
        "ipad",

      title:
        "iPad",

      icon:
        "◫",

      idLabel:
        "App Store ID",

      idPlaceholder:
        "123456789",

      urlPlaceholder:
        "exampleapp://page",

      generatedSuffix:
        "ipad",
    },
    {
      key:
        "googlePlay",

      title:
        "Google Play",

      icon:
        "▶",

      idLabel:
        "Package ID",

      idPlaceholder:
        "com.example.app",

      urlPlaceholder:
        "exampleapp://page",

      generatedSuffix:
        "googleplay",
    },
  ];

function countCompletedPlatformFields(
  platformData: TwitterCardAppPlatformData,
): number {
  return [
    platformData.name,
    platformData.id,
    platformData.url,
  ].filter(
    (value) =>
      value.trim().length > 0,
  ).length;
}

export default function TwitterCardAppFields({
  cardType,
  appData,
  onAppDataChange,
  disabled = false,
}: TwitterCardAppFieldsProps) {
  if (cardType !== "app") {
    return (
      <section
        aria-labelledby="twitter-card-app-fields-heading"
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-200 text-2xl">
            <span aria-hidden="true">
              📱
            </span>
          </div>

          <h2
            id="twitter-card-app-fields-heading"
            className="mt-4 text-lg font-semibold text-gray-950"
          >
            App Card metadata inactive
          </h2>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-gray-600">
            Select the App card type to add
            iPhone, iPad and Google Play
            application metadata.
          </p>
        </div>
      </section>
    );
  }

  const updateCountry = (
    value: string,
  ) => {
    onAppDataChange({
      ...appData,
      country:
        value,
    });
  };

  const updatePlatformData = <
    TPlatform extends AppPlatformKey,
    TField extends keyof TwitterCardAppPlatformData,
  >(
    platform: TPlatform,
    field: TField,
    value: TwitterCardAppPlatformData[TField],
  ) => {
    onAppDataChange({
      ...appData,

      [platform]: {
        ...appData[platform],

        [field]:
          value,
      },
    });
  };

  const clearPlatform = (
    platform: AppPlatformKey,
  ) => {
    onAppDataChange({
      ...appData,

      [platform]: {
        name:
          "",

        id:
          "",

        url:
          "",
      },
    });
  };

  const completedPlatformCount =
    PLATFORM_CONFIGURATIONS.filter(
      (configuration) =>
        countCompletedPlatformFields(
          appData[
            configuration.key
          ],
        ) > 0,
    ).length;

  return (
    <section
      aria-labelledby="twitter-card-app-fields-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              App Card metadata
            </p>

            <h2
              id="twitter-card-app-fields-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Mobile application fields
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Add at least one complete
              application platform group for
              iPhone, iPad or Google Play.
            </p>
          </div>

          <span className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            {completedPlatformCount.toLocaleString()}
            {" "}
            {completedPlatformCount === 1
              ? "platform started"
              : "platforms started"}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div>
          <label
            htmlFor="twitter-app-country"
            className="block text-sm font-semibold text-gray-900"
          >
            App country
          </label>

          <select
            id="twitter-app-country"
            value={appData.country}
            onChange={(event) => {
              updateCountry(
                event.target.value,
              );
            }}
            disabled={disabled}
            aria-describedby="twitter-app-country-description"
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            {TWITTER_CARD_COUNTRY_OPTIONS.map(
              (option) => (
                <option
                  key={
                    option.value ||
                    "none"
                  }
                  value={option.value}
                >
                  {option.label}
                </option>
              ),
            )}
          </select>

          <p
            id="twitter-app-country-description"
            className="mt-2 text-xs leading-5 text-gray-500"
          >
            Optional two-letter country value
            generated as{" "}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-800">
              twitter:app:country
            </code>
            .
          </p>
        </div>

        <div className="mt-7 grid gap-5 xl:grid-cols-3">
          {PLATFORM_CONFIGURATIONS.map(
            (configuration) => {
              const platformData =
                appData[
                  configuration.key
                ];

              const completedFieldCount =
                countCompletedPlatformFields(
                  platformData,
                );

              return (
                <article
                  key={
                    configuration.key
                  }
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50"
                >
                  <div className="border-b border-gray-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl">
                          <span aria-hidden="true">
                            {
                              configuration.icon
                            }
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-semibold text-gray-950">
                            {
                              configuration.title
                            }
                          </h3>

                          <p className="mt-0.5 text-xs text-gray-500">
                            {completedFieldCount.toLocaleString()}
                            /3 fields completed
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          clearPlatform(
                            configuration.key,
                          );
                        }}
                        disabled={
                          disabled ||
                          completedFieldCount ===
                            0
                        }
                        className="inline-flex min-h-9 items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div className="space-y-5 p-4">
                    <div>
                      <label
                        htmlFor={`twitter-app-${configuration.key}-name`}
                        className="block text-sm font-semibold text-gray-900"
                      >
                        App name
                      </label>

                      <input
                        id={`twitter-app-${configuration.key}-name`}
                        type="text"
                        value={
                          platformData.name
                        }
                        onChange={(event) => {
                          updatePlatformData(
                            configuration.key,
                            "name",
                            event.target.value,
                          );
                        }}
                        disabled={disabled}
                        maxLength={
                          TWITTER_CARD_APP_NAME_MAX_LENGTH +
                          20
                        }
                        placeholder="Example App"
                        className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                      />

                      <p className="mt-1.5 text-xs text-gray-500">
                        {platformData.name.length.toLocaleString()}
                        {" / "}
                        {TWITTER_CARD_APP_NAME_MAX_LENGTH.toLocaleString()}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor={`twitter-app-${configuration.key}-id`}
                        className="block text-sm font-semibold text-gray-900"
                      >
                        {
                          configuration.idLabel
                        }
                      </label>

                      <input
                        id={`twitter-app-${configuration.key}-id`}
                        type="text"
                        value={
                          platformData.id
                        }
                        onChange={(event) => {
                          updatePlatformData(
                            configuration.key,
                            "id",
                            event.target.value,
                          );
                        }}
                        disabled={disabled}
                        maxLength={
                          TWITTER_CARD_APP_ID_MAX_LENGTH
                        }
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder={
                          configuration.idPlaceholder
                        }
                        className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 font-mono text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                      />

                      <p className="mt-1.5 text-xs leading-5 text-gray-500">
                        {configuration.key ===
                        "googlePlay"
                          ? "Use a dot-separated package ID such as com.example.app."
                          : "Use the numeric App Store identifier."}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor={`twitter-app-${configuration.key}-url`}
                        className="block text-sm font-semibold text-gray-900"
                      >
                        Custom app URL
                      </label>

                      <input
                        id={`twitter-app-${configuration.key}-url`}
                        type="text"
                        value={
                          platformData.url
                        }
                        onChange={(event) => {
                          updatePlatformData(
                            configuration.key,
                            "url",
                            event.target.value,
                          );
                        }}
                        disabled={disabled}
                        maxLength={
                          TWITTER_CARD_APP_URL_MAX_LENGTH
                        }
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder={
                          configuration.urlPlaceholder
                        }
                        className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 font-mono text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                      />

                      <p className="mt-1.5 text-xs leading-5 text-gray-500">
                        Optional deep link such
                        as{" "}
                        <code className="rounded bg-gray-100 px-1 font-mono text-[11px] text-gray-700">
                          exampleapp://page
                        </code>
                        .
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Generated namespace
                      </p>

                      <p className="mt-1 break-all font-mono text-xs leading-5 text-gray-700">
                        twitter:app:*:
                        {
                          configuration.generatedSuffix
                        }
                      </p>
                    </div>
                  </div>
                </article>
              );
            },
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              ⚠️
            </span>

            <div>
              <p className="text-sm font-semibold text-amber-950">
                Complete each started platform
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-800">
                Once a platform group contains
                any value, its app name and
                application ID become required.
                The custom app URL remains
                optional.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-950">
            App Card output rules
          </p>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            Only populated platform properties
            are generated. Player Card fields
            remain in form state but are not
            included while the active card type
            is App.
          </p>
        </div>
      </div>
    </section>
  );
}