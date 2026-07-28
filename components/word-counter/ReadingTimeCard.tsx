type ReadingTimeCardProps = {
  wordCount: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
  readingWordsPerMinute?: number;
  speakingWordsPerMinute?: number;
};

type TimeEstimate = {
  label: string;
  description: string;
  wordsPerMinute: number;
  icon: string;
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

function normalizeInteger(
  value: number,
): number {
  return Math.floor(
    normalizeNumber(value),
  );
}

function formatDuration(
  minutes: number,
): string {
  const normalizedMinutes =
    normalizeNumber(minutes);

  const totalSeconds =
    Math.round(
      normalizedMinutes * 60,
    );

  if (totalSeconds <= 0) {
    return "0 seconds";
  }

  const hours =
    Math.floor(
      totalSeconds / 3600,
    );

  const remainingSeconds =
    totalSeconds % 3600;

  const wholeMinutes =
    Math.floor(
      remainingSeconds / 60,
    );

  const seconds =
    remainingSeconds % 60;

  const parts: string[] = [];

  if (hours > 0) {
    parts.push(
      `${hours.toLocaleString()} hour${
        hours === 1 ? "" : "s"
      }`,
    );
  }

  if (wholeMinutes > 0) {
    parts.push(
      `${wholeMinutes.toLocaleString()} minute${
        wholeMinutes === 1
          ? ""
          : "s"
      }`,
    );
  }

  if (
    seconds > 0 &&
    hours === 0
  ) {
    parts.push(
      `${seconds.toLocaleString()} second${
        seconds === 1 ? "" : "s"
      }`,
    );
  }

  return parts.join(" ");
}

function calculateMinutes(
  wordCount: number,
  wordsPerMinute: number,
): number {
  const normalizedWordCount =
    normalizeNumber(wordCount);

  const normalizedSpeed =
    normalizeNumber(
      wordsPerMinute,
    );

  if (
    normalizedWordCount === 0 ||
    normalizedSpeed === 0
  ) {
    return 0;
  }

  return (
    normalizedWordCount /
    normalizedSpeed
  );
}

export default function ReadingTimeCard({
  wordCount,
  readingTimeMinutes,
  speakingTimeMinutes,
  readingWordsPerMinute = 200,
  speakingWordsPerMinute = 130,
}: ReadingTimeCardProps) {
  const normalizedWordCount =
    normalizeInteger(wordCount);

  const normalizedReadingSpeed =
    normalizeInteger(
      readingWordsPerMinute,
    );

  const normalizedSpeakingSpeed =
    normalizeInteger(
      speakingWordsPerMinute,
    );

  const readingEstimates: TimeEstimate[] = [
    {
      label: "Fast reading",
      description:
        "Suitable for scanning familiar or simple content.",
      wordsPerMinute: 250,
      icon: "⚡",
    },
    {
      label: "Average reading",
      description:
        "A typical pace for general online and document reading.",
      wordsPerMinute:
        normalizedReadingSpeed ||
        200,
      icon: "📖",
    },
    {
      label: "Careful reading",
      description:
        "Useful for technical, complex, or unfamiliar material.",
      wordsPerMinute: 150,
      icon: "🔍",
    },
  ];

  return (
    <section
      aria-labelledby="reading-time-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          Time estimates
        </p>

        <h2
          id="reading-time-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Reading and speaking time
        </h2>

        <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
          Estimate how long the current
          text may take to read silently
          or present aloud.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <article className="relative overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-6">
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-blue-100/70"
          />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-blue-800">
                Estimated reading time
              </p>

              <p className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                {formatDuration(
                  readingTimeMinutes,
                )}
              </p>
            </div>

            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
            >
              📖
            </span>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
              {normalizedWordCount.toLocaleString()}{" "}
              words
            </span>

            <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
              {normalizedReadingSpeed.toLocaleString()}{" "}
              words/minute
            </span>
          </div>

          <p className="relative mt-4 text-sm leading-6 text-gray-600">
            This estimate uses the
            configured average silent
            reading speed.
          </p>
        </article>

        <article className="relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-5 sm:p-6">
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-100/70"
          />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-violet-800">
                Estimated speaking time
              </p>

              <p className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                {formatDuration(
                  speakingTimeMinutes,
                )}
              </p>
            </div>

            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
            >
              🎙️
            </span>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-800">
              {normalizedWordCount.toLocaleString()}{" "}
              words
            </span>

            <span className="rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-800">
              {normalizedSpeakingSpeed.toLocaleString()}{" "}
              words/minute
            </span>
          </div>

          <p className="relative mt-4 text-sm leading-6 text-gray-600">
            Speaking time may increase
            when pauses, emphasis, slides,
            or audience interaction are
            included.
          </p>
        </article>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-gray-950">
          Reading pace comparison
        </h3>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {readingEstimates.map(
            (estimate) => {
              const estimatedMinutes =
                calculateMinutes(
                  normalizedWordCount,
                  estimate.wordsPerMinute,
                );

              return (
                <article
                  key={estimate.label}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-950">
                        {estimate.label}
                      </p>

                      <p className="mt-2 text-xl font-bold text-blue-700">
                        {formatDuration(
                          estimatedMinutes,
                        )}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm"
                    >
                      {estimate.icon}
                    </span>
                  </div>

                  <p className="mt-3 text-xs font-semibold text-gray-600">
                    {estimate.wordsPerMinute.toLocaleString()}{" "}
                    words/minute
                  </p>

                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    {
                      estimate.description
                    }
                  </p>
                </article>
              );
            },
          )}
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ℹ️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Estimates vary by content
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Technical language,
              unfamiliar terminology,
              punctuation, presentation
              pauses, and reader ability
              can make the real time
              shorter or longer.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}