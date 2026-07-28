"use client";

import {
  getPreviewDisplayUrl,
  getPreviewHostname,
  normalizeWhitespace,
} from "@/lib/seo/meta-tag-generator-utils";

import type {
  MetaTagFormData,
  MetaTagPreviewMode,
} from "@/lib/seo/meta-tag-generator-types";

type MetaTagPreviewProps = {
  formData: MetaTagFormData;
  previewMode: MetaTagPreviewMode;

  onPreviewModeChange: (
    mode: MetaTagPreviewMode,
  ) => void;

  disabled?: boolean;
};

type PreviewModeButtonProps = {
  mode: MetaTagPreviewMode;
  currentMode: MetaTagPreviewMode;
  label: string;
  icon: string;

  onSelect: (
    mode: MetaTagPreviewMode,
  ) => void;

  disabled: boolean;
};

const DESKTOP_TITLE_PREVIEW_LIMIT = 60;
const MOBILE_TITLE_PREVIEW_LIMIT = 55;

const DESKTOP_DESCRIPTION_PREVIEW_LIMIT = 160;
const MOBILE_DESCRIPTION_PREVIEW_LIMIT = 120;

const FALLBACK_TITLE =
  "Example Page Title | Brand Name";

const FALLBACK_DESCRIPTION =
  "Your meta description preview will appear here. Add a clear page summary to show how the result may look in search.";

function truncatePreviewText(
  value: string,
  maximumLength: number,
): string {
  const normalizedValue =
    normalizeWhitespace(value);

  if (
    normalizedValue.length <=
    maximumLength
  ) {
    return normalizedValue;
  }

  const shortenedValue =
    normalizedValue
      .slice(
        0,
        Math.max(
          0,
          maximumLength - 1,
        ),
      )
      .trimEnd();

  const lastSpaceIndex =
    shortenedValue.lastIndexOf(
      " ",
    );

  const safelyShortenedValue =
    lastSpaceIndex > 30
      ? shortenedValue.slice(
          0,
          lastSpaceIndex,
        )
      : shortenedValue;

  return `${safelyShortenedValue}…`;
}

function formatSearchBreadcrumb(
  displayUrl: string,
): string {
  try {
    const parsedUrl =
      new URL(displayUrl);

    const pathParts =
      parsedUrl.pathname
        .split("/")
        .filter(
          (pathPart) =>
            pathPart.length > 0,
        );

    if (
      pathParts.length === 0
    ) {
      return parsedUrl.hostname;
    }

    const readablePath =
      pathParts
        .slice(0, 3)
        .map((pathPart) =>
          decodeURIComponent(
            pathPart,
          )
            .replace(
              /[-_]+/gu,
              " ",
            )
            .trim(),
        )
        .filter(
          (pathPart) =>
            pathPart.length > 0,
        )
        .join(" › ");

    return readablePath.length > 0
      ? `${parsedUrl.hostname} › ${readablePath}`
      : parsedUrl.hostname;
  } catch {
    return "example.com › page";
  }
}

function PreviewModeButton({
  mode,
  currentMode,
  label,
  icon,
  onSelect,
  disabled,
}: PreviewModeButtonProps) {
  const isSelected =
    currentMode === mode;

  return (
    <button
      type="button"
      onClick={() => {
        onSelect(mode);
      }}
      disabled={disabled}
      aria-pressed={isSelected}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        isSelected
          ? "border-blue-500 bg-blue-50 text-blue-800 ring-2 ring-blue-100"
          : "border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
      }`}
    >
      <span aria-hidden="true">
        {icon}
      </span>

      {label}
    </button>
  );
}

function SearchSiteIdentity({
  hostname,
  compact = false,
}: {
  hostname: string;
  compact?: boolean;
}) {
  const firstLetter =
    hostname
      .replace(/^www\./u, "")
      .charAt(0)
      .toUpperCase() || "W";

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className={`flex shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-50 font-semibold text-gray-700 ${
          compact
            ? "h-7 w-7 text-xs"
            : "h-8 w-8 text-sm"
        }`}
      >
        {firstLetter}
      </div>

      <div className="min-w-0">
        <p
          className={`truncate font-medium text-gray-800 ${
            compact
              ? "text-xs"
              : "text-sm"
          }`}
        >
          {hostname}
        </p>
      </div>
    </div>
  );
}

function DesktopSearchPreview({
  title,
  description,
  hostname,
  breadcrumb,
}: {
  title: string;
  description: string;
  hostname: string;
  breadcrumb: string;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <SearchSiteIdentity
        hostname={hostname}
      />

      <p className="mt-2 truncate text-xs leading-5 text-gray-600">
        {breadcrumb}
      </p>

      <h3 className="mt-2 wrap-break-word text-xl font-normal leading-7 text-[#1a0dab]">
        {title}
      </h3>

      <p className="mt-2 wrap-break-word text-sm leading-6 text-gray-600">
        {description}
      </p>
    </div>
  );
}

function MobileSearchPreview({
  title,
  description,
  hostname,
  breadcrumb,
}: {
  title: string;
  description: string;
  hostname: string;
  breadcrumb: string;
}) {
  return (
    <div className="mx-auto w-full max-w-sm rounded-[2rem] border border-gray-300 bg-gray-950 p-2 shadow-xl">
      <div className="overflow-hidden rounded-[1.55rem] bg-white">
        <div className="border-b border-gray-200 px-4 py-3">
          <div className="mx-auto h-1.5 w-16 rounded-full bg-gray-300" />
        </div>

        <div className="px-4 py-5">
          <SearchSiteIdentity
            hostname={hostname}
            compact
          />

          <p className="mt-2 truncate text-[11px] leading-5 text-gray-600">
            {breadcrumb}
          </p>

          <h3 className="mt-2 wrap-break-word text-lg font-normal leading-6 text-[#1a0dab]">
            {title}
          </h3>

          <p className="mt-2 wrap-break-word text-[13px] leading-5 text-gray-600">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function MetaTagPreview({
  formData,
  previewMode,
  onPreviewModeChange,
  disabled = false,
}: MetaTagPreviewProps) {
  const normalizedTitle =
    normalizeWhitespace(
      formData.title,
    );

  const normalizedDescription =
    normalizeWhitespace(
      formData.description,
    );

  const displayUrl =
    getPreviewDisplayUrl(
      formData.canonicalUrl,
    );

  const hostname =
    getPreviewHostname(
      formData.canonicalUrl,
    );

  const breadcrumb =
    formatSearchBreadcrumb(
      displayUrl,
    );

  const titleLimit =
    previewMode === "mobile"
      ? MOBILE_TITLE_PREVIEW_LIMIT
      : DESKTOP_TITLE_PREVIEW_LIMIT;

  const descriptionLimit =
    previewMode === "mobile"
      ? MOBILE_DESCRIPTION_PREVIEW_LIMIT
      : DESKTOP_DESCRIPTION_PREVIEW_LIMIT;

  const previewTitle =
    truncatePreviewText(
      normalizedTitle ||
        FALLBACK_TITLE,
      titleLimit,
    );

  const previewDescription =
    truncatePreviewText(
      normalizedDescription ||
        FALLBACK_DESCRIPTION,
      descriptionLimit,
    );

  const titleMayBeTruncated =
    normalizedTitle.length >
    titleLimit;

  const descriptionMayBeTruncated =
    normalizedDescription.length >
    descriptionLimit;

  const isNoindex =
    formData.robots.index ===
    "noindex";

  return (
    <section
      aria-labelledby="meta-tag-preview-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Search preview
          </p>

          <h2
            id="meta-tag-preview-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Preview a possible search result
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Review how the current title,
            canonical URL and description may
            appear on desktop or mobile search
            results.
          </p>
        </div>

        <div
          role="group"
          aria-label="Search preview device"
          className="flex flex-wrap gap-2"
        >
          <PreviewModeButton
            mode="desktop"
            currentMode={
              previewMode
            }
            label="Desktop"
            icon="🖥️"
            onSelect={
              onPreviewModeChange
            }
            disabled={disabled}
          />

          <PreviewModeButton
            mode="mobile"
            currentMode={
              previewMode
            }
            label="Mobile"
            icon="📱"
            onSelect={
              onPreviewModeChange
            }
            disabled={disabled}
          />
        </div>
      </div>

      {isNoindex && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="text-xl"
            >
              ⚠️
            </span>

            <div>
              <p className="text-sm font-semibold text-amber-950">
                Search preview shown despite noindex
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-800">
                The current robots directive
                asks search engines not to index
                this page. This preview is only a
                visual example and may never
                appear in search results.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-3xl border border-gray-200 bg-gray-50 p-4 sm:p-6">
        {previewMode ===
        "desktop" ? (
          <DesktopSearchPreview
            title={previewTitle}
            description={
              previewDescription
            }
            hostname={hostname}
            breadcrumb={breadcrumb}
          />
        ) : (
          <MobileSearchPreview
            title={previewTitle}
            description={
              previewDescription
            }
            hostname={hostname}
            breadcrumb={breadcrumb}
          />
        )}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Preview mode
          </p>

          <p className="mt-2 text-sm font-semibold text-gray-950">
            {previewMode ===
            "desktop"
              ? "Desktop result"
              : "Mobile result"}
          </p>
        </div>

        <div
          className={`rounded-xl border px-4 py-4 ${
            titleMayBeTruncated
              ? "border-amber-200 bg-amber-50"
              : "border-gray-200 bg-gray-50"
          }`}
        >
          <p
            className={`text-xs font-semibold uppercase tracking-wide ${
              titleMayBeTruncated
                ? "text-amber-700"
                : "text-gray-500"
            }`}
          >
            Preview title
          </p>

          <p
            className={`mt-2 text-sm font-semibold ${
              titleMayBeTruncated
                ? "text-amber-950"
                : "text-gray-950"
            }`}
          >
            {normalizedTitle.length.toLocaleString()}{" "}
            characters
          </p>

          {titleMayBeTruncated && (
            <p className="mt-1 text-xs leading-5 text-amber-800">
              The visual preview has been
              shortened.
            </p>
          )}
        </div>

        <div
          className={`rounded-xl border px-4 py-4 ${
            descriptionMayBeTruncated
              ? "border-amber-200 bg-amber-50"
              : "border-gray-200 bg-gray-50"
          }`}
        >
          <p
            className={`text-xs font-semibold uppercase tracking-wide ${
              descriptionMayBeTruncated
                ? "text-amber-700"
                : "text-gray-500"
            }`}
          >
            Preview description
          </p>

          <p
            className={`mt-2 text-sm font-semibold ${
              descriptionMayBeTruncated
                ? "text-amber-950"
                : "text-gray-950"
            }`}
          >
            {normalizedDescription.length.toLocaleString()}{" "}
            characters
          </p>

          {descriptionMayBeTruncated && (
            <p className="mt-1 text-xs leading-5 text-amber-800">
              The visual preview has been
              shortened.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Display hostname
          </p>

          <p className="mt-2 break-all text-sm font-semibold text-gray-950">
            {hostname}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="text-xl"
          >
            ℹ️
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Search engines control the final display
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              Search engines may rewrite titles,
              descriptions, breadcrumbs or URLs
              based on the query, device, content
              and page quality. This preview is an
              approximation, not a guaranteed final
              search result.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}