"use client";

import type {
  TwitterCardConfigurationGrade,
  TwitterCardStatistics,
  TwitterCardType,
} from "@/lib/seo/twitter-card-generator-types";

type TwitterCardStatisticsProps = {
  statistics: TwitterCardStatistics | null;
  cardType: TwitterCardType;
  disabled?: boolean;
};

type StatisticCardProps = {
  label: string;
  value: string;
  description?: string;
  status?:
    | "default"
    | "success"
    | "warning"
    | "error"
    | "info";
};

const STATUS_CLASS_NAMES = {
  default:
    "border-gray-200 bg-gray-50 text-gray-950",

  success:
    "border-emerald-200 bg-emerald-50 text-emerald-950",

  warning:
    "border-amber-200 bg-amber-50 text-amber-950",

  error:
    "border-red-200 bg-red-50 text-red-950",

  info:
    "border-blue-200 bg-blue-50 text-blue-950",
} as const;

function StatisticCard({
  label,
  value,
  description,
  status = "default",
}: StatisticCardProps) {
  return (
    <article
      className={`rounded-2xl border p-4 ${STATUS_CLASS_NAMES[status]}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
        {label}
      </p>

      <p className="mt-2 break-words text-xl font-bold tabular-nums">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs leading-5 opacity-75">
          {description}
        </p>
      )}
    </article>
  );
}

function formatGradeLabel(
  grade: TwitterCardConfigurationGrade,
): string {
  switch (grade) {
    case "excellent":
      return "Excellent";

    case "good":
      return "Good";

    case "needs-improvement":
      return "Needs improvement";

    case "poor":
      return "Poor";

    default:
      return grade;
  }
}

function getGradeStatus(
  grade: TwitterCardConfigurationGrade,
):
  | "success"
  | "warning"
  | "error"
  | "info" {
  switch (grade) {
    case "excellent":
      return "success";

    case "good":
      return "info";

    case "needs-improvement":
      return "warning";

    case "poor":
      return "error";

    default:
      return "info";
  }
}

function getScoreBarClassName(
  score: number,
): string {
  if (score >= 90) {
    return "bg-emerald-500";
  }

  if (score >= 75) {
    return "bg-blue-500";
  }

  if (score >= 50) {
    return "bg-amber-500";
  }

  return "bg-red-500";
}

function getCardTypeLabel(
  cardType: TwitterCardType,
): string {
  switch (cardType) {
    case "summary":
      return "Summary";

    case "summary_large_image":
      return "Summary Large Image";

    case "app":
      return "App Card";

    case "player":
      return "Player Card";

    default:
      return cardType;
  }
}

export default function TwitterCardStatistics({
  statistics,
  cardType,
  disabled = false,
}: TwitterCardStatisticsProps) {
  if (!statistics) {
    return (
      <section
        aria-labelledby="twitter-card-statistics-heading"
        aria-busy={disabled}
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Analysis
          </p>

          <h2
            id="twitter-card-statistics-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Twitter Card statistics
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Generation statistics and
            configuration scoring will appear
            after metadata is generated
            successfully.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-200 text-2xl">
            <span aria-hidden="true">
              📊
            </span>
          </div>

          <h3 className="mt-4 text-lg font-semibold text-gray-950">
            No statistics available
          </h3>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-gray-600">
            Complete the required fields,
            resolve blocking validation errors
            and generate the Twitter Card
            metadata.
          </p>
        </div>
      </section>
    );
  }

  const gradeLabel =
    formatGradeLabel(
      statistics.configurationGrade,
    );

  const gradeStatus =
    getGradeStatus(
      statistics.configurationGrade,
    );

  const scorePercentage =
    Math.max(
      0,
      Math.min(
        100,
        statistics.configurationScore,
      ),
    );

  const imageDimensions =
    statistics.imageWidth !==
      null &&
    statistics.imageHeight !==
      null
      ? `${statistics.imageWidth.toLocaleString()} × ${statistics.imageHeight.toLocaleString()} px`
      : "Not available";

  const activeConditionalFieldCount =
    cardType === "app"
      ? statistics.appFieldCount
      : cardType === "player"
        ? statistics.playerFieldCount
        : 0;

  const activeConditionalFieldLabel =
    cardType === "app"
      ? "App fields"
      : cardType === "player"
        ? "Player fields"
        : "Conditional fields";

  return (
    <section
      aria-labelledby="twitter-card-statistics-heading"
      aria-busy={disabled}
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Analysis
            </p>

            <h2
              id="twitter-card-statistics-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Twitter Card statistics
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Review generated output size,
              content lengths, image analysis,
              validation totals and overall
              configuration quality.
            </p>
          </div>

          <span className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            {getCardTypeLabel(
              cardType,
            )}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Configuration score
                </p>

                <p className="mt-2 text-4xl font-bold tabular-nums text-gray-950">
                  {statistics.configurationScore.toLocaleString()}
                  <span className="text-lg font-semibold text-gray-500">
                    /100
                  </span>
                </p>
              </div>

              <span
                className={`inline-flex min-h-9 items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${STATUS_CLASS_NAMES[gradeStatus]}`}
              >
                {gradeLabel}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Twitter Card configuration score"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={
                scorePercentage
              }
              className="mt-5 h-3 overflow-hidden rounded-full bg-gray-200"
            >
              <div
                className={`h-full rounded-full transition-all ${getScoreBarClassName(
                  scorePercentage,
                )}`}
                style={{
                  width:
                    `${scorePercentage}%`,
                }}
              />
            </div>

            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
              <span>
                Poor
              </span>

              <span>
                Needs improvement
              </span>

              <span>
                Good
              </span>

              <span>
                Excellent
              </span>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-5 ${STATUS_CLASS_NAMES[gradeStatus]}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
              Configuration grade
            </p>

            <p className="mt-2 text-2xl font-bold">
              {gradeLabel}
            </p>

            <p className="mt-3 text-sm leading-6 opacity-80">
              {statistics.errorCount >
              0
                ? "Blocking errors reduce the score significantly and should be corrected before publishing."
                : statistics.warningCount >
                    0
                  ? "The configuration can generate, but remaining warnings may affect quality or compatibility."
                  : "The generated metadata passed the current Tool quality checks without blocking errors or warnings."}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-950">
            Generated output
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatisticCard
              label="Tags"
              value={
                statistics.generatedTagCount.toLocaleString()
              }
              description="Generated meta elements"
              status="info"
            />

            <StatisticCard
              label="Lines"
              value={
                statistics.generatedLineCount.toLocaleString()
              }
              description="Generated output lines"
            />

            <StatisticCard
              label="Characters"
              value={
                statistics.generatedCharacterCount.toLocaleString()
              }
              description="Total generated HTML characters"
            />

            <StatisticCard
              label="Card type"
              value={
                getCardTypeLabel(
                  cardType,
                )
              }
              description={
                cardType
              }
              status="info"
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-950">
            Content lengths
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatisticCard
              label="Title length"
              value={`${statistics.titleLength.toLocaleString()} chars`}
              description="twitter:title"
            />

            <StatisticCard
              label="Description length"
              value={`${statistics.descriptionLength.toLocaleString()} chars`}
              description="twitter:description"
            />

            <StatisticCard
              label="Image alt length"
              value={`${statistics.imageAltLength.toLocaleString()} chars`}
              description="twitter:image:alt"
            />

            <StatisticCard
              label={
                activeConditionalFieldLabel
              }
              value={
                activeConditionalFieldCount.toLocaleString()
              }
              description={
                cardType === "app"
                  ? "Populated active App Card values"
                  : cardType === "player"
                    ? "Populated active Player Card values"
                    : "No type-specific metadata group"
              }
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-950">
            Image analysis
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatisticCard
              label="Dimensions"
              value={
                imageDimensions
              }
              description="Declared image size"
            />

            <StatisticCard
              label="Width"
              value={
                statistics.imageWidth !==
                null
                  ? `${statistics.imageWidth.toLocaleString()} px`
                  : "Not available"
              }
            />

            <StatisticCard
              label="Height"
              value={
                statistics.imageHeight !==
                null
                  ? `${statistics.imageHeight.toLocaleString()} px`
                  : "Not available"
              }
            />

            <StatisticCard
              label="Aspect ratio"
              value={
                statistics.imageAspectRatioLabel
              }
              description={
                statistics.imageAspectRatio !==
                null
                  ? statistics.imageAspectRatio.toFixed(
                      3,
                    )
                  : "No valid ratio"
              }
              status="info"
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-950">
            Validation summary
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatisticCard
              label="Errors"
              value={
                statistics.errorCount.toLocaleString()
              }
              description="Blocking validation issues"
              status={
                statistics.errorCount >
                0
                  ? "error"
                  : "success"
              }
            />

            <StatisticCard
              label="Warnings"
              value={
                statistics.warningCount.toLocaleString()
              }
              description="Non-blocking quality concerns"
              status={
                statistics.warningCount >
                0
                  ? "warning"
                  : "success"
              }
            />

            <StatisticCard
              label="Successes"
              value={
                statistics.successCount.toLocaleString()
              }
              description="Passed validation checks"
              status="success"
            />

            <StatisticCard
              label="Information"
              value={
                statistics.infoCount.toLocaleString()
              }
              description="Additional guidance"
              status="info"
            />
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-950">
            Score interpretation
          </p>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            The configuration score is a local
            quality indicator based on validation
            messages and optional metadata. It
            is not an official Twitter/X ranking,
            approval or rendering score.
          </p>
        </div>
      </div>
    </section>
  );
}