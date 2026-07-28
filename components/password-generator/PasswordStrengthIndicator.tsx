import type {
  PasswordStrengthLevel,
  PasswordStrengthResult,
} from "@/lib/text/password-types";

type PasswordStrengthIndicatorProps = {
  strength: PasswordStrengthResult | null;
};

type StrengthStyle = {
  badge: string;
  bar: string;
  panel: string;
  text: string;
};

const STRENGTH_STYLES: Record<
  PasswordStrengthLevel,
  StrengthStyle
> = {
  "very-weak": {
    badge:
      "border-red-200 bg-red-50 text-red-700",
    bar: "bg-red-500",
    panel:
      "border-red-200 bg-red-50",
    text: "text-red-950",
  },

  weak: {
    badge:
      "border-orange-200 bg-orange-50 text-orange-700",
    bar: "bg-orange-500",
    panel:
      "border-orange-200 bg-orange-50",
    text: "text-orange-950",
  },

  fair: {
    badge:
      "border-amber-200 bg-amber-50 text-amber-700",
    bar: "bg-amber-500",
    panel:
      "border-amber-200 bg-amber-50",
    text: "text-amber-950",
  },

  strong: {
    badge:
      "border-blue-200 bg-blue-50 text-blue-700",
    bar: "bg-blue-500",
    panel:
      "border-blue-200 bg-blue-50",
    text: "text-blue-950",
  },

  "very-strong": {
    badge:
      "border-green-200 bg-green-50 text-green-700",
    bar: "bg-green-500",
    panel:
      "border-green-200 bg-green-50",
    text: "text-green-950",
  },
};

function formatLargeNumber(
  value: number,
): string {
  if (!Number.isFinite(value)) {
    return "Extremely large";
  }

  if (value < 1_000) {
    return Math.round(value).toLocaleString();
  }

  if (value < 1_000_000) {
    return `${(value / 1_000).toFixed(1)} thousand`;
  }

  if (value < 1_000_000_000) {
    return `${(value / 1_000_000).toFixed(1)} million`;
  }

  if (value < 1_000_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)} billion`;
  }

  const exponent =
    Math.floor(Math.log10(value));

  return `Approximately 10^${exponent}`;
}

function formatScore(
  value: number,
): string {
  return Math.max(
    0,
    Math.round(value),
  ).toString();
}

function MetricCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <article className="rounded-xl border border-gray-200 bg-gray-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>

      <p className="mt-2 break-words text-lg font-bold text-gray-950">
        {value}
      </p>

      <p className="mt-1 text-xs leading-5 text-gray-600">
        {description}
      </p>
    </article>
  );
}

function ScoreRow({
  label,
  value,
  maximum,
  isPenalty = false,
}: {
  label: string;
  value: number;
  maximum: number;
  isPenalty?: boolean;
}) {
  const normalizedValue =
    Math.min(
      maximum,
      Math.max(0, value),
    );

  const percentage =
    maximum > 0
      ? (normalizedValue / maximum) * 100
      : 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-gray-700">
          {label}
        </span>

        <span
          className={`font-semibold ${
            isPenalty
              ? "text-red-700"
              : "text-gray-950"
          }`}
        >
          {isPenalty && normalizedValue > 0
            ? "−"
            : ""}
          {formatScore(normalizedValue)}
          <span className="font-normal text-gray-500">
            /{maximum}
          </span>
        </span>
      </div>

      <div
        aria-hidden="true"
        className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${
            isPenalty
              ? "bg-red-400"
              : "bg-blue-500"
          }`}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

export default function PasswordStrengthIndicator({
  strength,
}: PasswordStrengthIndicatorProps) {
  if (!strength) {
    return (
      <section
        aria-labelledby="password-strength-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2
          id="password-strength-heading"
          className="text-lg font-semibold text-gray-950"
        >
          Password strength
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Generate a password to view its security analysis.
        </p>

        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center">
          <span
            aria-hidden="true"
            className="text-4xl"
          >
            📊
          </span>

          <h3 className="mt-4 text-base font-semibold text-gray-950">
            No strength result yet
          </h3>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-600">
            The generated password will be evaluated for length,
            character variety, entropy, repetition, and predictable
            sequences.
          </p>
        </div>
      </section>
    );
  }

  const styles =
    STRENGTH_STYLES[strength.level];

  const score =
    Math.min(
      100,
      Math.max(0, strength.score),
    );

  const feedback =
    strength.feedback.length > 0
      ? strength.feedback
      : [
          "No additional strength feedback is available.",
        ];

  return (
    <section
      aria-labelledby="password-strength-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="password-strength-heading"
            className="text-lg font-semibold text-gray-950"
          >
            Password strength
          </h2>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Review the estimated strength of the first generated
            password.
          </p>
        </div>

        <span
          className={`inline-flex min-h-9 w-fit items-center rounded-full border px-3 py-1.5 text-sm font-semibold ${styles.badge}`}
        >
          {strength.label}
        </span>
      </div>

      <div className={`mt-6 rounded-2xl border p-5 ${styles.panel}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
              Strength score
            </p>

            <p
              className={`mt-1 text-4xl font-bold tracking-tight ${styles.text}`}
            >
              {formatScore(score)}
              <span className="text-lg font-semibold text-gray-500">
                /100
              </span>
            </p>
          </div>

          <p
            aria-live="polite"
            className={`text-sm font-semibold ${styles.text}`}
          >
            {strength.label}
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Password strength score"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(score)}
          aria-valuetext={`${strength.label}, ${Math.round(
            score,
          )} out of 100`}
          className="mt-5 h-3 overflow-hidden rounded-full bg-white/80"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${styles.bar}`}
            style={{
              width: `${score}%`,
            }}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          label="Entropy"
          value={`${strength.entropyBits.toFixed(
            2,
          )} bits`}
          description="Estimated randomness based on length and detected character pool."
        />

        <MetricCard
          label="Character pool"
          value={strength.characterPoolSize.toLocaleString()}
          description="Approximate number of possible characters for each position."
        />

        <MetricCard
          label="Combinations"
          value={formatLargeNumber(
            strength.estimatedCombinations,
          )}
          description="Estimated number of possible passwords under the entropy model."
        />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-gray-950">
          Score breakdown
        </h3>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Positive scores increase strength. Penalties reduce the
          final score.
        </p>

        <div className="mt-5 space-y-5">
          <ScoreRow
            label="Length"
            value={
              strength.breakdown
                .lengthScore
            }
            maximum={38}
          />

          <ScoreRow
            label="Character variety"
            value={
              strength.breakdown
                .varietyScore
            }
            maximum={24}
          />

          <ScoreRow
            label="Complexity"
            value={
              strength.breakdown
                .complexityScore
            }
            maximum={34}
          />

          <ScoreRow
            label="Repetition penalty"
            value={
              strength.breakdown
                .repetitionPenalty
            }
            maximum={20}
            isPenalty
          />

          <ScoreRow
            label="Sequence penalty"
            value={
              strength.breakdown
                .sequencePenalty
            }
            maximum={18}
            isPenalty
          />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-xl"
          >
            💡
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-blue-950">
              Strength feedback
            </h3>

            <ul className="mt-3 space-y-2">
              {feedback.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm leading-6 text-blue-900"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500"
                  />

                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ⚠️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Strength estimates are informational
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Entropy and combination counts are mathematical
              estimates. Actual security also depends on secure
              storage, unique use, account protections, and whether
              the password has been exposed elsewhere.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}