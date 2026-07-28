import type {
  RobotsTxtConfigurationGrade,
  RobotsTxtIndexingRisk,
  RobotsTxtStatistics as RobotsTxtStatisticsValue,
} from "@/lib/seo/robots-txt-generator-types";

type RobotsTxtStatisticsProps = {
  statistics:
    | RobotsTxtStatisticsValue
    | null;
};

type StatisticTone =
  | "neutral"
  | "blue"
  | "green"
  | "amber"
  | "red";

type StatisticCardProps = {
  label: string;
  value: string;
  description: string;
  icon: string;
  tone?: StatisticTone;
};

const TONE_CLASSES: Record<
  StatisticTone,
  string
> = {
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
};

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
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {label}
          </p>

          <p className="mt-2 break-words text-2xl font-bold tracking-tight text-gray-950">
            {value}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="shrink-0 text-2xl"
        >
          {icon}
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-gray-600">
        {description}
      </p>
    </article>
  );
}

function getGradeLabel(
  grade: RobotsTxtConfigurationGrade,
): string {
  const labels: Record<
    RobotsTxtConfigurationGrade,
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

function getGradeTone(
  grade: RobotsTxtConfigurationGrade,
): StatisticTone {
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

function getIndexingRiskLabel(
  risk: RobotsTxtIndexingRisk,
): string {
  const labels: Record<
    RobotsTxtIndexingRisk,
    string
  > = {
    open:
      "Open",

    restricted:
      "Restricted",

    blocked:
      "Blocked",

    mixed:
      "Mixed",
  };

  return labels[risk];
}

function getIndexingRiskDescription(
  risk: RobotsTxtIndexingRisk,
): string {
  const descriptions: Record<
    RobotsTxtIndexingRisk,
    string
  > = {
    open:
      "No site-wide root block was detected.",

    restricted:
      "One or more specific website paths are restricted.",

    blocked:
      "A root Disallow directive may block the entire website.",

    mixed:
      "Root Allow and Disallow directives are both present.",
  };

  return descriptions[risk];
}

function getIndexingRiskTone(
  risk: RobotsTxtIndexingRisk,
): StatisticTone {
  if (risk === "open") {
    return "green";
  }

  if (risk === "restricted") {
    return "amber";
  }

  if (risk === "blocked") {
    return "red";
  }

  return "blue";
}

function EmptyStatisticsState() {
  return (
    <div
      role="status"
      className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
        <span aria-hidden="true">
          📊
        </span>
      </div>

      <h3 className="mt-4 text-base font-semibold text-gray-950">
        No configuration statistics yet
      </h3>

      <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
        Generate the robots.txt file to
        calculate crawler groups, rules,
        Sitemap entries, validation totals,
        indexing risk and output size.
      </p>
    </div>
  );
}

export default function RobotsTxtStatistics({
  statistics,
}: RobotsTxtStatisticsProps) {
  if (!statistics) {
    return (
      <section
        aria-labelledby="robots-statistics-heading"
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Configuration analysis
          </p>

          <h2
            id="robots-statistics-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            robots.txt statistics
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Review the generated crawler
            configuration, validation totals
            and output measurements.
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

  const totalDuplicateAndConflictCount =
    statistics.duplicateRuleCount +
    statistics.conflictingRuleCount +
    statistics.duplicateCrawlerGroupCount;

  return (
    <section
      aria-labelledby="robots-statistics-heading"
      className="rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Configuration analysis
        </p>

        <h2
          id="robots-statistics-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          robots.txt statistics
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Review crawler coverage, active
          rules, Sitemap validity, indexing
          risk, validation totals and
          generated file size.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatisticCard
          label="Configuration score"
          value={`${statistics.configurationScore}/100`}
          description={getGradeLabel(
            statistics.configurationGrade,
          )}
          icon="🎯"
          tone={getGradeTone(
            statistics.configurationGrade,
          )}
        />

        <StatisticCard
          label="Indexing risk"
          value={getIndexingRiskLabel(
            statistics.indexingRisk,
          )}
          description={getIndexingRiskDescription(
            statistics.indexingRisk,
          )}
          icon="🤖"
          tone={getIndexingRiskTone(
            statistics.indexingRisk,
          )}
        />

        <StatisticCard
          label="Crawler groups"
          value={statistics.crawlerGroupCount.toLocaleString()}
          description="Total generated User-agent groups."
          icon="🗂️"
          tone="blue"
        />

        <StatisticCard
          label="User-agents"
          value={statistics.userAgentCount.toLocaleString()}
          description="Crawler identifiers included across all groups."
          icon="🕷️"
          tone="blue"
        />

        <StatisticCard
          label="Allow rules"
          value={statistics.allowRuleCount.toLocaleString()}
          description="Non-empty Allow directives in the generated file."
          icon="✅"
          tone="green"
        />

        <StatisticCard
          label="Disallow rules"
          value={statistics.disallowRuleCount.toLocaleString()}
          description="Non-empty Disallow directives in the generated file."
          icon="⛔"
          tone={
            statistics.disallowRuleCount >
            0
              ? "amber"
              : "green"
          }
        />

        <StatisticCard
          label="Total active rules"
          value={statistics.totalRuleCount.toLocaleString()}
          description="Combined Allow and Disallow directive count."
          icon="📑"
        />

        <StatisticCard
          label="Crawl-delay groups"
          value={statistics.groupsWithCrawlDelayCount.toLocaleString()}
          description="Crawler groups containing a Crawl-delay directive."
          icon="⏱️"
          tone={
            statistics.groupsWithCrawlDelayCount >
            0
              ? "amber"
              : "neutral"
          }
        />

        <StatisticCard
          label="Sitemap entries"
          value={statistics.sitemapCount.toLocaleString()}
          description={`${statistics.validSitemapCount} valid and ${statistics.invalidSitemapCount} invalid Sitemap URLs.`}
          icon="🗺️"
          tone={
            statistics.invalidSitemapCount >
            0
              ? "red"
              : statistics.sitemapCount > 0
                ? "green"
                : "neutral"
          }
        />

        <StatisticCard
          label="Duplicates and conflicts"
          value={totalDuplicateAndConflictCount.toLocaleString()}
          description={`${statistics.duplicateRuleCount} duplicate rules, ${statistics.conflictingRuleCount} conflicts and ${statistics.duplicateCrawlerGroupCount} duplicate groups.`}
          icon="⚠️"
          tone={
            totalDuplicateAndConflictCount >
            0
              ? "amber"
              : "green"
          }
        />

        <StatisticCard
          label="Generated lines"
          value={statistics.generatedLineCount.toLocaleString()}
          description="Total lines in the generated robots.txt file."
          icon="📏"
        />

        <StatisticCard
          label="Generated characters"
          value={statistics.generatedCharacterCount.toLocaleString()}
          description="Total characters in the generated robots.txt file."
          icon="🔤"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-gray-950">
              Validation overview
            </p>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              The configuration score is a
              tool-specific estimate based on
              blocking errors, warnings and
              informational notices. It does
              not guarantee crawler behavior.
            </p>

            <p className="mt-3 text-sm font-medium text-gray-700">
              Total validation entries:{" "}
              <span className="font-bold text-gray-950">
                {totalValidationIssues.toLocaleString()}
              </span>
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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