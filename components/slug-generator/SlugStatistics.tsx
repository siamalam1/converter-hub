"use client";

import type {
  SlugStatistics as SlugStatisticsData,
} from "@/lib/seo/slug-generator-types";

type SlugStatisticsProps = {
  statistics:
    | SlugStatisticsData
    | null;
  disabled?: boolean;
};

type StatisticItemProps = {
  label: string;
  value: string;
  description: string;
  status?:
    | "default"
    | "success"
    | "warning";
};

const STATUS_CLASS_NAMES = {
  default:
    "border-gray-200 bg-gray-50 text-gray-950",

  success:
    "border-emerald-200 bg-emerald-50 text-emerald-950",

  warning:
    "border-amber-200 bg-amber-50 text-amber-950",
} as const;

function StatisticItem({
  label,
  value,
  description,
  status = "default",
}: StatisticItemProps) {
  return (
    <article
      className={`rounded-2xl border p-4 ${STATUS_CLASS_NAMES[status]}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
        {label}
      </p>

      <p className="mt-2 text-xl font-bold tabular-nums">
        {value}
      </p>

      <p className="mt-2 text-xs leading-5 opacity-75">
        {description}
      </p>
    </article>
  );
}

export default function SlugStatistics({
  statistics,
  disabled = false,
}: SlugStatisticsProps) {
  return (
    <section
      aria-labelledby="slug-statistics-heading"
      aria-disabled={disabled}
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Output analysis
        </p>

        <h2
          id="slug-statistics-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Slug statistics
        </h2>

        <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
          Compare the original input with the generated
          slug and review its final size.
        </p>
      </div>

      {!statistics ? (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center">
          <p className="text-sm font-semibold text-gray-900">
            Statistics are not available yet
          </p>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            Generate a slug to view its character,
            word and segment statistics.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <StatisticItem
              label="Input characters"
              value={
                statistics.inputCharacterCount.toLocaleString()
              }
              description="Characters in the normalized source text."
            />

            <StatisticItem
              label="Output characters"
              value={
                statistics.outputCharacterCount.toLocaleString()
              }
              description="Characters in the generated slug."
              status={
                statistics.reachedMaximumLength
                  ? "warning"
                  : "success"
              }
            />

            <StatisticItem
              label="Segments"
              value={
                statistics.segmentCount.toLocaleString()
              }
              description="Words or values separated inside the slug."
            />

            <StatisticItem
              label="Removed characters"
              value={
                statistics.removedCharacterCount.toLocaleString()
              }
              description="Difference between input and output length."
            />

            <StatisticItem
              label="Removed words"
              value={
                statistics.removedWordCount.toLocaleString()
              }
              description="Input words omitted from the generated result."
            />

            <StatisticItem
              label="Size reduction"
              value={`${statistics.reductionPercentage.toLocaleString()}%`}
              description="Approximate character-length reduction."
              status={
                statistics.reductionPercentage > 0
                  ? "success"
                  : "default"
              }
            />
          </div>

          <div
            className={`mt-5 rounded-2xl border px-4 py-3 text-sm leading-6 ${
              statistics.reachedMaximumLength
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {statistics.reachedMaximumLength
              ? "The generated slug reached the configured maximum length."
              : "The generated slug is below the configured maximum length."}
          </div>
        </>
      )}
    </section>
  );
}