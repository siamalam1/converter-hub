import type {
  DuplicateLinesResult,
  DuplicateLinesStatistics,
} from "@/lib/text/remove-duplicate-lines-types";

type DuplicateLinesSummaryProps = {
  result: DuplicateLinesResult | null;

  isProcessing?: boolean;
};

type SummaryCard = {
  label: string;
  value: string;
  description: string;
  icon: string;
  emphasis:
    | "default"
    | "success"
    | "warning"
    | "info";
};

function formatNumber(
  value: number,
): string {
  return value.toLocaleString();
}

function formatPercentage(
  value: number,
): string {
  return `${value.toLocaleString(
    undefined,
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  )}%`;
}

function normalizePercentage(
  value: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(0, value),
  );
}

function getSummaryCardClasses(
  emphasis: SummaryCard["emphasis"],
): string {
  switch (emphasis) {
    case "success":
      return "border-green-200 bg-green-50";

    case "warning":
      return "border-amber-200 bg-amber-50";

    case "info":
      return "border-blue-200 bg-blue-50";

    case "default":
    default:
      return "border-gray-200 bg-gray-50";
  }
}

function getValueClasses(
  emphasis: SummaryCard["emphasis"],
): string {
  switch (emphasis) {
    case "success":
      return "text-green-800";

    case "warning":
      return "text-amber-800";

    case "info":
      return "text-blue-800";

    case "default":
    default:
      return "text-gray-950";
  }
}

function createSummaryCards(
  statistics: DuplicateLinesStatistics,
): SummaryCard[] {
  return [
    {
      label: "Original lines",
      value: formatNumber(
        statistics.originalLineCount,
      ),
      description:
        "Total lines found before duplicate processing.",
      icon: "📄",
      emphasis: "default",
    },
    {
      label: "Processed lines",
      value: formatNumber(
        statistics.processedLineCount,
      ),
      description:
        "Lines compared after applying empty-line settings.",
      icon: "⚙️",
      emphasis: "info",
    },
    {
      label: "Unique lines",
      value: formatNumber(
        statistics.uniqueLineCount,
      ),
      description:
        "Lines preserved in the final processed result.",
      icon: "✅",
      emphasis: "success",
    },
    {
      label: "Duplicates removed",
      value: formatNumber(
        statistics.duplicateLinesRemoved,
      ),
      description:
        "Repeated line occurrences removed from the result.",
      icon: "🧹",
      emphasis:
        statistics.duplicateLinesRemoved > 0
          ? "success"
          : "default",
    },
    {
      label: "Duplicate groups",
      value: formatNumber(
        statistics.duplicateGroupCount,
      ),
      description:
        "Different line values that appeared more than once.",
      icon: "🗂️",
      emphasis:
        statistics.duplicateGroupCount > 0
          ? "warning"
          : "default",
    },
    {
      label: "Empty lines removed",
      value: formatNumber(
        statistics.emptyLinesRemoved,
      ),
      description:
        "Blank or whitespace-only lines excluded from output.",
      icon: "➖",
      emphasis:
        statistics.emptyLinesRemoved > 0
          ? "info"
          : "default",
    },
    {
      label: "Original characters",
      value: formatNumber(
        statistics.originalCharacterCount,
      ),
      description:
        "Unicode characters in the original input text.",
      icon: "🔤",
      emphasis: "default",
    },
    {
      label: "Result characters",
      value: formatNumber(
        statistics.resultCharacterCount,
      ),
      description:
        "Unicode characters remaining in the final result.",
      icon: "📝",
      emphasis: "info",
    },
    {
      label: "Characters removed",
      value: formatNumber(
        statistics.characterReduction,
      ),
      description:
        "Difference between original and result character counts.",
      icon: "✂️",
      emphasis:
        statistics.characterReduction > 0
          ? "success"
          : "default",
    },
    {
      label: "Line reduction",
      value: formatPercentage(
        statistics.lineReductionPercentage,
      ),
      description:
        "Percentage of original lines removed from the final result.",
      icon: "📉",
      emphasis:
        statistics.lineReductionPercentage > 0
          ? "success"
          : "default",
    },
  ];
}

export default function DuplicateLinesSummary({
  result,
  isProcessing = false,
}: DuplicateLinesSummaryProps) {
  if (isProcessing) {
    return (
      <section
        aria-labelledby="duplicate-lines-summary-heading"
        className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6"
      >
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center py-10 text-center"
        >
          <span
            aria-hidden="true"
            className="flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            ⚙️
          </span>

          <h2
            id="duplicate-lines-summary-heading"
            className="mt-4 text-lg font-semibold text-blue-950"
          >
            Analysing duplicate lines
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-800">
            Comparison options are being applied and the final statistics are
            being calculated.
          </p>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section
        aria-labelledby="duplicate-lines-summary-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Processing summary
          </p>

          <h2
            id="duplicate-lines-summary-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Result statistics
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Process the current text to see duplicate counts, unique lines,
            empty-line removal, and reduction statistics.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            📊
          </span>

          <p className="mt-4 text-sm font-semibold text-gray-800">
            No processing summary yet
          </p>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-gray-600">
            Add text or extract content from a file, then run duplicate-line
            processing.
          </p>
        </div>
      </section>
    );
  }

  const statistics =
    result.statistics;

  const summaryCards =
    createSummaryCards(
      statistics,
    );

  const reductionPercentage =
    normalizePercentage(
      statistics.lineReductionPercentage,
    );

  const hasDuplicates =
    statistics.duplicateLinesRemoved > 0;

  const hasAnyReduction =
    statistics.duplicateLinesRemoved > 0 ||
    statistics.emptyLinesRemoved > 0;

  return (
    <section
      aria-labelledby="duplicate-lines-summary-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Processing summary
          </p>

          <h2
            id="duplicate-lines-summary-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Duplicate-line statistics
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Review how many lines were analysed, preserved, removed, and
            grouped as duplicates.
          </p>
        </div>

        <span
          className={`inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${
            hasDuplicates
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-gray-200 bg-gray-50 text-gray-700"
          }`}
        >
          <span aria-hidden="true">
            {hasDuplicates
              ? "✅"
              : "ℹ️"}
          </span>

          {hasDuplicates
            ? `${statistics.duplicateLinesRemoved.toLocaleString()} removed`
            : "No duplicates found"}
        </span>
      </div>

      <div
        aria-live="polite"
        className={`mt-6 rounded-2xl border px-5 py-5 ${
          hasDuplicates
            ? "border-green-200 bg-green-50"
            : "border-blue-200 bg-blue-50"
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-2xl"
            >
              {hasDuplicates
                ? "🎉"
                : "🔎"}
            </span>

            <div>
              <p
                className={`text-base font-semibold ${
                  hasDuplicates
                    ? "text-green-950"
                    : "text-blue-950"
                }`}
              >
                {hasDuplicates
                  ? "Duplicate lines were removed"
                  : "All compared lines are already unique"}
              </p>

              <p
                className={`mt-1 text-sm leading-6 ${
                  hasDuplicates
                    ? "text-green-800"
                    : "text-blue-800"
                }`}
              >
                {hasDuplicates
                  ? `${statistics.duplicateGroupCount.toLocaleString()} duplicate group${
                      statistics.duplicateGroupCount === 1
                        ? ""
                        : "s"
                    } produced ${statistics.duplicateLinesRemoved.toLocaleString()} removed occurrence${
                      statistics.duplicateLinesRemoved === 1
                        ? ""
                        : "s"
                    }.`
                  : "No repeated comparison keys were found with the selected settings."}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
              Final unique lines
            </p>

            <p className="mt-1 text-3xl font-bold text-gray-950">
              {statistics.uniqueLineCount.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {summaryCards.map(
          (card) => (
            <article
              key={card.label}
              className={`rounded-2xl border p-4 ${getSummaryCardClasses(
                card.emphasis,
              )}`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm"
                >
                  {card.icon}
                </span>

                <p
                  className={`text-2xl font-bold ${getValueClasses(
                    card.emphasis,
                  )}`}
                >
                  {card.value}
                </p>
              </div>

              <h3 className="mt-4 text-sm font-semibold text-gray-950">
                {card.label}
              </h3>

              <p className="mt-1 text-xs leading-5 text-gray-600">
                {card.description}
              </p>
            </article>
          ),
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-950">
              Overall line reduction
            </p>

            <p className="mt-1 text-xs leading-5 text-gray-600">
              This includes duplicate lines and removed empty lines when that
              option is enabled.
            </p>
          </div>

          <p className="text-2xl font-bold text-gray-950">
            {formatPercentage(
              statistics.lineReductionPercentage,
            )}
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Overall line reduction percentage"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={
            reductionPercentage
          }
          className="mt-4 h-3 overflow-hidden rounded-full bg-gray-200"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
            style={{
              width: `${reductionPercentage}%`,
            }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between gap-4 text-xs font-medium text-gray-600">
          <span>
            0%
          </span>

          <span>
            {formatNumber(
              Math.max(
                0,
                statistics.originalLineCount -
                  statistics.uniqueLineCount,
              ),
            )}{" "}
            total line
            {Math.max(
              0,
              statistics.originalLineCount -
                statistics.uniqueLineCount,
            ) === 1
              ? ""
              : "s"}{" "}
            excluded
          </span>

          <span>
            100%
          </span>
        </div>
      </div>

      <div
        className={`mt-5 rounded-xl border px-4 py-4 ${
          hasAnyReduction
            ? "border-green-100 bg-green-50"
            : "border-blue-100 bg-blue-50"
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            {hasAnyReduction
              ? "💡"
              : "ℹ️"}
          </span>

          <div>
            <p
              className={`text-sm font-semibold ${
                hasAnyReduction
                  ? "text-green-950"
                  : "text-blue-950"
              }`}
            >
              {hasAnyReduction
                ? "The result contains fewer lines"
                : "The result matches the processed input"}
            </p>

            <p
              className={`mt-1 text-sm leading-6 ${
                hasAnyReduction
                  ? "text-green-900"
                  : "text-blue-900"
              }`}
            >
              {hasAnyReduction
                ? `${statistics.characterReduction.toLocaleString()} character${
                    statistics.characterReduction === 1
                      ? ""
                      : "s"
                  } and ${Math.max(
                    0,
                    statistics.originalLineCount -
                      statistics.uniqueLineCount,
                  ).toLocaleString()} line${
                    Math.max(
                      0,
                      statistics.originalLineCount -
                        statistics.uniqueLineCount,
                    ) === 1
                      ? ""
                      : "s"
                  } were excluded from the final output.`
                : "Try changing case sensitivity, whitespace normalisation, or empty-line settings to compare the content differently."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}