type StaleDataWarningProps = {
  isStale: boolean;
  ageSeconds: number;
  warning?: string;
  isRefreshing?: boolean;
  onRefresh?: () => void;
};

function formatDataAge(ageSeconds: number): string {
  if (!Number.isFinite(ageSeconds) || ageSeconds <= 0) {
    return "a few moments";
  }

  if (ageSeconds < 60) {
    const roundedSeconds = Math.floor(ageSeconds);

    return `${roundedSeconds} second${
      roundedSeconds === 1 ? "" : "s"
    }`;
  }

  if (ageSeconds < 3600) {
    const minutes = Math.floor(ageSeconds / 60);

    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }

  if (ageSeconds < 86_400) {
    const hours = Math.floor(ageSeconds / 3600);

    return `${hours} hour${hours === 1 ? "" : "s"}`;
  }

  const days = Math.floor(ageSeconds / 86_400);

  return `${days} day${days === 1 ? "" : "s"}`;
}

export default function StaleDataWarning({
  isStale,
  ageSeconds,
  warning,
  isRefreshing = false,
  onRefresh,
}: StaleDataWarningProps) {
  if (!isStale) {
    return null;
  }

  const formattedAge = formatDataAge(ageSeconds);

  return (
    <aside
      role="alert"
      aria-labelledby="stale-currency-data-heading"
      className="rounded-xl border border-amber-300 bg-amber-50 p-4"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-lg"
        >
          ⚠️
        </span>

        <div className="min-w-0 flex-1">
          <h3
            id="stale-currency-data-heading"
            className="text-sm font-semibold text-amber-950"
          >
            Market rate may be outdated
          </h3>

          <p className="mt-1 text-sm leading-6 text-amber-900">
            {warning ||
              `The latest provider request was unavailable, so the last successful rate from ${formattedAge} ago is being displayed.`}
          </p>

          <p className="mt-2 text-xs leading-5 text-amber-800">
            Exchange and cryptocurrency prices can change quickly.
            Verify the latest market price before making a financial
            transaction.
          </p>

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="mt-3 inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className={`h-4 w-4 ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              >
                <path
                  d="M20 11A8 8 0 1 0 18.2 16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                <path
                  d="M20 5V11H14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {isRefreshing
                ? "Refreshing..."
                : "Try latest rate"}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}