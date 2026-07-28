"use client";

import type {
  TwitterCardValidationIssue,
  TwitterCardValidationSeverity,
} from "@/lib/seo/twitter-card-generator-types";

type TwitterCardValidationProps = {
  validationIssues: TwitterCardValidationIssue[];
  hasValidated: boolean;
  disabled?: boolean;
};

type SeverityConfiguration = {
  label: string;
  singularLabel: string;
  icon: string;
  badgeClassName: string;
  cardClassName: string;
  iconClassName: string;
  titleClassName: string;
  messageClassName: string;
};

const SEVERITY_ORDER: readonly TwitterCardValidationSeverity[] =
  [
    "error",
    "warning",
    "success",
    "info",
  ];

const SEVERITY_CONFIGURATION: Record<
  TwitterCardValidationSeverity,
  SeverityConfiguration
> = {
  error: {
    label:
      "Errors",

    singularLabel:
      "Error",

    icon:
      "✕",

    badgeClassName:
      "border-red-200 bg-red-50 text-red-700",

    cardClassName:
      "border-red-200 bg-red-50",

    iconClassName:
      "bg-red-100 text-red-700",

    titleClassName:
      "text-red-950",

    messageClassName:
      "text-red-800",
  },

  warning: {
    label:
      "Warnings",

    singularLabel:
      "Warning",

    icon:
      "⚠",

    badgeClassName:
      "border-amber-200 bg-amber-50 text-amber-700",

    cardClassName:
      "border-amber-200 bg-amber-50",

    iconClassName:
      "bg-amber-100 text-amber-700",

    titleClassName:
      "text-amber-950",

    messageClassName:
      "text-amber-800",
  },

  success: {
    label:
      "Successes",

    singularLabel:
      "Success",

    icon:
      "✓",

    badgeClassName:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    cardClassName:
      "border-emerald-200 bg-emerald-50",

    iconClassName:
      "bg-emerald-100 text-emerald-700",

    titleClassName:
      "text-emerald-950",

    messageClassName:
      "text-emerald-800",
  },

  info: {
    label:
      "Information",

    singularLabel:
      "Information",

    icon:
      "i",

    badgeClassName:
      "border-blue-200 bg-blue-50 text-blue-700",

    cardClassName:
      "border-blue-200 bg-blue-50",

    iconClassName:
      "bg-blue-100 text-blue-700",

    titleClassName:
      "text-blue-950",

    messageClassName:
      "text-blue-800",
  },
};

function countIssuesBySeverity(
  validationIssues: TwitterCardValidationIssue[],
  severity: TwitterCardValidationSeverity,
): number {
  return validationIssues.filter(
    (issue) =>
      issue.severity ===
      severity,
  ).length;
}

function ValidationIssueCard({
  issue,
}: {
  issue: TwitterCardValidationIssue;
}) {
  const configuration =
    SEVERITY_CONFIGURATION[
      issue.severity
    ];

  return (
    <article
      className={`rounded-2xl border p-4 sm:p-5 ${configuration.cardClassName}`}
    >
      <div className="flex items-start gap-4">
        <div
          aria-hidden="true"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${configuration.iconClassName}`}
        >
          {configuration.icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`text-sm font-semibold ${configuration.titleClassName}`}
            >
              {issue.title}
            </h3>

            <span
              className={`inline-flex min-h-6 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${configuration.badgeClassName}`}
            >
              {
                configuration.singularLabel
              }
            </span>
          </div>

          <p
            className={`mt-2 text-sm leading-6 ${configuration.messageClassName}`}
          >
            {issue.message}
          </p>

          {issue.suggestion && (
            <div className="mt-3 rounded-xl border border-white/70 bg-white/60 px-3.5 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                Suggested action
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-700">
                {issue.suggestion}
              </p>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-600">
            <span className="rounded-full border border-white/80 bg-white/60 px-2.5 py-1 font-mono">
              {issue.field}
            </span>

            <span className="break-all font-mono text-[11px] text-gray-500">
              {issue.id}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TwitterCardValidation({
  validationIssues,
  hasValidated,
  disabled = false,
}: TwitterCardValidationProps) {
  const errorCount =
    countIssuesBySeverity(
      validationIssues,
      "error",
    );

  const warningCount =
    countIssuesBySeverity(
      validationIssues,
      "warning",
    );

  const successCount =
    countIssuesBySeverity(
      validationIssues,
      "success",
    );

  const infoCount =
    countIssuesBySeverity(
      validationIssues,
      "info",
    );

  const hasBlockingErrors =
    errorCount > 0;

  const statusTitle =
    !hasValidated
      ? "Validation has not run yet"
      : hasBlockingErrors
        ? "Configuration needs attention"
        : "Configuration is ready";

  const statusDescription =
    !hasValidated
      ? "Use the validation control to review required fields, URLs, text lengths, image settings and card-type-specific metadata."
      : hasBlockingErrors
        ? "Correct every blocking error before generating the final Twitter Card metadata."
        : warningCount > 0
          ? "No blocking errors were found. Review the remaining warnings before publishing."
          : "No blocking errors or warnings were found in the current configuration.";

  return (
    <section
      aria-labelledby="twitter-card-validation-heading"
      aria-busy={disabled}
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Quality checks
            </p>

            <h2
              id="twitter-card-validation-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Twitter Card validation report
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Review blocking errors, editorial
              warnings, successful checks and
              additional configuration guidance.
            </p>
          </div>

          <span
            className={`inline-flex min-h-9 shrink-0 items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${
              !hasValidated
                ? "border-gray-200 bg-gray-50 text-gray-600"
                : hasBlockingErrors
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {!hasValidated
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
      </div>

      <div className="p-5 sm:p-6">
        <div
          role={
            hasValidated &&
            hasBlockingErrors
              ? "alert"
              : "status"
          }
          aria-live="polite"
          className={`rounded-2xl border p-5 ${
            !hasValidated
              ? "border-gray-200 bg-gray-50"
              : hasBlockingErrors
                ? "border-red-200 bg-red-50"
                : warningCount > 0
                  ? "border-amber-200 bg-amber-50"
                  : "border-emerald-200 bg-emerald-50"
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              aria-hidden="true"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${
                !hasValidated
                  ? "bg-gray-200 text-gray-700"
                  : hasBlockingErrors
                    ? "bg-red-100 text-red-700"
                    : warningCount > 0
                      ? "bg-amber-100 text-amber-700"
                      : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {!hasValidated
                ? "?"
                : hasBlockingErrors
                  ? "✕"
                  : warningCount > 0
                    ? "!"
                    : "✓"}
            </div>

            <div>
              <h3
                className={`text-base font-semibold ${
                  !hasValidated
                    ? "text-gray-950"
                    : hasBlockingErrors
                      ? "text-red-950"
                      : warningCount > 0
                        ? "text-amber-950"
                        : "text-emerald-950"
                }`}
              >
                {statusTitle}
              </h3>

              <p
                className={`mt-1 text-sm leading-6 ${
                  !hasValidated
                    ? "text-gray-600"
                    : hasBlockingErrors
                      ? "text-red-800"
                      : warningCount > 0
                        ? "text-amber-800"
                        : "text-emerald-800"
                }`}
              >
                {statusDescription}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SEVERITY_ORDER.map(
            (severity) => {
              const configuration =
                SEVERITY_CONFIGURATION[
                  severity
                ];

              const count =
                severity === "error"
                  ? errorCount
                  : severity === "warning"
                    ? warningCount
                    : severity === "success"
                      ? successCount
                      : infoCount;

              return (
                <div
                  key={severity}
                  className={`rounded-2xl border p-4 ${configuration.badgeClassName}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wide">
                      {
                        configuration.label
                      }
                    </p>

                    <span
                      aria-hidden="true"
                      className="text-sm font-bold"
                    >
                      {
                        configuration.icon
                      }
                    </span>
                  </div>

                  <p className="mt-2 text-2xl font-bold tabular-nums">
                    {count.toLocaleString()}
                  </p>
                </div>
              );
            },
          )}
        </div>

        {!hasValidated ? (
          <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-200 text-2xl">
              <span aria-hidden="true">
                🔎
              </span>
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-950">
              No validation report yet
            </h3>

            <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-gray-600">
              Validate the current form to
              inspect core metadata, usernames,
              image settings, App Card fields
              and Player Card requirements.
            </p>
          </div>
        ) : validationIssues.length ===
          0 ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-2xl text-emerald-700">
              <span aria-hidden="true">
                ✓
              </span>
            </div>

            <h3 className="mt-4 text-lg font-semibold text-emerald-950">
              No validation issues
            </h3>

            <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-emerald-800">
              The current Twitter Card
              configuration did not produce any
              validation messages.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {SEVERITY_ORDER.map(
              (severity) => {
                const issuesForSeverity =
                  validationIssues.filter(
                    (issue) =>
                      issue.severity ===
                      severity,
                  );

                if (
                  issuesForSeverity.length ===
                  0
                ) {
                  return null;
                }

                const configuration =
                  SEVERITY_CONFIGURATION[
                    severity
                  ];

                return (
                  <section
                    key={severity}
                    aria-labelledby={`twitter-card-validation-${severity}-heading`}
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <h3
                        id={`twitter-card-validation-${severity}-heading`}
                        className="text-sm font-semibold text-gray-950"
                      >
                        {
                          configuration.label
                        }
                      </h3>

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${configuration.badgeClassName}`}
                      >
                        {issuesForSeverity.length.toLocaleString()}{" "}
                        {issuesForSeverity.length ===
                        1
                          ? "item"
                          : "items"}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {issuesForSeverity.map(
                        (issue) => (
                          <ValidationIssueCard
                            key={
                              issue.id
                            }
                            issue={
                              issue
                            }
                          />
                        ),
                      )}
                    </div>
                  </section>
                );
              },
            )}
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-950">
            Validation scope
          </p>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            This report checks the values
            entered in the browser. It cannot
            verify whether Twitter/X can crawl
            the deployed page, fetch a remote
            image, embed a player or access an
            application store listing.
          </p>
        </div>
      </div>
    </section>
  );
}