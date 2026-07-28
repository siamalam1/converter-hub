import {
  formatEstimatedTime,
} from "@/lib/text/text-statistics";

import type {
  TextStatistics as TextStatisticsData,
} from "@/lib/text/text-case-types";

type TextStatisticsProps = {
  statistics: TextStatisticsData;
  title?: string;
  description?: string;
  sourceLabel?: string;
};

type StatisticItem = {
  label: string;
  value: string;
  description: string;
  icon: string;
};

function formatNumber(
  value: number,
): string {
  return value.toLocaleString();
}

export default function TextStatistics({
  statistics,
  title = "Text statistics",
  description = "Review detailed measurements for the current text.",
  sourceLabel = "Input text",
}: TextStatisticsProps) {
  const hasText =
    statistics.characters > 0;

  const primaryStatistics: StatisticItem[] =
    [
      {
        label: "Characters",
        value: formatNumber(
          statistics.characters,
        ),
        description:
          "All Unicode characters, including spaces and line breaks.",
        icon: "Aa",
      },
      {
        label: "Without spaces",
        value: formatNumber(
          statistics.charactersWithoutSpaces,
        ),
        description:
          "Characters after excluding whitespace.",
        icon: "↔",
      },
      {
        label: "Words",
        value: formatNumber(
          statistics.words,
        ),
        description:
          "Detected words containing letters or numbers.",
        icon: "W",
      },
      {
        label: "Sentences",
        value: formatNumber(
          statistics.sentences,
        ),
        description:
          "Estimated sentences based on ending punctuation.",
        icon: ".",
      },
      {
        label: "Lines",
        value: formatNumber(
          statistics.lines,
        ),
        description:
          "Total lines, including blank lines.",
        icon: "☰",
      },
      {
        label: "Paragraphs",
        value: formatNumber(
          statistics.paragraphs,
        ),
        description:
          "Text sections separated by one or more blank lines.",
        icon: "¶",
      },
    ];

  const detailedStatistics: StatisticItem[] =
    [
      {
        label: "Letters",
        value: formatNumber(
          statistics.letters,
        ),
        description:
          "Unicode alphabetic characters.",
        icon: "A",
      },
      {
        label: "Numbers",
        value: formatNumber(
          statistics.numbers,
        ),
        description:
          "Unicode numeric characters.",
        icon: "123",
      },
      {
        label: "Whitespace",
        value: formatNumber(
          statistics.whitespaceCharacters,
        ),
        description:
          "Spaces, tabs and line-break characters.",
        icon: "␣",
      },
      {
        label: "Non-empty lines",
        value: formatNumber(
          statistics.nonEmptyLines,
        ),
        description:
          "Lines containing visible text.",
        icon: "≡",
      },
    ];

  return (
    <section
      aria-labelledby="text-statistics-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h2
            id="text-statistics-heading"
            className="text-lg font-semibold text-gray-950"
          >
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            {description}
          </p>
        </div>

        <span className="inline-flex w-fit items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
          {sourceLabel}
        </span>
      </div>

      {!hasText && (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-9 text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl font-bold text-gray-500 shadow-sm"
          >
            0
          </span>

          <h3 className="mt-4 text-base font-semibold text-gray-950">
            No text statistics yet
          </h3>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-600">
            Enter or paste some text to
            calculate characters, words,
            sentences, lines, paragraphs,
            and estimated reading time.
          </p>
        </div>
      )}

      <dl
        aria-label={`${sourceLabel} primary statistics`}
        className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {primaryStatistics.map(
          (item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <dt className="text-sm font-medium text-gray-600">
                    {item.label}
                  </dt>

                  <dd className="mt-2 break-all text-2xl font-bold tracking-tight text-gray-950">
                    {item.value}
                  </dd>
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl bg-white px-2 text-sm font-bold text-blue-700 shadow-sm"
                >
                  {item.icon}
                </span>
              </div>

              <p className="mt-3 text-xs leading-5 text-gray-500">
                {item.description}
              </p>
            </div>
          ),
        )}
      </dl>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section
          aria-labelledby="text-details-heading"
          className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
        >
          <h3
            id="text-details-heading"
            className="text-base font-semibold text-gray-950"
          >
            Detailed counts
          </h3>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Additional character and
            line measurements.
          </p>

          <dl className="mt-5 divide-y divide-gray-200">
            {detailedStatistics.map(
              (item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-lg bg-white px-2 text-xs font-bold text-gray-700 shadow-sm"
                    >
                      {item.icon}
                    </span>

                    <div className="min-w-0">
                      <dt className="text-sm font-semibold text-gray-900">
                        {item.label}
                      </dt>

                      <p className="mt-0.5 text-xs leading-5 text-gray-500">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <dd className="shrink-0 text-base font-bold text-gray-950">
                    {item.value}
                  </dd>
                </div>
              ),
            )}
          </dl>
        </section>

        <section
          aria-labelledby="text-time-heading"
          className="rounded-2xl border border-blue-100 bg-blue-50 p-5"
        >
          <h3
            id="text-time-heading"
            className="text-base font-semibold text-blue-950"
          >
            Estimated time
          </h3>

          <p className="mt-1 text-sm leading-6 text-blue-900">
            Calculated from the detected
            word count using average
            reading and speaking speeds.
          </p>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-blue-100 bg-white p-4">
              <dt className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <span aria-hidden="true">
                  📖
                </span>

                Reading time
              </dt>

              <dd className="mt-3 text-xl font-bold text-gray-950">
                {formatEstimatedTime(
                  statistics
                    .estimatedReadingTimeMinutes,
                )}
              </dd>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Based on approximately
                200 words per minute.
              </p>
            </div>

            <div className="rounded-xl border border-blue-100 bg-white p-4">
              <dt className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <span aria-hidden="true">
                  🎙️
                </span>

                Speaking time
              </dt>

              <dd className="mt-3 text-xl font-bold text-gray-950">
                {formatEstimatedTime(
                  statistics
                    .estimatedSpeakingTimeMinutes,
                )}
              </dd>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Based on approximately
                130 words per minute.
              </p>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-100/60 px-4 py-3">
            <p className="text-xs leading-5 text-blue-900">
              Time values are estimates.
              Actual reading and speaking
              speeds vary based on language,
              content complexity, and the
              reader.
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}