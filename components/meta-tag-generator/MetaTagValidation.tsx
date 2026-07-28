import type {
  MetaTagValidationField,
  MetaTagValidationIssue,
  MetaTagValidationSeverity,
} from "@/lib/seo/meta-tag-generator-types";

type MetaTagValidationProps = {
  issues: MetaTagValidationIssue[];
  showEmptyState?: boolean;
};

type SeverityConfiguration = {
  label: string;
  icon: string;
  cardClassName: string;
  badgeClassName: string;
  titleClassName: string;
  messageClassName: string;
};

const SEVERITY_CONFIGURATION: Record<
  MetaTagValidationSeverity,
  SeverityConfiguration
> = {
  error: {
    label:
      "Error",

    icon:
      "❌",

    cardClassName:
      "border-red-200 bg-red-50",

    badgeClassName:
      "bg-red-100 text-red-800",

    titleClassName:
      "text-red-950",

    messageClassName:
      "text-red-800",
  },

  warning: {
    label:
      "Warning",

    icon:
      "⚠️",

    cardClassName:
      "border-amber-200 bg-amber-50",

    badgeClassName:
      "bg-amber-100 text-amber-800",

    titleClassName:
      "text-amber-950",

    messageClassName:
      "text-amber-800",
  },

  success: {
    label:
      "Passed",

    icon:
      "✅",

    cardClassName:
      "border-emerald-200 bg-emerald-50",

    badgeClassName:
      "bg-emerald-100 text-emerald-800",

    titleClassName:
      "text-emerald-950",

    messageClassName:
      "text-emerald-800",
  },

  info: {
    label:
      "Information",

    icon:
      "ℹ️",

    cardClassName:
      "border-blue-200 bg-blue-50",

    badgeClassName:
      "bg-blue-100 text-blue-800",

    titleClassName:
      "text-blue-950",

    messageClassName:
      "text-blue-800",
  },
};

const FIELD_LABELS: Record<
  MetaTagValidationField,
  string
> = {
  title:
    "Page title",

  description:
    "Meta description",

  keywords:
    "Keywords",

  author:
    "Author",

  canonicalUrl:
    "Canonical URL",

  language:
    "Language",

  charset:
    "Character encoding",

  viewport:
    "Viewport",

  themeColor:
    "Theme color",

  applicationName:
    "Application name",

  generator:
    "Generator",

  referrerPolicy:
    "Referrer policy",

  robots:
    "Robots directives",

  general:
    "General",
};

function countIssuesBySeverity(
  issues: MetaTagValidationIssue[],
  severity: MetaTagValidationSeverity,
): number {
  return issues.filter(
    (issue) =>
      issue.severity ===
      severity,
  ).length;
}

function ValidationSummary({
  issues,
}: {
  issues: MetaTagValidationIssue[];
}) {
  const errorCount =
    countIssuesBySeverity(
      issues,
      "error",
    );

  const warningCount =
    countIssuesBySeverity(
      issues,
      "warning",
    );

  const successCount =
    countIssuesBySeverity(
      issues,
      "success",
    );

  const infoCount =
    countIssuesBySeverity(
      issues,
      "info",
    );

  const hasBlockingErrors =
    errorCount > 0;

  return (
    <div
      className={`rounded-2xl border p-5 ${
        hasBlockingErrors
          ? "border-red-200 bg-red-50"
          : warningCount > 0
            ? "border-amber-200 bg-amber-50"
            : "border-emerald-200 bg-emerald-50"
      }`}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="text-2xl"
          >
            {hasBlockingErrors
              ? "❌"
              : warningCount > 0
                ? "⚠️"
                : "✅"}
          </span>

          <div>
            <p
              className={`font-semibold ${
                hasBlockingErrors
                  ? "text-red-950"
                  : warningCount > 0
                    ? "text-amber-950"
                    : "text-emerald-950"
              }`}
            >
              {hasBlockingErrors
                ? "Meta tags need corrections"
                : warningCount > 0
                  ? "Meta tags can be improved"
                  : "Meta-tag checks look good"}
            </p>

            <p
              className={`mt-1 text-sm leading-6 ${
                hasBlockingErrors
                  ? "text-red-800"
                  : warningCount > 0
                    ? "text-amber-800"
                    : "text-emerald-800"
              }`}
            >
              {hasBlockingErrors
                ? "Resolve required-field or URL errors before generating production-ready code."
                : warningCount > 0
                  ? "Generation may still be possible, but review the recommendations below."
                  : "No blocking validation problems were detected in the current metadata."}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-xl border border-red-200 bg-white px-3 py-3 text-center">
            <dt className="text-xs font-semibold uppercase tracking-wide text-red-700">
              Errors
            </dt>

            <dd className="mt-1 text-xl font-bold text-red-950">
              {errorCount}
            </dd>
          </div>

          <div className="rounded-xl border border-amber-200 bg-white px-3 py-3 text-center">
            <dt className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Warnings
            </dt>

            <dd className="mt-1 text-xl font-bold text-amber-950">
              {warningCount}
            </dd>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-white px-3 py-3 text-center">
            <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Passed
            </dt>

            <dd className="mt-1 text-xl font-bold text-emerald-950">
              {successCount}
            </dd>
          </div>

          <div className="rounded-xl border border-blue-200 bg-white px-3 py-3 text-center">
            <dt className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Info
            </dt>

            <dd className="mt-1 text-xl font-bold text-blue-950">
              {infoCount}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function ValidationIssueCard({
  issue,
}: {
  issue: MetaTagValidationIssue;
}) {
  const configuration =
    SEVERITY_CONFIGURATION[
      issue.severity
    ];

  return (
    <article
      className={`rounded-2xl border p-4 ${configuration.cardClassName}`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="text-xl"
        >
          {configuration.icon}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${configuration.badgeClassName}`}
            >
              {configuration.label}
            </span>

            <span className="inline-flex rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-gray-600">
              {
                FIELD_LABELS[
                  issue.field
                ]
              }
            </span>
          </div>

          <h3
            className={`mt-3 text-sm font-semibold ${configuration.titleClassName}`}
          >
            {issue.title}
          </h3>

          <p
            className={`mt-1 wrap-break-word text-sm leading-6 ${configuration.messageClassName}`}
          >
            {issue.message}
          </p>

          {issue.suggestion && (
            <div className="mt-3 rounded-xl border border-white/80 bg-white/70 px-3 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Recommendation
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

function EmptyValidationState() {
  return (
    <div
      role="status"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
        <span aria-hidden="true">
          🔎
        </span>
      </div>

      <h3 className="mt-4 text-base font-semibold text-gray-950">
        No validation report yet
      </h3>

      <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
        Complete the essential fields and
        generate the tags to review title
        length, description length,
        canonical URL, keywords and robots
        directives.
      </p>
    </div>
  );
}

export default function MetaTagValidation({
  issues,
  showEmptyState = true,
}: MetaTagValidationProps) {
  const sortedIssues =
    [...issues].sort(
      (firstIssue, secondIssue) => {
        const severityOrder: Record<
          MetaTagValidationSeverity,
          number
        > = {
          error:
            0,

          warning:
            1,

          success:
            2,

          info:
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
      aria-labelledby="meta-tag-validation-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          SEO checks
        </p>

        <h2
          id="meta-tag-validation-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Metadata validation
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Review blocking errors, length
          recommendations, canonical URL
          checks, keyword notices and search
          visibility warnings.
        </p>
      </div>

      <div className="mt-6">
        {sortedIssues.length === 0 ? (
          showEmptyState ? (
            <EmptyValidationState />
          ) : null
        ) : (
          <div className="space-y-5">
            <ValidationSummary
              issues={sortedIssues}
            />

            <div className="grid gap-4 lg:grid-cols-2">
              {sortedIssues.map(
                (issue) => (
                  <ValidationIssueCard
                    key={issue.id}
                    issue={issue}
                  />
                ),
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}