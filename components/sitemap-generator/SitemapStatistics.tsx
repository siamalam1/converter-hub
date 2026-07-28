import type {
  SitemapConfigurationGrade,
  SitemapStatistics as SitemapStatisticsValue,
} from "@/lib/seo/sitemap-generator-types";

type SitemapStatisticsProps = {
  statistics: SitemapStatisticsValue | null;
};

type StatisticCardProps = {
  label: string;
  value: string | number;
  description: string;
  icon: string;
};

type GradeConfiguration = {
  label: string;
  description: string;
  badgeClassName: string;
  panelClassName: string;
  progressClassName: string;
};

const GRADE_CONFIGURATION: Record<
  SitemapConfigurationGrade,
  GradeConfiguration
> = {
  excellent: {
    label: "Excellent",
    description:
      "The Sitemap configuration is ready for final review and publishing.",
    badgeClassName:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    panelClassName:
      "border-emerald-200 bg-emerald-50",
    progressClassName:
      "bg-emerald-600",
  },

  good: {
    label: "Good",
    description:
      "The Sitemap is usable, but review the remaining warnings before publishing.",
    badgeClassName:
      "border-blue-200 bg-blue-50 text-blue-700",
    panelClassName:
      "border-blue-200 bg-blue-50",
    progressClassName:
      "bg-blue-600",
  },

  "needs-improvement": {
    label: "Needs improvement",
    description:
      "Review validation warnings and incomplete metadata before publishing.",
    badgeClassName:
      "border-amber-200 bg-amber-50 text-amber-700",
    panelClassName:
      "border-amber-200 bg-amber-50",
    progressClassName:
      "bg-amber-500",
  },

  poor: {
    label: "Poor",
    description:
      "The configuration contains important problems that should be corrected.",
    badgeClassName:
      "border-red-200 bg-red-50 text-red-700",
    panelClassName:
      "border-red-200 bg-red-50",
    progressClassName:
      "bg-red-600",
  },
};

function StatisticCard({
  label,
  value,
  description,
  icon,
}: StatisticCardProps) {
  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold tabular-nums text-gray-950">
            {typeof value === "number"
              ? value.toLocaleString()
              : value}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-xl">
          <span aria-hidden="true">
            {icon}
          </span>
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-gray-600">
        {description}
      </p>
    </article>
  );
}

export default function SitemapStatistics({
  statistics,
}: SitemapStatisticsProps) {
  if (!statistics) {
    return (
      <section
        aria-labelledby="sitemap-statistics-heading"
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Configuration statistics
          </p>

          <h2
            id="sitemap-statistics-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Sitemap analysis
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Generate the Sitemap to calculate
            URL totals, metadata coverage,
            hostname distribution and output
            measurements.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-200 text-2xl">
            <span aria-hidden="true">
              📊
            </span>
          </div>

          <h3 className="mt-4 text-base font-semibold text-gray-950">
            Statistics are not available yet
          </h3>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
            Complete the URL configuration and
            generate the final XML to view a
            detailed Sitemap report.
          </p>
        </div>
      </section>
    );
  }

  const gradeConfiguration =
    GRADE_CONFIGURATION[
      statistics.configurationGrade
    ];

  const metadataCoverageCount =
    statistics.urlsWithLastModifiedCount +
    statistics.urlsWithChangeFrequencyCount +
    statistics.urlsWithPriorityCount;

  const maximumMetadataCoverage =
    statistics.uniqueUrlCount * 3;

  const metadataCoveragePercentage =
    maximumMetadataCoverage > 0
      ? Math.round(
          (metadataCoverageCount /
            maximumMetadataCoverage) *
            100,
        )
      : 0;

  const scoreWidth =
    `${Math.max(
      0,
      Math.min(
        100,
        statistics.configurationScore,
      ),
    )}%`;

  const statisticCards: ReadonlyArray<StatisticCardProps> =
    [
      {
        label: "Total entries",
        value:
          statistics.totalUrlCount,
        description:
          "All URL editor entries before duplicate filtering.",
        icon: "📄",
      },
      {
        label: "Valid URLs",
        value:
          statistics.validUrlCount,
        description:
          "Entries using a supported absolute HTTP or HTTPS URL.",
        icon: "✅",
      },
      {
        label: "Invalid URLs",
        value:
          statistics.invalidUrlCount,
        description:
          "Entries that failed URL validation.",
        icon: "⛔",
      },
      {
        label: "Unique URLs",
        value:
          statistics.uniqueUrlCount,
        description:
          "Valid URLs included once in the generated XML.",
        icon: "🔗",
      },
      {
        label: "Duplicate URLs",
        value:
          statistics.duplicateUrlCount,
        description:
          "Repeated normalized URLs excluded from final output.",
        icon: "⧉",
      },
      {
        label: "Unique hosts",
        value:
          statistics.uniqueHostCount,
        description:
          "Distinct hostnames detected across valid URLs.",
        icon: "🌐",
      },
      {
        label: "With lastmod",
        value:
          statistics.urlsWithLastModifiedCount,
        description:
          "Unique URLs with an effective last-modified date.",
        icon: "📅",
      },
      {
        label: "With changefreq",
        value:
          statistics.urlsWithChangeFrequencyCount,
        description:
          "Unique URLs with an effective change-frequency hint.",
        icon: "🔄",
      },
      {
        label: "With priority",
        value:
          statistics.urlsWithPriorityCount,
        description:
          "Unique URLs with an effective priority value.",
        icon: "⭐",
      },
      {
        label: "Metadata-free URLs",
        value:
          statistics.urlsWithoutOptionalMetadataCount,
        description:
          "URLs that contain only the required location element.",
        icon: "📍",
      },
      {
        label: "Generated lines",
        value:
          statistics.generatedLineCount,
        description:
          "Total line count of the generated XML document.",
        icon: "☰",
      },
      {
        label: "Generated characters",
        value:
          statistics.generatedCharacterCount,
        description:
          "Total character count of the generated XML document.",
        icon: "🔠",
      },
    ];

  return (
    <section
      aria-labelledby="sitemap-statistics-heading"
      className="rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Configuration statistics
          </p>

          <h2
            id="sitemap-statistics-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Sitemap analysis
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Review URL quality, metadata
            coverage, hostname distribution,
            validation totals and generated
            file measurements.
          </p>
        </div>

        <span
          className={`inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold ${gradeConfiguration.badgeClassName}`}
        >
          {gradeConfiguration.label}
        </span>
      </div>

      <div
        className={`mt-6 rounded-2xl border p-5 sm:p-6 ${gradeConfiguration.panelClassName}`}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
              Configuration score
            </p>

            <p className="mt-2 text-4xl font-bold tabular-nums text-gray-950">
              {statistics.configurationScore.toLocaleString()}
              <span className="text-xl font-semibold text-gray-500">
                /100
              </span>
            </p>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-700">
              {gradeConfiguration.description}
            </p>
          </div>

          <div className="w-full max-w-md">
            <div className="flex items-center justify-between gap-4 text-xs font-semibold text-gray-600">
              <span>
                Sitemap quality
              </span>

              <span>
                {statistics.configurationScore.toLocaleString()}
                %
              </span>
            </div>

            <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/80">
              <div
                className={`h-full rounded-full transition-all ${gradeConfiguration.progressClassName}`}
                style={{
                  width: scoreWidth,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statisticCards.map(
          (card) => (
            <StatisticCard
              key={card.label}
              {...card}
            />
          ),
        )}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Metadata coverage
              </p>

              <p className="mt-1 text-lg font-semibold text-gray-950">
                Optional XML elements
              </p>
            </div>

            <span className="text-2xl font-bold tabular-nums text-blue-700">
              {metadataCoveragePercentage.toLocaleString()}
              %
            </span>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width:
                  `${metadataCoveragePercentage}%`,
              }}
            />
          </div>

          <p className="mt-3 text-sm leading-6 text-gray-600">
            Calculated from effective
            lastmod, changefreq and priority
            values across unique generated
            URLs.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Validation totals
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-3">
              <p className="text-xs font-semibold text-red-700">
                Errors
              </p>

              <p className="mt-1 text-xl font-bold tabular-nums text-red-950">
                {statistics.errorCount.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3">
              <p className="text-xs font-semibold text-amber-700">
                Warnings
              </p>

              <p className="mt-1 text-xl font-bold tabular-nums text-amber-950">
                {statistics.warningCount.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3">
              <p className="text-xs font-semibold text-emerald-700">
                Success
              </p>

              <p className="mt-1 text-xl font-bold tabular-nums text-emerald-950">
                {statistics.successCount.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-3">
              <p className="text-xs font-semibold text-blue-700">
                Information
              </p>

              <p className="mt-1 text-xl font-bold tabular-nums text-blue-950">
                {statistics.infoCount.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Host distribution
            </p>

            <h3 className="mt-1 text-base font-semibold text-gray-950">
              URLs grouped by hostname
            </h3>
          </div>

          <span className="text-sm font-semibold text-gray-600">
            {statistics.hostSummaries.length.toLocaleString()}{" "}
            {statistics.hostSummaries.length === 1
              ? "host"
              : "hosts"}
          </span>
        </div>

        {statistics.hostSummaries.length === 0 ? (
          <p className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4 text-sm leading-6 text-gray-600">
            No valid hostname is available.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {statistics.hostSummaries.map(
              (hostSummary) => (
                <div
                  key={hostSummary.host}
                  className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <code className="break-all font-mono text-sm text-gray-800">
                    {hostSummary.host}
                  </code>

                  <span className="shrink-0 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
                    {hostSummary.urlCount.toLocaleString()}{" "}
                    {hostSummary.urlCount === 1
                      ? "URL"
                      : "URLs"}
                  </span>
                </div>
              ),
            )}
          </div>
        )}
      </div>

      {statistics.mixedHostCount > 0 && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-xl"
            >
              ⚠️
            </span>

            <div>
              <p className="text-sm font-semibold text-amber-950">
                Multiple hostnames detected
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-800">
                A Sitemap should normally
                contain URLs from one hostname.
                Create separate Sitemap files
                for different hostnames.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}