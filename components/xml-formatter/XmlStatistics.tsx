import type {
  XmlStatisticsResult,
} from "@/lib/xml/xml-formatter-types";

type XmlStatisticsProps = {
  statistics: XmlStatisticsResult | null;
};

type StatisticCardProps = {
  label: string;
  value: string;
  description: string;
  icon: string;
};

function StatisticCard({
  label,
  value,
  description,
  icon,
}: StatisticCardProps) {
  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl">
          <span aria-hidden="true">
            {icon}
          </span>
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {label}
          </p>

          <p className="mt-1 break-all text-xl font-bold text-gray-950">
            {value}
          </p>

          <p className="mt-2 text-xs leading-5 text-gray-600">
            {description}
          </p>
        </div>
      </div>
    </article>
  );
}

function formatNumber(
  value: number,
): string {
  return value.toLocaleString();
}

function formatPercentage(
  value: number,
): string {
  return `${value.toFixed(2)}%`;
}

export default function XmlStatistics({
  statistics,
}: XmlStatisticsProps) {
  if (!statistics) {
    return (
      <section
        aria-labelledby="xml-statistics-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-2xl">
            <span aria-hidden="true">
              📊
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              XML statistics
            </p>

            <h2
              id="xml-statistics-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              No statistics available
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Process valid XML to analyse
              its structure, nodes,
              namespaces, characters and
              line counts.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const structuralStatistics = [
    {
      label:
        "Root element",

      value:
        statistics.rootElementName ||
        "Unknown",

      description:
        "The document's top-level XML element.",

      icon:
        "🌳",
    },
    {
      label:
        "Elements",

      value:
        formatNumber(
          statistics.elementCount,
        ),

      description:
        "Total element nodes in the document.",

      icon:
        "🏷️",
    },
    {
      label:
        "Attributes",

      value:
        formatNumber(
          statistics.attributeCount,
        ),

      description:
        "Total attributes attached to XML elements.",

      icon:
        "🔖",
    },
    {
      label:
        "Text nodes",

      value:
        formatNumber(
          statistics.textNodeCount,
        ),

      description:
        "Meaningful non-whitespace text nodes.",

      icon:
        "📝",
    },
    {
      label:
        "Comments",

      value:
        formatNumber(
          statistics.commentCount,
        ),

      description:
        "XML comment nodes detected in the input.",

      icon:
        "💬",
    },
    {
      label:
        "CDATA sections",

      value:
        formatNumber(
          statistics.cdataSectionCount,
        ),

      description:
        "CDATA blocks preserved as raw character data.",

      icon:
        "📦",
    },
    {
      label:
        "Processing instructions",

      value:
        formatNumber(
          statistics.processingInstructionCount,
        ),

      description:
        "Non-declaration processing instruction nodes.",

      icon:
        "⚙️",
    },
    {
      label:
        "Namespaces",

      value:
        formatNumber(
          statistics.namespaceCount,
        ),

      description:
        "Unique namespace URIs found in the document.",

      icon:
        "🌐",
    },
    {
      label:
        "Maximum depth",

      value:
        formatNumber(
          statistics.maximumDepth,
        ),

      description:
        "Deepest nested XML element level.",

      icon:
        "📐",
    },
  ] as const;

  const sizeStatistics = [
    {
      label:
        "Input characters",

      value:
        formatNumber(
          statistics.inputCharacterCount,
        ),

      description:
        "Characters in the original XML input.",

      icon:
        "⌨️",
    },
    {
      label:
        "Formatted characters",

      value:
        formatNumber(
          statistics.formattedCharacterCount,
        ),

      description:
        "Characters in pretty-formatted output.",

      icon:
        "✨",
    },
    {
      label:
        "Minified characters",

      value:
        formatNumber(
          statistics.minifiedCharacterCount,
        ),

      description:
        "Characters in compact minified output.",

      icon:
        "📦",
    },
    {
      label:
        "Character difference",

      value:
        formatNumber(
          statistics.characterDifference,
        ),

      description:
        "Original input length minus minified length.",

      icon:
        "↕️",
    },
    {
      label:
        "Compression",

      value:
        formatPercentage(
          statistics.compressionPercentage,
        ),

      description:
        "Estimated size reduction compared with the input.",

      icon:
        "📉",
    },
    {
      label:
        "Input lines",

      value:
        formatNumber(
          statistics.inputLineCount,
        ),

      description:
        "Line count in the original XML input.",

      icon:
        "📄",
    },
    {
      label:
        "Formatted lines",

      value:
        formatNumber(
          statistics.formattedLineCount,
        ),

      description:
        "Line count in pretty-formatted output.",

      icon:
        "📋",
    },
    {
      label:
        "Minified lines",

      value:
        formatNumber(
          statistics.minifiedLineCount,
        ),

      description:
        "Line count in compact minified output.",

      icon:
        "➖",
    },
  ] as const;

  return (
    <section
      aria-labelledby="xml-statistics-heading"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          XML statistics
        </p>

        <h2
          id="xml-statistics-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Document structure and size
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Review XML node counts, nesting
          depth, namespace usage and output
          size differences.
        </p>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-gray-950">
          Document structure
        </h3>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {structuralStatistics.map(
            (item) => (
              <StatisticCard
                key={item.label}
                label={item.label}
                value={item.value}
                description={
                  item.description
                }
                icon={item.icon}
              />
            ),
          )}
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-semibold text-gray-950">
          Output size comparison
        </h3>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {sizeStatistics.map(
            (item) => (
              <StatisticCard
                key={item.label}
                label={item.label}
                value={item.value}
                description={
                  item.description
                }
                icon={item.icon}
              />
            ),
          )}
        </div>
      </div>

      {statistics.compressionPercentage <
        0 && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
          <p className="text-sm font-semibold text-amber-950">
            Minified output is larger than
            the input
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-800">
            This can happen when the input
            uses compact self-closing syntax
            differently, or when XML
            declarations, entities or
            serialization rules produce
            slightly longer output.
          </p>
        </div>
      )}
    </section>
  );
}