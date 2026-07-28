"use client";

import {
  useId,
} from "react";

import {
  OPEN_GRAPH_DESCRIPTION_MAX_LENGTH,
  OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MAX_LENGTH,
  OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MIN_LENGTH,
  OPEN_GRAPH_SITE_NAME_MAX_LENGTH,
  OPEN_GRAPH_TITLE_MAX_LENGTH,
  OPEN_GRAPH_TITLE_RECOMMENDED_MAX_LENGTH,
  OPEN_GRAPH_TITLE_RECOMMENDED_MIN_LENGTH,
  OPEN_GRAPH_TYPE_OPTIONS,
} from "@/lib/seo/open-graph-generator-constants";

import type {
  OpenGraphBasicData,
  OpenGraphType,
} from "@/lib/seo/open-graph-generator-types";

type OpenGraphBasicFieldsProps = {
  basicData: OpenGraphBasicData;
  onBasicDataChange: (
    nextBasicData: OpenGraphBasicData,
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
    currentLength > maximumLength;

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
      recommendedMaximum;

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
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
      <span className={statusClassName}>
        {currentLength.toLocaleString()} /{" "}
        {maximumLength.toLocaleString()}{" "}
        characters
      </span>

      {typeof recommendedMinimum ===
        "number" &&
        typeof recommendedMaximum ===
          "number" && (
          <span className="text-gray-500">
            Recommended:{" "}
            {recommendedMinimum.toLocaleString()}
            –
            {recommendedMaximum.toLocaleString()}
          </span>
        )}
    </div>
  );
}

export default function OpenGraphBasicFields({
  basicData,
  onBasicDataChange,
  disabled = false,
}: OpenGraphBasicFieldsProps) {
  const componentId =
    useId();

  const titleId =
    `${componentId}-title`;

  const descriptionId =
    `${componentId}-description`;

  const pageUrlId =
    `${componentId}-page-url`;

  const typeId =
    `${componentId}-type`;

  const siteNameId =
    `${componentId}-site-name`;

  const selectedTypeOption =
    OPEN_GRAPH_TYPE_OPTIONS.find(
      (option) =>
        option.value ===
        basicData.type,
    );

  const updateBasicData = (
    partialData: Partial<OpenGraphBasicData>,
  ) => {
    onBasicDataChange({
      ...basicData,
      ...partialData,
    });
  };

  return (
    <section
      aria-labelledby="open-graph-basic-fields-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Core metadata
        </p>

        <h2
          id="open-graph-basic-fields-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Basic Open Graph fields
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Configure the primary title,
          description, canonical URL, content
          type and publisher name used in
          social-sharing previews.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        <div>
          <label
            htmlFor={titleId}
            className="text-sm font-semibold text-gray-900"
          >
            Page title
            <span className="ml-1 text-red-600">
              *
            </span>
          </label>

          <input
            id={titleId}
            type="text"
            value={basicData.title}
            onChange={(event) => {
              updateBasicData({
                title:
                  event.target.value,
              });
            }}
            maxLength={
              OPEN_GRAPH_TITLE_MAX_LENGTH
            }
            disabled={disabled}
            required
            autoComplete="off"
            placeholder="Complete Guide to Open Graph Metadata"
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <CharacterCounter
            currentLength={
              basicData.title.length
            }
            maximumLength={
              OPEN_GRAPH_TITLE_MAX_LENGTH
            }
            recommendedMinimum={
              OPEN_GRAPH_TITLE_RECOMMENDED_MIN_LENGTH
            }
            recommendedMaximum={
              OPEN_GRAPH_TITLE_RECOMMENDED_MAX_LENGTH
            }
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Write a clear title that describes
            the exact page rather than only the
            website name.
          </p>
        </div>

        <div>
          <label
            htmlFor={descriptionId}
            className="text-sm font-semibold text-gray-900"
          >
            Page description
            <span className="ml-1 text-red-600">
              *
            </span>
          </label>

          <textarea
            id={descriptionId}
            value={
              basicData.description
            }
            onChange={(event) => {
              updateBasicData({
                description:
                  event.target.value,
              });
            }}
            maxLength={
              OPEN_GRAPH_DESCRIPTION_MAX_LENGTH
            }
            disabled={disabled}
            required
            rows={5}
            placeholder="Describe what users will find on this page when they open the shared link."
            className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-6 text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <CharacterCounter
            currentLength={
              basicData.description.length
            }
            maximumLength={
              OPEN_GRAPH_DESCRIPTION_MAX_LENGTH
            }
            recommendedMinimum={
              OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MIN_LENGTH
            }
            recommendedMaximum={
              OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MAX_LENGTH
            }
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Summarize the page accurately and
            avoid repeating the title without
            adding useful context.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <label
              htmlFor={pageUrlId}
              className="text-sm font-semibold text-gray-900"
            >
              Canonical page URL
              <span className="ml-1 text-red-600">
                *
              </span>
            </label>

            <input
              id={pageUrlId}
              type="url"
              value={
                basicData.pageUrl
              }
              onChange={(event) => {
                updateBasicData({
                  pageUrl:
                    event.target.value,
                });
              }}
              disabled={disabled}
              required
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="https://example.com/page"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Enter the complete preferred HTTP
              or HTTPS URL of the shared page.
            </p>
          </div>

          <div>
            <label
              htmlFor={siteNameId}
              className="text-sm font-semibold text-gray-900"
            >
              Website name
            </label>

            <input
              id={siteNameId}
              type="text"
              value={
                basicData.siteName
              }
              onChange={(event) => {
                updateBasicData({
                  siteName:
                    event.target.value,
                });
              }}
              maxLength={
                OPEN_GRAPH_SITE_NAME_MAX_LENGTH
              }
              disabled={disabled}
              autoComplete="organization"
              placeholder="Example Website"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <CharacterCounter
              currentLength={
                basicData.siteName.length
              }
              maximumLength={
                OPEN_GRAPH_SITE_NAME_MAX_LENGTH
              }
            />

            <p className="mt-2 text-xs leading-5 text-gray-500">
              This generates the optional
              `og:site_name` property.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor={typeId}
            className="text-sm font-semibold text-gray-900"
          >
            Open Graph type
            <span className="ml-1 text-red-600">
              *
            </span>
          </label>

          <select
            id={typeId}
            value={basicData.type}
            onChange={(event) => {
              updateBasicData({
                type:
                  event.target
                    .value as OpenGraphType,
              });
            }}
            disabled={disabled}
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            {Array.from(
              new Set(
                OPEN_GRAPH_TYPE_OPTIONS.map(
                  (option) =>
                    option.group,
                ),
              ),
            ).map((group) => (
              <optgroup
                key={group}
                label={group}
              >
                {OPEN_GRAPH_TYPE_OPTIONS.filter(
                  (option) =>
                    option.group ===
                    group,
                ).map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
            <p className="text-sm font-semibold text-blue-950">
              {selectedTypeOption?.label ??
                basicData.type}
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              {selectedTypeOption?.description ??
                "Select the content type that most accurately represents this page."}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <p className="text-sm font-semibold text-gray-950">
          Generated core properties
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
            og:title
          </span>

          <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
            og:description
          </span>

          <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
            og:url
          </span>

          <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
            og:type
          </span>

          <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
            og:site_name
          </span>
        </div>
      </div>
    </section>
  );
}