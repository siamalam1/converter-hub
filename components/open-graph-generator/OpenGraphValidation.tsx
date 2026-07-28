"use client";

import type {
  OpenGraphValidationField,
  OpenGraphValidationIssue,
  OpenGraphValidationSeverity,
} from "@/lib/seo/open-graph-generator-types";

type OpenGraphValidationProps = {
  issues: OpenGraphValidationIssue[];
  showEmptyState?: boolean;
};

type SeverityConfiguration = {
  label: string;
  icon: string;
  cardClassName: string;
  iconClassName: string;
  badgeClassName: string;
  titleClassName: string;
  messageClassName: string;
  suggestionClassName: string;
};

const SEVERITY_ORDER: OpenGraphValidationSeverity[] =
  [
    "error",
    "warning",
    "success",
    "info",
  ];

const SEVERITY_CONFIGURATION: Record<
  OpenGraphValidationSeverity,
  SeverityConfiguration
> = {
  error: {
    label:
      "Error",

    icon:
      "✕",

    cardClassName:
      "border-red-200 bg-red-50",

    iconClassName:
      "bg-red-100 text-red-700",

    badgeClassName:
      "border-red-200 bg-white text-red-700",

    titleClassName:
      "text-red-950",

    messageClassName:
      "text-red-800",

    suggestionClassName:
      "border-red-200 bg-white text-red-800",
  },

  warning: {
    label:
      "Warning",

    icon:
      "!",

    cardClassName:
      "border-amber-200 bg-amber-50",

    iconClassName:
      "bg-amber-100 text-amber-700",

    badgeClassName:
      "border-amber-200 bg-white text-amber-700",

    titleClassName:
      "text-amber-950",

    messageClassName:
      "text-amber-800",

    suggestionClassName:
      "border-amber-200 bg-white text-amber-800",
  },

  success: {
    label:
      "Success",

    icon:
      "✓",

    cardClassName:
      "border-emerald-200 bg-emerald-50",

    iconClassName:
      "bg-emerald-100 text-emerald-700",

    badgeClassName:
      "border-emerald-200 bg-white text-emerald-700",

    titleClassName:
      "text-emerald-950",

    messageClassName:
      "text-emerald-800",

    suggestionClassName:
      "border-emerald-200 bg-white text-emerald-800",
  },

  info: {
    label:
      "Information",

    icon:
      "i",

    cardClassName:
      "border-blue-200 bg-blue-50",

    iconClassName:
      "bg-blue-100 text-blue-700",

    badgeClassName:
      "border-blue-200 bg-white text-blue-700",

    titleClassName:
      "text-blue-950",

    messageClassName:
      "text-blue-800",

    suggestionClassName:
      "border-blue-200 bg-white text-blue-800",
  },
};

const FIELD_LABELS: Record<
  OpenGraphValidationField,
  string
> = {
  title:
    "Page title",

  description:
    "Page description",

  pageUrl:
    "Canonical page URL",

  type:
    "Open Graph type",

  siteName:
    "Website name",

  imageUrl:
    "Primary image URL",

  secureImageUrl:
    "Secure image URL",

  imageType:
    "Image type",

  imageWidth:
    "Image width",

  imageHeight:
    "Image height",

  imageAlt:
    "Image alternative text",

  locale:
    "Primary locale",

  alternateLocale:
    "Alternate locale",

  determiner:
    "Determiner",

  audioUrl:
    "Audio URL",

  videoUrl:
    "Video URL",

  publishedTime:
    "Published time",

  modifiedTime:
    "Modified time",

  expirationTime:
    "Expiration time",

  authorUrl:
    "Article author URL",

  articleSection:
    "Article section",

  articleTag:
    "Article tag",

  note:
    "Note",

  general:
    "General configuration",
} as Record<
  OpenGraphValidationField,
  string
>;

function getSeverityCount(
  issues: OpenGraphValidationIssue[],
  severity: OpenGraphValidationSeverity,
): number {
  return issues.filter(
    (issue) =>
      issue.severity ===
      severity,
  ).length;
}

function getIssueLocationLabel(
  issue: OpenGraphValidationIssue,
): string {
  const fieldLabel =
    FIELD_LABELS[
      issue.field
    ] ??
    issue.field;

  if (
    typeof issue.itemIndex ===
    "number"
  ) {
    return `${fieldLabel} ${(
      issue.itemIndex + 1
    ).toLocaleString()}`;
  }

  return fieldLabel;
}

export default function OpenGraphValidation({
  issues,
  showEmptyState = true,
}: OpenGraphValidationProps) {
  const sortedIssues =
    [...issues].sort(
      (
        firstIssue,
        secondIssue,
      ) =>
        SEVERITY_ORDER.indexOf(
          firstIssue.severity,
        ) -
        SEVERITY_ORDER.indexOf(
          secondIssue.severity,
        ),
    );

  const errorCount =
    getSeverityCount(
      issues,
      "error",
    );

  const warningCount =
    getSeverityCount(
      issues,
      "warning",
    );

  const successCount =
    getSeverityCount(
      issues,
      "success",
    );

  const infoCount =
    getSeverityCount(
      issues,
      "info",
    );

  const hasIssues =
    sortedIssues.length > 0;

  const hasBlockingErrors =
    errorCount > 0;

  return (
    <section
      aria-labelledby="open-graph-validation-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Configuration review
            </p>

            <h2
              id="open-graph-validation-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Validation report
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Review blocking errors, quality
              warnings, successful checks and
              informational recommendations
              before generating the final
              metadata.
            </p>
          </div>

          <span
            className={`inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold ${
              !hasIssues
                ? "border-gray-200 bg-gray-50 text-gray-600"
                : hasBlockingErrors
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {!hasIssues
              ? "Not validated"
              : hasBlockingErrors
                ? `${errorCount.toLocaleString()} blocking ${
                    errorCount === 1
                      ? "error"
                      : "errors"
                  }`
                : "Ready to generate"}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
              Errors
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-red-950">
              {errorCount.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Warnings
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-amber-950">
              {warningCount.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Success
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-950">
              {successCount.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Information
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-blue-950">
              {infoCount.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {!hasIssues &&
        showEmptyState && (
          <div className="p-5 sm:p-6">
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-200 text-3xl">
                <span aria-hidden="true">
                  🔎
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold text-gray-950">
                Validation has not run yet
              </h3>

              <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-gray-600">
                Complete the Open Graph fields
                and use the validation action.
                The report will identify missing
                properties, invalid URLs,
                metadata-length concerns and
                type-specific issues.
              </p>
            </div>
          </div>
        )}

      {hasIssues && (
        <div
          aria-live="polite"
          className="space-y-4 p-5 sm:p-6"
        >
          {sortedIssues.map(
            (
              issue,
              issueIndex,
            ) => {
              const configuration =
                SEVERITY_CONFIGURATION[
                  issue.severity
                ];

              const locationLabel =
                getIssueLocationLabel(
                  issue,
                );

              return (
                <article
                  key={
                    issue.id ||
                    `${issue.severity}-${issue.field}-${issueIndex}`
                  }
                  className={`rounded-2xl border p-4 sm:p-5 ${configuration.cardClassName}`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      aria-hidden="true"
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${configuration.iconClassName}`}
                    >
                      {
                        configuration.icon
                      }
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${configuration.badgeClassName}`}
                        >
                          {
                            configuration.label
                          }
                        </span>

                        <span className="inline-flex min-h-7 items-center rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-gray-600">
                          {locationLabel}
                        </span>
                      </div>

                      <h3
                        className={`mt-3 text-base font-semibold ${configuration.titleClassName}`}
                      >
                        {issue.title}
                      </h3>

                      <p
                        className={`mt-2 text-sm leading-6 ${configuration.messageClassName}`}
                      >
                        {issue.message}
                      </p>

                      {issue.suggestion && (
                        <div
                          className={`mt-4 rounded-xl border px-4 py-3 ${configuration.suggestionClassName}`}
                        >
                          <p className="text-xs font-semibold uppercase tracking-wide">
                            Recommendation
                          </p>

                          <p className="mt-1 text-sm leading-6">
                            {
                              issue.suggestion
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            },
          )}
        </div>
      )}

      <div
        className={`border-t px-5 py-4 sm:px-6 ${
          hasBlockingErrors
            ? "border-red-200 bg-red-50"
            : hasIssues
              ? "border-emerald-200 bg-emerald-50"
              : "border-gray-200 bg-gray-50"
        }`}
      >
        <p
          className={`text-sm leading-6 ${
            hasBlockingErrors
              ? "text-red-800"
              : hasIssues
                ? "text-emerald-800"
                : "text-gray-600"
          }`}
        >
          {hasBlockingErrors
            ? "Correct every error before generating the final Open Graph metadata. Warnings do not block generation but should be reviewed."
            : hasIssues
              ? "No blocking validation errors were found. Review warnings and informational guidance before publishing."
              : "Validation results will appear here after the configuration is checked."}
        </p>
      </div>
    </section>
  );
}