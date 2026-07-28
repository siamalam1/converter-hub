import type {
  SitemapValidationIssue,
  SitemapValidationSeverity,
} from "@/lib/seo/sitemap-generator-types";

type SitemapValidationProps = {
  issues: SitemapValidationIssue[];
  showEmptyState?: boolean;
};

type SeverityConfiguration = {
  icon: string;
  label: string;
  cardClassName: string;
  iconClassName: string;
  badgeClassName: string;
  titleClassName: string;
  textClassName: string;
};

const SEVERITY_ORDER: ReadonlyArray<SitemapValidationSeverity> =
  [
    "error",
    "warning",
    "success",
    "info",
  ];

const SEVERITY_CONFIGURATION: Record<
  SitemapValidationSeverity,
  SeverityConfiguration
> = {
  error: {
    icon: "⛔",
    label: "Error",
    cardClassName:
      "border-red-200 bg-red-50",
    iconClassName:
      "bg-red-100 text-red-700",
    badgeClassName:
      "border-red-200 bg-white text-red-700",
    titleClassName:
      "text-red-950",
    textClassName:
      "text-red-800",
  },

  warning: {
    icon: "⚠️",
    label: "Warning",
    cardClassName:
      "border-amber-200 bg-amber-50",
    iconClassName:
      "bg-amber-100 text-amber-700",
    badgeClassName:
      "border-amber-200 bg-white text-amber-700",
    titleClassName:
      "text-amber-950",
    textClassName:
      "text-amber-800",
  },

  success: {
    icon: "✅",
    label: "Success",
    cardClassName:
      "border-emerald-200 bg-emerald-50",
    iconClassName:
      "bg-emerald-100 text-emerald-700",
    badgeClassName:
      "border-emerald-200 bg-white text-emerald-700",
    titleClassName:
      "text-emerald-950",
    textClassName:
      "text-emerald-800",
  },

  info: {
    icon: "ℹ️",
    label: "Information",
    cardClassName:
      "border-blue-200 bg-blue-50",
    iconClassName:
      "bg-blue-100 text-blue-700",
    badgeClassName:
      "border-blue-200 bg-white text-blue-700",
    titleClassName:
      "text-blue-950",
    textClassName:
      "text-blue-800",
  },
};

function getIssueLocationLabel(
  issue: SitemapValidationIssue,
): string | null {
  if (
    typeof issue.urlEntryIndex ===
    "number"
  ) {
    return `URL entry ${issue.urlEntryIndex + 1}`;
  }

  if (
    issue.field === "bulkInput"
  ) {
    return "Bulk URL input";
  }

  if (
    issue.field === "settings"
  ) {
    return "Global settings";
  }

  if (
    issue.field === "general"
  ) {
    return "General configuration";
  }

  return null;
}

function SitemapValidationIssueCard({
  issue,
}: {
  issue: SitemapValidationIssue;
}) {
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
      className={`rounded-2xl border p-4 sm:p-5 ${configuration.cardClassName}`}
    >
      <div className="flex items-start gap-4">
        <div
          aria-hidden="true"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${configuration.iconClassName}`}
        >
          {configuration.icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex min-h-7 items-center justify-center rounded-full border px-2.5 py-1 text-xs font-semibold ${configuration.badgeClassName}`}
            >
              {configuration.label}
            </span>

            {locationLabel && (
              <span className="inline-flex min-h-7 items-center justify-center rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-600">
                {locationLabel}
              </span>
            )}
          </div>

          <h3
            className={`mt-3 text-base font-semibold ${configuration.titleClassName}`}
          >
            {issue.title}
          </h3>

          <p
            className={`mt-1 text-sm leading-6 ${configuration.textClassName}`}
          >
            {issue.message}
          </p>

          {issue.suggestion && (
            <div className="mt-4 rounded-xl border border-current/10 bg-white/70 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                Suggested action
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-700">
                {issue.suggestion}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function SitemapValidation({
  issues,
  showEmptyState = false,
}: SitemapValidationProps) {
  const sortedIssues = [
    ...issues,
  ].sort(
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

  const severityCounts =
    SEVERITY_ORDER.reduce<
      Record<
        SitemapValidationSeverity,
        number
      >
    >(
      (
        currentCounts,
        severity,
      ) => ({
        ...currentCounts,

        [severity]:
          issues.filter(
            (issue) =>
              issue.severity ===
              severity,
          ).length,
      }),
      {
        error: 0,
        warning: 0,
        success: 0,
        info: 0,
      },
    );

  const hasIssues =
    issues.length > 0;

  if (
    !hasIssues &&
    !showEmptyState
  ) {
    return null;
  }

  return (
    <section
      aria-labelledby="sitemap-validation-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Validation report
          </p>

          <h2
            id="sitemap-validation-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Sitemap configuration checks
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Review URL formatting, metadata,
            duplicate entries, hostname
            consistency and other Sitemap
            generation checks.
          </p>
        </div>

        <span className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-semibold text-gray-700">
          {issues.length.toLocaleString()}{" "}
          {issues.length === 1
            ? "result"
            : "results"}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SEVERITY_ORDER.map(
          (severity) => {
            const configuration =
              SEVERITY_CONFIGURATION[
                severity
              ];

            return (
              <div
                key={severity}
                className={`rounded-2xl border p-4 ${configuration.cardClassName}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="text-lg"
                  >
                    {configuration.icon}
                  </span>

                  <p
                    className={`text-xs font-semibold uppercase tracking-wide ${configuration.textClassName}`}
                  >
                    {configuration.label}
                  </p>
                </div>

                <p
                  className={`mt-2 text-2xl font-bold tabular-nums ${configuration.titleClassName}`}
                >
                  {severityCounts[
                    severity
                  ].toLocaleString()}
                </p>
              </div>
            );
          },
        )}
      </div>

      {!hasIssues ? (
        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-200 text-2xl">
            <span aria-hidden="true">
              🔎
            </span>
          </div>

          <h3 className="mt-4 text-base font-semibold text-gray-950">
            Validation has not been run yet
          </h3>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
            Select the validation action to
            analyze URL entries, duplicates,
            metadata fields and hostname
            consistency.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {sortedIssues.map(
            (issue) => (
              <SitemapValidationIssueCard
                key={issue.id}
                issue={issue}
              />
            ),
          )}
        </div>
      )}
    </section>
  );
}