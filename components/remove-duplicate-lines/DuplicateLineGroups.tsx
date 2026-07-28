"use client";

import {
  useMemo,
  useState,
} from "react";

import type {
  DuplicateLineGroup,
  DuplicateLinesResult,
} from "@/lib/text/remove-duplicate-lines-types";

type DuplicateLineGroupsProps = {
  result: DuplicateLinesResult | null;

  isProcessing?: boolean;

  initialVisibleCount?: number;
};

type DuplicateGroupCardProps = {
  group: DuplicateLineGroup;

  groupIndex: number;

  keepMode:
    | "first"
    | "last";
};

function formatLineNumbers(
  lineNumbers: number[],
  maximumVisible = 8,
): string {
  if (
    lineNumbers.length <=
    maximumVisible
  ) {
    return lineNumbers
      .map(
        (lineNumber) =>
          lineNumber.toLocaleString(),
      )
      .join(", ");
  }

  const visibleLineNumbers =
    lineNumbers.slice(
      0,
      maximumVisible,
    );

  const hiddenCount =
    lineNumbers.length -
    visibleLineNumbers.length;

  return `${visibleLineNumbers
    .map(
      (lineNumber) =>
        lineNumber.toLocaleString(),
    )
    .join(", ")} and ${hiddenCount.toLocaleString()} more`;
}

function createRemovedLineNumbers(
  group: DuplicateLineGroup,
): number[] {
  return group.lineNumbers.filter(
    (lineNumber) =>
      lineNumber !==
      group.keptLineNumber,
  );
}

function DuplicateGroupCard({
  group,
  groupIndex,
  keepMode,
}: DuplicateGroupCardProps) {
  const [
    isExpanded,
    setIsExpanded,
  ] = useState(false);

  const removedLineNumbers =
    useMemo(
      () =>
        createRemovedLineNumbers(
          group,
        ),
      [group],
    );

  const hasTextVariants =
    useMemo(() => {
      const uniqueTexts =
        new Set(
          group.occurrences.map(
            (occurrence) =>
              occurrence.originalText,
          ),
        );

      return uniqueTexts.size > 1;
    }, [group]);

  const detailsId =
    `duplicate-group-details-${groupIndex}`;

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                Duplicate group{" "}
                {(
                  groupIndex + 1
                ).toLocaleString()}
              </span>

              {hasTextVariants && (
                <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800">
                  Text variants found
                </span>
              )}
            </div>

            <h3 className="mt-4 text-sm font-semibold text-gray-600">
              Preserved line text
            </h3>

            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 font-mono text-sm leading-6 text-gray-950">
              {group.displayText.length >
              0
                ? group.displayText
                : "[Empty line]"}
            </pre>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:w-80">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-center">
              <p className="text-xl font-bold text-blue-900">
                {group.occurrenceCount.toLocaleString()}
              </p>

              <p className="mt-1 text-xs font-semibold text-blue-800">
                Found
              </p>
            </div>

            <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-center">
              <p className="text-xl font-bold text-green-900">
                1
              </p>

              <p className="mt-1 text-xs font-semibold text-green-800">
                Kept
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-red-200 bg-red-50 p-3 text-center sm:col-span-1">
              <p className="text-xl font-bold text-red-900">
                {group.removedCount.toLocaleString()}
              </p>

              <p className="mt-1 text-xs font-semibold text-red-800">
                Removed
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <section className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Original line numbers
            </p>

            <p className="mt-2 break-words text-sm font-semibold leading-6 text-gray-950">
              {formatLineNumbers(
                group.lineNumbers,
              )}
            </p>
          </section>

          <section className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
              Kept occurrence
            </p>

            <p className="mt-2 text-sm font-semibold text-green-950">
              Line{" "}
              {group.keptLineNumber.toLocaleString()}
            </p>

            <p className="mt-1 text-xs leading-5 text-green-800">
              {keepMode === "first"
                ? "The first matching occurrence was preserved."
                : "The last matching occurrence was preserved."}
            </p>
          </section>

          <section className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
              Removed occurrences
            </p>

            <p className="mt-2 break-words text-sm font-semibold leading-6 text-red-950">
              {removedLineNumbers.length >
              0
                ? `Line${removedLineNumbers.length === 1 ? "" : "s"} ${formatLineNumbers(
                    removedLineNumbers,
                  )}`
                : "None"}
            </p>
          </section>
        </div>

        <button
          type="button"
          aria-expanded={
            isExpanded
          }
          aria-controls={
            detailsId
          }
          onClick={() =>
            setIsExpanded(
              (currentValue) =>
                !currentValue,
            )
          }
          className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          <span aria-hidden="true">
            {isExpanded
              ? "▲"
              : "▼"}
          </span>

          {isExpanded
            ? "Hide occurrence details"
            : "Show occurrence details"}
        </button>
      </div>

      {isExpanded && (
        <div
          id={detailsId}
          className="border-t border-gray-200 bg-gray-50 p-5 sm:p-6"
        >
          <h4 className="text-sm font-semibold text-gray-950">
            Every matched occurrence
          </h4>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Text shown here is the
            original line content before
            trim, whitespace, or
            case-insensitive comparison
            was applied.
          </p>

          <div className="mt-4 space-y-3">
            {group.occurrences.map(
              (
                occurrence,
                occurrenceIndex,
              ) => {
                const isKept =
                  occurrence.lineNumber ===
                  group.keptLineNumber;

                return (
                  <div
                    key={`${occurrence.lineNumber}-${occurrenceIndex}`}
                    className={`rounded-xl border p-4 ${
                      isKept
                        ? "border-green-200 bg-green-50"
                        : "border-red-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Original line{" "}
                          {occurrence.lineNumber.toLocaleString()}
                        </p>

                        <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-sm leading-6 text-gray-950">
                          {occurrence.originalText.length >
                          0
                            ? occurrence.originalText
                            : "[Empty line]"}
                        </pre>
                      </div>

                      <span
                        className={`inline-flex shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${
                          isKept
                            ? "border-green-200 bg-white text-green-800"
                            : "border-red-200 bg-red-50 text-red-800"
                        }`}
                      >
                        {isKept
                          ? "Kept"
                          : "Removed"}
                      </span>
                    </div>
                  </div>
                );
              },
            )}
          </div>

          {hasTextVariants && (
            <div className="mt-5 rounded-xl border border-violet-200 bg-violet-50 px-4 py-4">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 text-lg"
                >
                  🔠
                </span>

                <div>
                  <p className="text-sm font-semibold text-violet-950">
                    Different original
                    text forms matched
                  </p>

                  <p className="mt-1 text-sm leading-6 text-violet-900">
                    These lines may differ
                    by letter case,
                    surrounding spaces, or
                    repeated internal
                    whitespace, but they
                    produced the same
                    comparison key with
                    the selected options.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function DuplicateLineGroups({
  result,
  isProcessing = false,
  initialVisibleCount = 5,
}: DuplicateLineGroupsProps) {
  const [
    visibleCount,
    setVisibleCount,
  ] = useState(
    initialVisibleCount,
  );

  const duplicateGroups =
    result?.duplicateGroups ??
    [];

  const visibleGroups =
    duplicateGroups.slice(
      0,
      visibleCount,
    );

  const hiddenGroupCount =
    Math.max(
      0,
      duplicateGroups.length -
        visibleCount,
    );

  const hasMoreGroups =
    hiddenGroupCount > 0;

  const hasCollapsedGroups =
    visibleCount >
    initialVisibleCount;

  const handleShowMore = () => {
    setVisibleCount(
      (currentCount) =>
        Math.min(
          duplicateGroups.length,
          currentCount + 5,
        ),
    );
  };

  const handleShowLess = () => {
    setVisibleCount(
      initialVisibleCount,
    );
  };

  if (isProcessing) {
    return (
      <section
        aria-labelledby="duplicate-line-groups-heading"
        className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6"
      >
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center py-10 text-center"
        >
          <span
            aria-hidden="true"
            className="flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            🗂️
          </span>

          <h2
            id="duplicate-line-groups-heading"
            className="mt-4 text-lg font-semibold text-blue-950"
          >
            Building duplicate groups
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-800">
            Matching line occurrences and
            their original line numbers
            are being organised.
          </p>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section
        aria-labelledby="duplicate-line-groups-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Duplicate details
          </p>

          <h2
            id="duplicate-line-groups-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Matched line groups
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Process the current text to
            inspect duplicate values,
            original line numbers, and
            preserved occurrences.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            🔎
          </span>

          <p className="mt-4 text-sm font-semibold text-gray-800">
            No duplicate analysis yet
          </p>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-gray-600">
            Duplicate groups will appear
            here after the text has been
            processed.
          </p>
        </div>
      </section>
    );
  }

  if (
    duplicateGroups.length === 0
  ) {
    return (
      <section
        aria-labelledby="duplicate-line-groups-heading"
        className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            ✅
          </span>

          <h2
            id="duplicate-line-groups-heading"
            className="mt-4 text-lg font-semibold text-green-950"
          >
            No duplicate groups found
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-green-800">
            Every compared line produced a
            unique comparison key with the
            current case and whitespace
            settings.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="duplicate-line-groups-heading"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Duplicate details
          </p>

          <h2
            id="duplicate-line-groups-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Matched line groups
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Inspect every repeated value,
            where it appeared, and which
            occurrence was preserved.
          </p>
        </div>

        <span className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800">
          {duplicateGroups.length.toLocaleString()}{" "}
          group
          {duplicateGroups.length === 1
            ? ""
            : "s"}
        </span>
      </div>

      <div className="mt-6 space-y-5">
        {visibleGroups.map(
          (
            group,
            groupIndex,
          ) => (
            <DuplicateGroupCard
              key={`${group.comparisonKey}-${group.keptLineNumber}-${groupIndex}`}
              group={group}
              groupIndex={groupIndex}
              keepMode={
                result.options
                  .keepOccurrence
              }
            />
          ),
        )}
      </div>

      {(hasMoreGroups ||
        hasCollapsedGroups) && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
          {hasMoreGroups && (
            <button
              type="button"
              onClick={
                handleShowMore
              }
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">
                ＋
              </span>

              Show more groups
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
                {hiddenGroupCount.toLocaleString()}
              </span>
            </button>
          )}

          {hasCollapsedGroups && (
            <button
              type="button"
              onClick={
                handleShowLess
              }
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">
                ↑
              </span>

              Show first{" "}
              {initialVisibleCount.toLocaleString()}
            </button>
          )}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ℹ️
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Line numbers refer to the
              original input
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Sorting the final result does
              not change the original line
              numbers shown in these
              duplicate groups.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}