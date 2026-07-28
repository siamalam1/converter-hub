"use client";

import type {
  JsonRootType,
  JsonStatisticsResult,
} from "@/lib/json/json-formatter-types";

type JsonStatisticsProps = {
  statistics: JsonStatisticsResult | null;
};

type StatisticCardProps = {
  label: string;
  value: string;
  description?: string;
  icon: string;
};

function getRootTypeLabel(
  rootType: JsonRootType,
): string {
  switch (rootType) {
    case "object":
      return "Object";

    case "array":
      return "Array";

    case "string":
      return "String";

    case "number":
      return "Number";

    case "boolean":
      return "Boolean";

    case "null":
      return "Null";

    default:
      return "Unknown";
  }
}

function formatSignedNumber(
  value: number,
): string {
  if (value > 0) {
    return `+${value.toLocaleString()}`;
  }

  return value.toLocaleString();
}

function StatisticCard({
  label,
  value,
  description,
  icon,
}: StatisticCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg"
        >
          {icon}
        </span>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {label}
          </p>

          <p className="mt-1 break-words text-xl font-bold text-gray-950">
            {value}
          </p>

          {description && (
            <p className="mt-1 text-xs leading-5 text-gray-600">
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function JsonStatistics({
  statistics,
}: JsonStatisticsProps) {
  if (!statistics) {
    return (
      <section
        aria-labelledby="json-statistics-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          JSON analysis
        </p>

        <h2
          id="json-statistics-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          JSON statistics
        </h2>

        <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              📊
            </span>

            <div>
              <p className="text-sm font-semibold text-gray-950">
                No statistics available
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Validate and format JSON content to generate detailed
                structural and output statistics.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const structureCards: StatisticCardProps[] = [
    {
      label: "Root type",
      value: getRootTypeLabel(
        statistics.rootType,
      ),
      description:
        "The data type at the root of the JSON document.",
      icon: "🌳",
    },
    {
      label: "Total keys",
      value:
        statistics.totalKeys.toLocaleString(),
      description:
        "All object property names across every nesting level.",
      icon: "🔑",
    },
    {
      label: "Total values",
      value:
        statistics.totalValues.toLocaleString(),
      description:
        "Containers and primitive JSON values combined.",
      icon: "🧮",
    },
    {
      label: "Maximum depth",
      value:
        statistics.maximumDepth.toLocaleString(),
      description:
        "The deepest nested level found in the JSON structure.",
      icon: "📐",
    },
    {
      label: "Objects",
      value:
        statistics.objectCount.toLocaleString(),
      icon: "🗂️",
    },
    {
      label: "Arrays",
      value:
        statistics.arrayCount.toLocaleString(),
      icon: "📚",
    },
    {
      label: "Strings",
      value:
        statistics.stringCount.toLocaleString(),
      icon: "🔤",
    },
    {
      label: "Numbers",
      value:
        statistics.numberCount.toLocaleString(),
      icon: "🔢",
    },
    {
      label: "Booleans",
      value:
        statistics.booleanCount.toLocaleString(),
      icon: "✅",
    },
    {
      label: "Null values",
      value:
        statistics.nullCount.toLocaleString(),
      icon: "⭕",
    },
  ];

  const sizeCards: StatisticCardProps[] = [
    {
      label: "Input characters",
      value:
        statistics.inputCharacterCount.toLocaleString(),
      icon: "⌨️",
    },
    {
      label: "Formatted characters",
      value:
        statistics.formattedCharacterCount.toLocaleString(),
      icon: "✨",
    },
    {
      label: "Minified characters",
      value:
        statistics.minifiedCharacterCount.toLocaleString(),
      icon: "📦",
    },
    {
      label: "Character difference",
      value:
        formatSignedNumber(
          statistics.characterDifference,
        ),
      description:
        "Formatted output characters minus original input characters.",
      icon: "↔️",
    },
    {
      label: "Input lines",
      value:
        statistics.inputLineCount.toLocaleString(),
      icon: "📝",
    },
    {
      label: "Formatted lines",
      value:
        statistics.formattedLineCount.toLocaleString(),
      icon: "📄",
    },
    {
      label: "Minified lines",
      value:
        statistics.minifiedLineCount.toLocaleString(),
      icon: "➖",
    },
    {
      label: "Whitespace reduction",
      value: `${statistics.compressionPercentage.toLocaleString()}%`,
      description:
        "The percentage removed when compared with the original input.",
      icon: "📉",
    },
  ];

  return (
    <section
      aria-labelledby="json-statistics-heading"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          JSON analysis
        </p>

        <h2
          id="json-statistics-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          JSON statistics
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Review the structure, value distribution, nesting depth and
          output-size differences of the processed JSON.
        </p>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-gray-950">
          Structure overview
        </h3>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {structureCards.map(
            (card) => (
              <StatisticCard
                key={card.label}
                {...card}
              />
            ),
          )}
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-semibold text-gray-950">
          Text and output size
        </h3>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sizeCards.map(
            (card) => (
              <StatisticCard
                key={card.label}
                {...card}
              />
            ),
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            💡
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Counting behavior
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Total values includes JSON objects, arrays and primitive
              values. Total keys counts only property names inside JSON
              objects.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}