import type {
  RobotsTxtValidationIssue,
  RobotsTxtValidationSeverity,
} from "@/lib/seo/robots-txt-generator-types";

type RobotsTxtValidationProps = {
  issues: RobotsTxtValidationIssue[];
  showEmptyState?: boolean;
};

type ValidationTone = {
  container: string;
  badge: string;
  icon: string;
  label: string;
};

const VALIDATION_TONES: Record<
  RobotsTxtValidationSeverity,
  ValidationTone
> = {
  error: {
    container:
      "border-red-200 bg-red-50",
    badge:
      "border-red-200 bg-white text-red-700",
    icon:
      "⛔",
    label:
      "Error",
  },

  warning: {
    container:
      "border-amber-200 bg-amber-50",
    badge:
      "border-amber-200 bg-white text-amber-700",
    icon:
      "⚠️",
    label:
      "Warning",
  },

  success: {
    container:
      "border-emerald-200 bg-emerald-50",
    badge:
      "border-emerald-200 bg-white text-emerald-700",
    icon:
      "✅",
    label:
      "Passed",
  },

  info: {
    container:
      "border-blue-200 bg-blue-50",
    badge:
      "border-blue-200 bg-white text-blue-700",
    icon:
      "ℹ️",
    label:
      "Information",
  },
};

function getIssueCount(
  issues: RobotsTxtValidationIssue[],
  severity: RobotsTxtValidationSeverity,
): number {
  return issues.filter(
    (issue) =>
      issue.severity === severity,
  ).length;
}

function getIssueLocation(
  issue: RobotsTxtValidationIssue,
): string | null {
  const locationParts: string[] =
    [];

  if (issue.crawlerGroupId) {
    locationParts.push(
      `Group: ${issue.crawlerGroupId}`,
    );
  }

  if (issue.ruleId) {
    locationParts.push(
      `Rule: ${issue.ruleId}`,
    );
  }

  if (
    typeof issue.sitemapIndex ===
    "number"
  ) {
    locationParts.push(
      `Sitemap: ${issue.sitemapIndex + 1}`,
    );
  }

  if (locationParts.length === 0) {
    return null;
  }

  return locationParts.join(" · ");
}

function EmptyValidationState() {
  return (
    <div
      role="status"
      className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
        <span aria-hidden="true">
          🔎
        </span>
      </div>

      <h3 className="mt-4 text-base font-semibold text-gray-950">
        No validation report yet
      </h3>

      <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
        Validate the current crawler
        configuration or generate the
        robots.txt file to review errors,
        warnings, passed checks and
        informational notices.
      </p>
    </div>
  );
}

export default function RobotsTxtValidation({
  issues,
  showEmptyState = false,
}: RobotsTxtValidationProps) {
  const errorCount =
    getIssueCount(
      issues,
      "error",
    );

  const warningCount =
    getIssueCount(
      issues,
      "warning",
    );

  const successCount =
    getIssueCount(
      issues,
      "success",
    );

  const infoCount =
    getIssueCount(
      issues,
      "info",
    );

  const sortedIssues =
    [...issues].sort(
      (firstIssue, secondIssue) => {
        const severityOrder: Record<
          RobotsTxtValidationSeverity,
          number
        > = {
          error:
            0,

          warning:
            1,

          info:
            2,

          success:
            3,
        };

        return (
          severityOrder[
            firstIssue.severity
          ] -
          severityOrder[
            secondIssue.severity
          ]
        );
      },
    );

  return (
    <section
      aria-labelledby="robots-validation-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Configuration review
        </p>

        <h2
          id="robots-validation-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          robots.txt validation report
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Review crawler groups, paths,
          Sitemap URLs, Host configuration,
          duplicate rules and possible
          crawling restrictions.
        </p>
      </div>

      {issues.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
              Errors
            </p>

            <p className="mt-2 text-2xl font-bold text-red-950">
              {errorCount}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Warnings
            </p>

            <p className="mt-2 text-2xl font-bold text-amber-950">
              {warningCount}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Passed
            </p>

            <p className="mt-2 text-2xl font-bold text-emerald-950">
              {successCount}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Information
            </p>

            <p className="mt-2 text-2xl font-bold text-blue-950">
              {infoCount}
            </p>
          </div>
        </div>
      )}

      <div className="mt-6">
        {issues.length > 0 ? (
          <div className="space-y-4">
            {sortedIssues.map(
              (issue) => {
                const tone =
                  VALIDATION_TONES[
                    issue.severity
                  ];

                const location =
                  getIssueLocation(
                    issue,
                  );

                return (
                  <article
                    key={issue.id}
                    className={`rounded-2xl border p-5 shadow-sm ${tone.container}`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <span
                        aria-hidden="true"
                        className="text-2xl"
                      >
                        {tone.icon}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-base font-semibold text-gray-950">
                              {issue.title}
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-gray-700">
                              {issue.message}
                            </p>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold ${tone.badge}`}
                          >
                            {tone.label}
                          </span>
                        </div>

                        {issue.suggestion && (
                          <div className="mt-4 rounded-xl border border-white bg-white/80 px-4 py-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Recommendation
                            </p>

                            <p className="mt-1 text-sm leading-6 text-gray-700">
                              {issue.suggestion}
                            </p>
                          </div>
                        )}

                        {location && (
                          <p className="mt-3 break-all font-mono text-xs leading-5 text-gray-600">
                            {location}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              },
            )}
          </div>
        ) : showEmptyState ? (
          <EmptyValidationState />
        ) : null}
      </div>

      {issues.length > 0 && (
        <div
          className={`mt-6 rounded-2xl border p-4 ${
            errorCount > 0
              ? "border-red-200 bg-red-50"
              : warningCount > 0
                ? "border-amber-200 bg-amber-50"
                : "border-emerald-200 bg-emerald-50"
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="text-xl"
            >
              {errorCount > 0
                ? "⛔"
                : warningCount > 0
                  ? "⚠️"
                  : "✅"}
            </span>

            <div>
              <p className="text-sm font-semibold text-gray-950">
                {errorCount > 0
                  ? "Resolve errors before generation"
                  : warningCount > 0
                    ? "Generation is possible, but review the warnings"
                    : "No blocking validation error detected"}
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-700">
                {errorCount > 0
                  ? `${errorCount} blocking error${errorCount === 1 ? "" : "s"} must be fixed before a final robots.txt file can be generated.`
                  : warningCount > 0
                    ? `${warningCount} warning${warningCount === 1 ? "" : "s"} may affect crawling behavior or configuration clarity.`
                    : "The current configuration passed all blocking validation checks."}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}