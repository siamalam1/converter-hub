"use client";

import type {
  OpenGraphConfigurationGrade,
  OpenGraphStatistics as OpenGraphStatisticsValue,
} from "@/lib/seo/open-graph-generator-types";

type OpenGraphStatisticsProps = {
  statistics: OpenGraphStatisticsValue | null;
};

type StatisticCardProps = {
  label: string;
  value: string;
  description?: string;
};

type GradeConfiguration = {
  label: string;
  icon: string;
  containerClassName: string;
  badgeClassName: string;
  progressClassName: string;
  description: string;
};

const GRADE_CONFIGURATION: Record<
  OpenGraphConfigurationGrade,
  GradeConfiguration
> = {
  excellent: {
    label:
      "Excellent",

    icon:
      "🏆",

    containerClassName:
      "border-emerald-200 bg-emerald-50",

    badgeClassName:
      "border-emerald-200 bg-white text-emerald-700",

    progressClassName:
      "bg-emerald-600",

    description:
      "The configuration includes strong core metadata with few or no quality concerns.",
  },

  good: {
    label:
      "Good",

    icon:
      "✓",

    containerClassName:
      "border-blue-200 bg-blue-50",

    badgeClassName:
      "border-blue-200 bg-white text-blue-700",

    progressClassName:
      "bg-blue-600",

    description:
      "The configuration is usable, but a few recommended improvements remain.",
  },

  "needs-improvement": {
    label:
      "Needs improvement",

    icon:
      "!",

    containerClassName:
      "border-amber-200 bg-amber-50",

    badgeClassName:
      "border-amber-200 bg-white text-amber-700",

    progressClassName:
      "bg-amber-500",

    description:
      "Several metadata quality issues should be reviewed before publishing.",
  },

  poor: {
    label:
      "Poor",

    icon:
      "✕",

    containerClassName:
      "border-red-200 bg-red-50",

    badgeClassName:
      "border-red-200 bg-white text-red-700",

    progressClassName:
      "bg-red-600",

    description:
      "The configuration has major omissions or blocking validation errors.",
  },
};

function StatisticCard({
  label,
  value,
  description,
}: StatisticCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>

      <p className="mt-2 break-words text-xl font-bold tabular-nums text-gray-950">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs leading-5 text-gray-500">
          {description}
        </p>
      )}
    </div>
  );
}

function formatOptionalNumber(
  value: number | null,
  suffix = "",
): string {
  if (value === null) {
    return "Not available";
  }

  return `${value.toLocaleString()}${suffix}`;
}

export default function OpenGraphStatistics({
  statistics,
}: OpenGraphStatisticsProps) {
  if (!statistics) {
    return (
      <section
        aria-labelledby="open-graph-statistics-heading"
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Generation analysis
          </p>

          <h2
            id="open-graph-statistics-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Configuration statistics
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Metadata counts, character lengths,
            image analysis and configuration
            scoring will appear after successful
            generation.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-200 text-3xl">
            <span aria-hidden="true">
              📊
            </span>
          </div>

          <h3 className="mt-5 text-lg font-semibold text-gray-950">
            No statistics available
          </h3>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-gray-600">
            Generate valid Open Graph metadata
            to calculate tag counts, character
            coverage, image dimensions,
            validation totals and the overall
            configuration score.
          </p>
        </div>
      </section>
    );
  }

  const gradeConfiguration =
    GRADE_CONFIGURATION[
      statistics.configurationGrade
    ];

  const duplicateTotal =
    statistics.duplicateLocaleCount +
    statistics.duplicateAuthorCount +
    statistics.duplicateArticleTagCount;

  const imageDimensions =
    statistics.imageWidth !== null &&
    statistics.imageHeight !== null
      ? `${statistics.imageWidth.toLocaleString()} × ${statistics.imageHeight.toLocaleString()} px`
      : "Not available";

  return (
    <section
      aria-labelledby="open-graph-statistics-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Generation analysis
        </p>

        <h2
          id="open-graph-statistics-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Configuration statistics
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Review generated tag totals, content
          lengths, image analysis, duplicate
          values and validation quality.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        <div
          className={`rounded-2xl border p-5 ${gradeConfiguration.containerClassName}`}
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                <span aria-hidden="true">
                  {
                    gradeConfiguration.icon
                  }
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Configuration grade
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <p className="text-2xl font-bold text-gray-950">
                    {
                      gradeConfiguration.label
                    }
                  </p>

                  <span
                    className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-semibold ${gradeConfiguration.badgeClassName}`}
                  >
                    {statistics.configurationScore.toLocaleString()}
                    /100
                  </span>
                </div>

                <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-700">
                  {
                    gradeConfiguration.description
                  }
                </p>
              </div>
            </div>

            <div className="w-full shrink-0 lg:w-72">
              <div className="flex items-center justify-between gap-4 text-xs font-semibold text-gray-600">
                <span>
                  Score
                </span>

                <span className="tabular-nums">
                  {statistics.configurationScore.toLocaleString()}
                  %
                </span>
              </div>

              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white shadow-inner">
                <div
                  role="progressbar"
                  aria-label="Open Graph configuration score"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={
                    statistics.configurationScore
                  }
                  className={`h-full rounded-full transition-[width] duration-500 ${gradeConfiguration.progressClassName}`}
                  style={{
                    width:
                      `${statistics.configurationScore}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
              Errors
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-red-950">
              {statistics.errorCount.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Warnings
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-amber-950">
              {statistics.warningCount.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Success
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-950">
              {statistics.successCount.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Information
            </p>

            <p className="mt-2 text-2xl font-bold tabular-nums text-blue-950">
              {statistics.infoCount.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatisticCard
            label="Generated tags"
            value={
              statistics.generatedTagCount.toLocaleString()
            }
            description="Final meta elements generated."
          />

          <StatisticCard
            label="Generated lines"
            value={
              statistics.generatedLineCount.toLocaleString()
            }
            description="Lines in the generated HTML."
          />

          <StatisticCard
            label="Generated characters"
            value={
              statistics.generatedCharacterCount.toLocaleString()
            }
            description="Characters in the generated HTML."
          />

          <StatisticCard
            label="Duplicate groups"
            value={
              duplicateTotal.toLocaleString()
            }
            description="Repeated normalized list values."
          />
        </div>

        <div className="mt-6">
          <h3 className="text-base font-semibold text-gray-950">
            Content lengths
          </h3>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Character counts for the main
            visible sharing-card content.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatisticCard
              label="Title length"
              value={
                statistics.titleLength.toLocaleString()
              }
              description="Recommended range: approximately 40–60."
            />

            <StatisticCard
              label="Description length"
              value={
                statistics.descriptionLength.toLocaleString()
              }
              description="Recommended range: approximately 110–200."
            />

            <StatisticCard
              label="Site-name length"
              value={
                statistics.siteNameLength.toLocaleString()
              }
              description="Characters in og:site_name."
            />

            <StatisticCard
              label="Image-alt length"
              value={
                statistics.imageAltLength.toLocaleString()
              }
              description="Characters in og:image:alt."
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-base font-semibold text-gray-950">
            Image analysis
          </h3>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Analysis uses the width and height
            entered in the form; it does not
            inspect the remote image file.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatisticCard
              label="Image dimensions"
              value={
                imageDimensions
              }
              description="Declared Open Graph image size."
            />

            <StatisticCard
              label="Image width"
              value={formatOptionalNumber(
                statistics.imageWidth,
                " px",
              )}
            />

            <StatisticCard
              label="Image height"
              value={formatOptionalNumber(
                statistics.imageHeight,
                " px",
              )}
            />

            <StatisticCard
              label="Image aspect ratio"
              value={
                statistics.imageAspectRatioLabel
              }
              description={
                statistics.imageAspectRatio ===
                null
                  ? "Enter valid dimensions to calculate the ratio."
                  : `Numeric ratio: ${statistics.imageAspectRatio.toFixed(4)}`
              }
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-base font-semibold text-gray-950">
            List metadata
          </h3>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Counts for repeatable locale and
            article properties.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatisticCard
              label="Alternate locales"
              value={
                statistics.alternateLocaleCount.toLocaleString()
              }
              description={`Duplicate groups: ${statistics.duplicateLocaleCount.toLocaleString()}`}
            />

            <StatisticCard
              label="Article authors"
              value={
                statistics.articleAuthorCount.toLocaleString()
              }
              description={`Duplicate groups: ${statistics.duplicateAuthorCount.toLocaleString()}`}
            />

            <StatisticCard
              label="Article tags"
              value={
                statistics.articleTagCount.toLocaleString()
              }
              description={`Duplicate groups: ${statistics.duplicateArticleTagCount.toLocaleString()}`}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-blue-200 bg-blue-50 px-5 py-4 sm:px-6">
        <p className="text-sm leading-6 text-blue-800">
          The configuration score is an
          editorial quality indicator based on
          this Tool&apos;s checks. It is not an
          official score from Facebook,
          LinkedIn, Google or another social
          platform.
        </p>
      </div>
    </section>
  );
}