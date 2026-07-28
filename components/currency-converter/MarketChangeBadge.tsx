import type {
  MarketDirection,
} from "@/lib/converter/currency-types";

type MarketChangeBadgeProps = {
  direction: MarketDirection;
  changePercentage?: number | null;
  change?: number | null;
  comparisonPeriod?: "24h" | "1d" | "latest";
  showAbsoluteChange?: boolean;
  compact?: boolean;
  isLoading?: boolean;
  className?: string;
};

function formatPercentage(
  value: number | null | undefined,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "Unavailable";
  }

  const absoluteValue = Math.abs(value);

  if (absoluteValue === 0) {
    return "0.00%";
  }

  if (absoluteValue < 0.01) {
    return `${absoluteValue.toFixed(4)}%`;
  }

  return `${absoluteValue.toFixed(2)}%`;
}

function formatAbsoluteChange(
  value: number | null | undefined,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "";
  }

  const absoluteValue = Math.abs(value);

  if (absoluteValue === 0) {
    return "0";
  }

  if (absoluteValue >= 1_000_000) {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(absoluteValue);
  }

  if (absoluteValue < 0.000001) {
    return absoluteValue.toExponential(4);
  }

  return new Intl.NumberFormat("en-US", {
    maximumSignificantDigits: 8,
  }).format(absoluteValue);
}

function getPeriodLabel(
  comparisonPeriod: "24h" | "1d" | "latest",
): string {
  switch (comparisonPeriod) {
    case "24h":
      return "24h";

    case "1d":
      return "1 day";

    case "latest":
    default:
      return "latest period";
  }
}

function getDirectionLabel(
  direction: MarketDirection,
): string {
  switch (direction) {
    case "up":
      return "Up";

    case "down":
      return "Down";

    case "unchanged":
    default:
      return "Unchanged";
  }
}

function getDirectionSymbol(
  direction: MarketDirection,
): string {
  switch (direction) {
    case "up":
      return "▲";

    case "down":
      return "▼";

    case "unchanged":
    default:
      return "—";
  }
}

function getBadgeClasses(
  direction: MarketDirection,
): string {
  switch (direction) {
    case "up":
      return "border-green-200 bg-green-50 text-green-700";

    case "down":
      return "border-red-200 bg-red-50 text-red-700";

    case "unchanged":
    default:
      return "border-gray-200 bg-gray-100 text-gray-700";
  }
}

export default function MarketChangeBadge({
  direction,
  changePercentage = null,
  change = null,
  comparisonPeriod = "24h",
  showAbsoluteChange = false,
  compact = false,
  isLoading = false,
  className = "",
}: MarketChangeBadgeProps) {
  if (isLoading) {
    return (
      <span
        role="status"
        aria-label="Loading market change"
        className={`inline-flex animate-pulse items-center rounded-full bg-gray-200 ${
          compact ? "h-7 w-20" : "h-9 w-32"
        } ${className}`}
      >
        <span className="sr-only">
          Loading market change
        </span>
      </span>
    );
  }

  const hasPercentage =
    changePercentage !== null &&
    changePercentage !== undefined &&
    Number.isFinite(changePercentage);

  const percentageText = formatPercentage(
    changePercentage,
  );

  const absoluteChangeText = formatAbsoluteChange(change);

  const directionLabel = getDirectionLabel(direction);
  const directionSymbol = getDirectionSymbol(direction);
  const periodLabel = getPeriodLabel(comparisonPeriod);

  const accessibleLabel = hasPercentage
    ? `${directionLabel} ${percentageText} during the ${periodLabel}`
    : `Market movement ${directionLabel.toLowerCase()}; percentage unavailable`;

  return (
    <span
      aria-label={accessibleLabel}
      title={accessibleLabel}
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border font-semibold ${getBadgeClasses(
        direction,
      )} ${
        compact
          ? "min-h-7 px-2.5 py-1 text-xs"
          : "min-h-9 px-3.5 py-1.5 text-sm"
      } ${className}`}
    >
      <span aria-hidden="true">
        {directionSymbol}
      </span>

      <span>
        {percentageText}
      </span>

      {!compact && (
        <span className="font-medium opacity-80">
          {periodLabel}
        </span>
      )}

      {showAbsoluteChange && absoluteChangeText && (
        <>
          <span
            aria-hidden="true"
            className="opacity-50"
          >
            •
          </span>

          <span className="max-w-32 truncate font-medium">
            {direction === "down" ? "-" : direction === "up" ? "+" : ""}
            {absoluteChangeText}
          </span>
        </>
      )}
    </span>
  );
}