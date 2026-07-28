type WordCounterSummaryProps = {
  wordCount: number;
  characterCount: number;
  characterCountWithoutSpaces: number;
  sentenceCount: number;
  paragraphCount: number;
  lineCount: number;
};

type SummaryItem = {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  icon: string;
  description: string;
  featured?: boolean;
};

function normalizeCount(
  value: number,
): number {
  if (
    !Number.isFinite(value) ||
    value < 0
  ) {
    return 0;
  }

  return Math.floor(value);
}

function formatCount(
  value: number,
): string {
  return normalizeCount(
    value,
  ).toLocaleString();
}

export default function WordCounterSummary({
  wordCount,
  characterCount,
  characterCountWithoutSpaces,
  sentenceCount,
  paragraphCount,
  lineCount,
}: WordCounterSummaryProps) {
  const summaryItems: SummaryItem[] = [
    {
      id: "words",
      label: "Words",
      shortLabel: "word",
      value: wordCount,
      icon: "📝",
      description:
        "Total words detected in the current text.",
      featured: true,
    },
    {
      id: "characters",
      label: "Characters",
      shortLabel: "character",
      value: characterCount,
      icon: "🔤",
      description:
        "All characters, including spaces and line breaks.",
      featured: true,
    },
    {
      id: "characters-without-spaces",
      label: "Characters without spaces",
      shortLabel:
        "character without spaces",
      value:
        characterCountWithoutSpaces,
      icon: "⌨️",
      description:
        "Characters counted after excluding whitespace.",
    },
    {
      id: "sentences",
      label: "Sentences",
      shortLabel: "sentence",
      value: sentenceCount,
      icon: "💬",
      description:
        "Estimated number of complete sentences.",
    },
    {
      id: "paragraphs",
      label: "Paragraphs",
      shortLabel: "paragraph",
      value: paragraphCount,
      icon: "📑",
      description:
        "Non-empty text blocks separated by line breaks.",
    },
    {
      id: "lines",
      label: "Lines",
      shortLabel: "line",
      value: lineCount,
      icon: "📏",
      description:
        "Total non-empty and empty lines in the text.",
    },
  ];

  return (
    <section
      aria-labelledby="word-counter-summary-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Live analysis
          </p>

          <h2
            id="word-counter-summary-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Text summary
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
            These statistics update
            automatically whenever the
            current text changes.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-green-500"
          />

          Live results
        </div>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryItems.map(
          (item) => {
            const normalizedValue =
              normalizeCount(
                item.value,
              );

            const accessibleUnit =
              normalizedValue === 1
                ? item.shortLabel
                : `${item.shortLabel}s`;

            return (
              <div
                key={item.id}
                className={`relative overflow-hidden rounded-2xl border p-5 ${
                  item.featured
                    ? "border-blue-200 bg-gradient-to-br from-blue-50 to-white"
                    : "border-gray-200 bg-gray-50"
                }`}
              >
                {item.featured && (
                  <div
                    aria-hidden="true"
                    className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-100/70"
                  />
                )}

                <div className="relative flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <dt className="text-sm font-semibold text-gray-700">
                      {item.label}
                    </dt>

                    <dd
                      aria-label={`${formatCount(
                        normalizedValue,
                      )} ${accessibleUnit}`}
                      className={`mt-3 break-words font-bold tracking-tight text-gray-950 ${
                        item.featured
                          ? "text-4xl sm:text-5xl"
                          : "text-3xl sm:text-4xl"
                      }`}
                    >
                      {formatCount(
                        normalizedValue,
                      )}
                    </dd>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`flex shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ${
                      item.featured
                        ? "h-12 w-12 text-2xl"
                        : "h-11 w-11 text-xl"
                    }`}
                  >
                    {item.icon}
                  </span>
                </div>

                <p className="relative mt-4 text-xs leading-5 text-gray-600">
                  {item.description}
                </p>
              </div>
            );
          },
        )}
      </dl>

      <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ℹ️
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Count interpretation
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Sentence and paragraph
              totals are calculated from
              text structure and
              punctuation, so unusual
              formatting may produce
              slightly different results
              from some writing
              applications.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}