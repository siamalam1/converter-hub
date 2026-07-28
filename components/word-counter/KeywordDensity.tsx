type KeywordDensityItem = {
  word: string;
  count: number;
  density: number;
};

type KeywordDensityProps = {
  keywords: KeywordDensityItem[];
  totalWordCount: number;
  maximumItems?: number;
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

function normalizeDensity(
  value: number,
): number {
  if (
    !Number.isFinite(value) ||
    value < 0
  ) {
    return 0;
  }

  /*
   * Supports both:
   * 0.25  → 25%
   * 25    → 25%
   */
  const normalizedValue =
    value <= 1
      ? value * 100
      : value;

  return Math.min(
    100,
    normalizedValue,
  );
}

function formatDensity(
  value: number,
): string {
  return `${normalizeDensity(
    value,
  ).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}%`;
}

function normalizeKeyword(
  value: string,
): string {
  return value.trim();
}

export default function KeywordDensity({
  keywords,
  totalWordCount,
  maximumItems = 10,
}: KeywordDensityProps) {
  const normalizedMaximumItems =
    Math.max(
      1,
      Math.floor(maximumItems),
    );

  const normalizedKeywords =
    keywords
      .map((keyword) => ({
        word: normalizeKeyword(
          keyword.word,
        ),

        count: normalizeCount(
          keyword.count,
        ),

        density:
          normalizeDensity(
            keyword.density,
          ),
      }))
      .filter(
        (keyword) =>
          keyword.word.length > 0 &&
          keyword.count > 0,
      )
      .sort(
        (firstKeyword, secondKeyword) =>
          secondKeyword.count -
            firstKeyword.count ||
          secondKeyword.density -
            firstKeyword.density ||
          firstKeyword.word.localeCompare(
            secondKeyword.word,
          ),
      )
      .slice(
        0,
        normalizedMaximumItems,
      );

  const normalizedWordCount =
    normalizeCount(
      totalWordCount,
    );

  const highestDensity =
    normalizedKeywords.length > 0
      ? Math.max(
          ...normalizedKeywords.map(
            (keyword) =>
              keyword.density,
          ),
        )
      : 0;

  return (
    <section
      aria-labelledby="keyword-density-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Word frequency
          </p>

          <h2
            id="keyword-density-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Keyword density
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
            Discover the most frequently
            used words and how much of the
            current text each keyword
            represents.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700">
          <span aria-hidden="true">
            🔍
          </span>

          Top{" "}
          {normalizedMaximumItems.toLocaleString()}
        </div>
      </div>

      {normalizedKeywords.length ===
      0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            🔎
          </span>

          <p className="mt-4 text-sm font-semibold text-gray-800">
            No keywords available
          </p>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-gray-600">
            Add more text to generate
            keyword frequency and density
            results.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200">
          <div className="hidden grid-cols-[4rem_minmax(0,1fr)_8rem_8rem] gap-4 border-b border-gray-200 bg-gray-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 md:grid">
            <span>Rank</span>
            <span>Keyword</span>
            <span className="text-right">
              Count
            </span>
            <span className="text-right">
              Density
            </span>
          </div>

          <ol className="divide-y divide-gray-200">
            {normalizedKeywords.map(
              (
                keyword,
                index,
              ) => {
                const visualWidth =
                  highestDensity > 0
                    ? Math.min(
                        100,
                        Math.max(
                          4,
                          (keyword.density /
                            highestDensity) *
                            100,
                        ),
                      )
                    : 0;

                return (
                  <li
                    key={`${keyword.word}-${index}`}
                    className="px-4 py-5 sm:px-5"
                  >
                    <div className="grid gap-4 md:grid-cols-[4rem_minmax(0,1fr)_8rem_8rem] md:items-center">
                      <div className="flex items-center justify-between md:block">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 md:hidden">
                          Rank
                        </span>

                        <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-blue-100 bg-blue-50 px-2 text-sm font-bold text-blue-700">
                          {index + 1}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <p className="break-words text-base font-semibold text-gray-950">
                            {keyword.word}
                          </p>

                          <span className="text-xs font-semibold text-gray-500 md:hidden">
                            {formatDensity(
                              keyword.density,
                            )}
                          </span>
                        </div>

                        <div
                          role="progressbar"
                          aria-label={`${keyword.word} keyword density`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Math.round(
                            keyword.density,
                          )}
                          className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"
                        >
                          <div
                            className="h-full rounded-full bg-blue-600 transition-[width]"
                            style={{
                              width: `${visualWidth}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:block md:text-right">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 md:hidden">
                          Count
                        </span>

                        <span className="text-sm font-semibold text-gray-800">
                          {keyword.count.toLocaleString()}
                        </span>
                      </div>

                      <div className="hidden text-right md:block">
                        <span className="text-sm font-semibold text-blue-700">
                          {formatDensity(
                            keyword.density,
                          )}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              },
            )}
          </ol>
        </div>
      )}

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              📊
            </span>

            <div>
              <p className="text-sm font-semibold text-blue-950">
                Density calculation
              </p>

              <p className="mt-1 text-sm leading-6 text-blue-900">
                Keyword density is based
                on how many times a word
                appears compared with the
                total{" "}
                {normalizedWordCount.toLocaleString()}{" "}
                detected word
                {normalizedWordCount === 1
                  ? ""
                  : "s"}.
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
                Common words
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-900">
                The keyword engine may
                exclude common stop words,
                punctuation, symbols, and
                very short terms from the
                ranking.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}