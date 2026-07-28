import type {
  MetaTagIndexingStatus,
  MetaTagLengthStatus,
  MetaTagScoreGrade,
  MetaTagStatistics as MetaTagStatisticsValue,
  MetaTagUrlStatus,
} from "@/lib/seo/meta-tag-generator-types";

type MetaTagStatisticsProps = {
  statistics:
    | MetaTagStatisticsValue
    | null;
};

type StatisticCardProps = {
  label: string;
  value: string;
  description?: string;
  icon: string;
  tone?:
    | "neutral"
    | "blue"
    | "green"
    | "amber"
    | "red";
};

const TONE_CLASSES = {
  neutral:
    "border-gray-200 bg-white",

  blue:
    "border-blue-200 bg-blue-50",

  green:
    "border-emerald-200 bg-emerald-50",

  amber:
    "border-amber-200 bg-amber-50",

  red:
    "border-red-200 bg-red-50",
} as const;

function StatisticCard({
  label,
  value,
  description,
  icon,
  tone = "neutral",
}: StatisticCardProps) {
  return (
    <article
      className={`rounded-2xl border p-5 shadow-sm ${TONE_CLASSES[tone]}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-gray-950">
            {value}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="text-2xl"
        >
          {icon}
        </span>
      </div>

      {description && (
        <p className="mt-3 text-sm leading-6 text-gray-600">
          {description}
        </p>
      )}
    </article>
  );
}

function getLengthStatusLabel(
  status: MetaTagLengthStatus,
): string {
  const labels: Record<
    MetaTagLengthStatus,
    string
  > = {
    missing:
      "Missing",

    "too-short":
      "Too short",

    optimal:
      "Optimal",

    "too-long":
      "Too long",
  };

  return labels[status];
}

function getLengthStatusTone(
  status: MetaTagLengthStatus,
): StatisticCardProps["tone"] {
  if (status === "optimal") {
    return "green";
  }

  if (
    status === "too-short" ||
    status === "too-long"
  ) {
    return "amber";
  }

  return "red";
}

function getCanonicalStatusLabel(
  status: MetaTagUrlStatus,
): string {
  const labels: Record<
    MetaTagUrlStatus,
    string
  > = {
    missing:
      "Not set",

    valid:
      "Valid",

    invalid:
      "Invalid",
  };

  return labels[status];
}

function getCanonicalStatusTone(
  status: MetaTagUrlStatus,
): StatisticCardProps["tone"] {
  if (status === "valid") {
    return "green";
  }

  if (status === "invalid") {
    return "red";
  }

  return "blue";
}

function getIndexingStatusLabel(
  status: MetaTagIndexingStatus,
): string {
  const labels: Record<
    MetaTagIndexingStatus,
    string
  > = {
    indexable:
      "Indexable",

    noindex:
      "Noindex",

    restricted:
      "Restricted",
  };

  return labels[status];
}

function getIndexingStatusTone(
  status: MetaTagIndexingStatus,
): StatisticCardProps["tone"] {
  if (status === "indexable") {
    return "green";
  }

  if (status === "noindex") {
    return "red";
  }

  return "amber";
}

function getScoreGradeLabel(
  grade: MetaTagScoreGrade,
): string {
  const labels: Record<
    MetaTagScoreGrade,
    string
  > = {
    excellent:
      "Excellent",

    good:
      "Good",

    "needs-improvement":
      "Needs improvement",

    poor:
      "Poor",
  };

  return labels[grade];
}

function getScoreGradeTone(
  grade: MetaTagScoreGrade,
): StatisticCardProps["tone"] {
  if (grade === "excellent") {
    return "green";
  }

  if (grade === "good") {
    return "blue";
  }

  if (
    grade === "needs-improvement"
  ) {
    return "amber";
  }

  return "red";
}

function EmptyStatisticsState() {
  return (
    <div
      role="status"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
        <span aria-hidden="true">
          📊
        </span>
      </div>

      <h3 className="mt-4 text-base font-semibold text-gray-950">
        No SEO statistics yet
      </h3>

      <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
        Generate the meta tags to analyse
        title length, description length,
        keywords, indexing configuration,
        validation counts and generated
        HTML.
      </p>
    </div>
  );
}

export default function MetaTagStatistics({
  statistics,
}: MetaTagStatisticsProps) {
  if (!statistics) {
    return (
      <section
        aria-labelledby="meta-tag-statistics-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            SEO analysis
          </p>

          <h2
            id="meta-tag-statistics-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Metadata statistics
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Review essential metadata
            measurements and generated-code
            information.
          </p>
        </div>

        <div className="mt-6">
          <EmptyStatisticsState />
        </div>
      </section>
    );
  }

  const totalValidationIssues =
    statistics.errorCount +
    statistics.warningCount +
    statistics.successCount +
    statistics.infoCount;

  return (
    <section
      aria-labelledby="meta-tag-statistics-heading"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          SEO analysis
        </p>

        <h2
          id="meta-tag-statistics-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Metadata statistics
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Review character lengths,
          keyword usage, search visibility,
          validation results and generated
          HTML details.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatisticCard
          label="SEO score"
          value={`${statistics.seoScore}/100`}
          description={getScoreGradeLabel(
            statistics.seoScoreGrade,
          )}
          icon="🎯"
          tone={getScoreGradeTone(
            statistics.seoScoreGrade,
          )}
        />

        <StatisticCard
          label="Title length"
          value={`${statistics.titleLength} characters`}
          description={getLengthStatusLabel(
            statistics.titleStatus,
          )}
          icon="🏷️"
          tone={getLengthStatusTone(
            statistics.titleStatus,
          )}
        />

        <StatisticCard
          label="Description length"
          value={`${statistics.descriptionLength} characters`}
          description={getLengthStatusLabel(
            statistics.descriptionStatus,
          )}
          icon="📝"
          tone={getLengthStatusTone(
            statistics.descriptionStatus,
          )}
        />

        <StatisticCard
          label="Indexing status"
          value={getIndexingStatusLabel(
            statistics.indexingStatus,
          )}
          description="Based on the current robots directives."
          icon="🤖"
          tone={getIndexingStatusTone(
            statistics.indexingStatus,
          )}
        />

        <StatisticCard
          label="Keywords"
          value={statistics.keywordCount.toLocaleString()}
          description={`${statistics.uniqueKeywordCount.toLocaleString()} unique keyword entries`}
          icon="🔑"
          tone="blue"
        />

        <StatisticCard
          label="Duplicate keywords"
          value={statistics.duplicateKeywordCount.toLocaleString()}
          description={
            statistics.duplicateKeywordCount >
            0
              ? "Duplicate values were removed from generated output."
              : "No duplicate keyword entries were found."
          }
          icon="♻️"
          tone={
            statistics.duplicateKeywordCount >
            0
              ? "amber"
              : "green"
          }
        />

        <StatisticCard
          label="Canonical URL"
          value={getCanonicalStatusLabel(
            statistics.canonicalUrlStatus,
          )}
          description="Preferred page URL status."
          icon="🔗"
          tone={getCanonicalStatusTone(
            statistics.canonicalUrlStatus,
          )}
        />

        <StatisticCard
          label="Generated tags"
          value={statistics.generatedTagCount.toLocaleString()}
          description="Title, meta and canonical tags included in the HTML."
          icon="🏗️"
          tone="blue"
        />

        <StatisticCard
          label="HTML characters"
          value={statistics.generatedCharacterCount.toLocaleString()}
          description="Total characters in the generated document."
          icon="🔤"
        />

        <StatisticCard
          label="HTML lines"
          value={statistics.generatedLineCount.toLocaleString()}
          description="Total lines in the generated document."
          icon="📏"
        />

        <StatisticCard
          label="Validation issues"
          value={totalValidationIssues.toLocaleString()}
          description={`${statistics.errorCount} errors and ${statistics.warningCount} warnings`}
          icon="🔍"
          tone={
            statistics.errorCount > 0
              ? "red"
              : statistics.warningCount > 0
                ? "amber"
                : "green"
          }
        />

        <StatisticCard
          label="Passed checks"
          value={statistics.successCount.toLocaleString()}
          description={`${statistics.infoCount} informational notices`}
          icon="✅"
          tone="green"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-950">
              Validation overview
            </p>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              The score is a simple
              tool-specific estimate based
              on missing fields, length
              recommendations, canonical URL
              validity and robots warnings.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center">
              <dt className="text-xs font-semibold uppercase tracking-wide text-red-700">
                Errors
              </dt>

              <dd className="mt-1 text-xl font-bold text-red-950">
                {statistics.errorCount}
              </dd>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center">
              <dt className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                Warnings
              </dt>

              <dd className="mt-1 text-xl font-bold text-amber-950">
                {statistics.warningCount}
              </dd>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center">
              <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Passed
              </dt>

              <dd className="mt-1 text-xl font-bold text-emerald-950">
                {statistics.successCount}
              </dd>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-center">
              <dt className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Info
              </dt>

              <dd className="mt-1 text-xl font-bold text-blue-950">
                {statistics.infoCount}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}