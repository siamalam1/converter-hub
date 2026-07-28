type DetailedTextStatisticsProps = {
  averageWordLength: number;
  averageSentenceLength: number;
  longestWord: string;
  shortestWord: string;
  uniqueWordCount: number;
  lexicalDiversity: number;
  syllableCount: number;
  estimatedPageCount: number;
};

type StatisticItem = {
  id: string;
  label: string;
  value: string;
  icon: string;
  description: string;
};

function normalizeNumber(
  value: number,
): number {
  if (
    !Number.isFinite(value) ||
    value < 0
  ) {
    return 0;
  }

  return value;
}

function formatInteger(
  value: number,
): string {
  return Math.floor(
    normalizeNumber(value),
  ).toLocaleString();
}

function formatDecimal(
  value: number,
  maximumFractionDigits = 2,
): string {
  return normalizeNumber(
    value,
  ).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  });
}

function formatPercentage(
  value: number,
): string {
  const normalizedValue =
    normalizeNumber(value);

  const percentage =
    normalizedValue <= 1
      ? normalizedValue * 100
      : normalizedValue;

  return `${Math.min(
    100,
    percentage,
  ).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  })}%`;
}

function formatWord(
  value: string,
): string {
  const normalizedWord =
    value.trim();

  return normalizedWord || "—";
}

export default function DetailedTextStatistics({
  averageWordLength,
  averageSentenceLength,
  longestWord,
  shortestWord,
  uniqueWordCount,
  lexicalDiversity,
  syllableCount,
  estimatedPageCount,
}: DetailedTextStatisticsProps) {
  const statistics: StatisticItem[] = [
    {
      id: "average-word-length",
      label: "Average word length",
      value: `${formatDecimal(
        averageWordLength,
      )} characters`,
      icon: "🔡",
      description:
        "Average number of characters contained in each detected word.",
    },
    {
      id: "average-sentence-length",
      label:
        "Average sentence length",
      value: `${formatDecimal(
        averageSentenceLength,
      )} words`,
      icon: "💬",
      description:
        "Average number of words found in each detected sentence.",
    },
    {
      id: "longest-word",
      label: "Longest word",
      value: formatWord(
        longestWord,
      ),
      icon: "📏",
      description:
        "The longest individual word found in the current text.",
    },
    {
      id: "shortest-word",
      label: "Shortest word",
      value: formatWord(
        shortestWord,
      ),
      icon: "🤏",
      description:
        "The shortest individual word found in the current text.",
    },
    {
      id: "unique-words",
      label: "Unique words",
      value: formatInteger(
        uniqueWordCount,
      ),
      icon: "🧩",
      description:
        "Number of distinct words after case-normalized comparison.",
    },
    {
      id: "lexical-diversity",
      label: "Lexical diversity",
      value: formatPercentage(
        lexicalDiversity,
      ),
      icon: "🌈",
      description:
        "The proportion of unique words compared with the total word count.",
    },
    {
      id: "estimated-syllables",
      label: "Estimated syllables",
      value: formatInteger(
        syllableCount,
      ),
      icon: "🎵",
      description:
        "An approximate syllable count based on the detected words.",
    },
    {
      id: "estimated-pages",
      label: "Estimated pages",
      value: formatDecimal(
        estimatedPageCount,
        1,
      ),
      icon: "📄",
      description:
        "Approximate page count based on the configured words-per-page value.",
    },
  ];

  return (
    <section
      aria-labelledby="detailed-text-statistics-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          Deeper insights
        </p>

        <h2
          id="detailed-text-statistics-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Detailed text statistics
        </h2>

        <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
          Explore word structure,
          vocabulary variety, sentence
          length, and estimated document
          size.
        </p>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map(
          (statistic) => (
            <div
              key={statistic.id}
              className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <dt className="text-sm font-semibold text-gray-700">
                    {
                      statistic.label
                    }
                  </dt>

                  <dd className="mt-3 break-words text-2xl font-bold tracking-tight text-gray-950">
                    {
                      statistic.value
                    }
                  </dd>
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm"
                >
                  {statistic.icon}
                </span>
              </div>

              <p className="mt-4 text-xs leading-5 text-gray-600">
                {
                  statistic.description
                }
              </p>
            </div>
          ),
        )}
      </dl>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              📚
            </span>

            <div>
              <p className="text-sm font-semibold text-blue-950">
                Lexical diversity
              </p>

              <p className="mt-1 text-sm leading-6 text-blue-900">
                A higher percentage
                generally means the text
                uses a wider variety of
                words. Very short text can
                naturally produce a high
                percentage.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              ℹ️
            </span>

            <div>
              <p className="text-sm font-semibold text-amber-950">
                Estimated values
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-900">
                Syllable and page totals
                are estimates. Results may
                vary for abbreviations,
                names, technical words,
                multilingual text, and
                unusual formatting.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}