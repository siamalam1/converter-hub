import {
  DEFAULT_DUPLICATE_LINES_OPTIONS,
  REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH,
} from "@/lib/text/remove-duplicate-lines-constants";

import type {
  DuplicateLineGroup,
  DuplicateLineOccurrence,
  DuplicateLinesError,
  DuplicateLinesErrorCode,
  DuplicateLinesOptions,
  DuplicateLinesResult,
  DuplicateLinesSortMode,
  DuplicateLinesStatistics,
} from "@/lib/text/remove-duplicate-lines-types";

type ProcessedLine = {
  originalText: string;
  outputText: string;
  comparisonKey: string;
  lineNumber: number;
  originalIndex: number;
};

type LineGroupRecord = {
  comparisonKey: string;
  occurrences: ProcessedLine[];
};

export class RemoveDuplicateLinesEngineError extends Error {
  readonly code: DuplicateLinesErrorCode;
  readonly details?: string;

  constructor(
    error: DuplicateLinesError,
  ) {
    super(error.message);

    this.name =
      "RemoveDuplicateLinesEngineError";

    this.code = error.code;
    this.details = error.details;
  }
}

function createRemoveDuplicateLinesError(
  code: DuplicateLinesErrorCode,
  message: string,
  details?: string,
): RemoveDuplicateLinesEngineError {
  return new RemoveDuplicateLinesEngineError({
    code,
    message,
    details,
  });
}

function normalizeLineEndings(
  value: string,
): string {
  return value.replace(
    /\r\n?|\u2028|\u2029/gu,
    "\n",
  );
}

function countUnicodeCharacters(
  value: string,
): number {
  return Array.from(value).length;
}

function normalizeOptions(
  options?: Partial<DuplicateLinesOptions>,
): DuplicateLinesOptions {
  const requestedSortMode =
    options?.sortMode ??
    DEFAULT_DUPLICATE_LINES_OPTIONS.sortMode;

  const supportedSortModes =
    new Set<DuplicateLinesSortMode>([
      "original",
      "ascending",
      "descending",
      "shortest-first",
      "longest-first",
    ]);

  return {
    caseSensitive:
      options?.caseSensitive ??
      DEFAULT_DUPLICATE_LINES_OPTIONS.caseSensitive,

    trimLines:
      options?.trimLines ??
      DEFAULT_DUPLICATE_LINES_OPTIONS.trimLines,

    ignoreRepeatedWhitespace:
      options?.ignoreRepeatedWhitespace ??
      DEFAULT_DUPLICATE_LINES_OPTIONS.ignoreRepeatedWhitespace,

    removeEmptyLines:
      options?.removeEmptyLines ??
      DEFAULT_DUPLICATE_LINES_OPTIONS.removeEmptyLines,

    keepOccurrence:
      options?.keepOccurrence === "last"
        ? "last"
        : "first",

    sortMode:
      supportedSortModes.has(
        requestedSortMode,
      )
        ? requestedSortMode
        : "original",
  };
}

function normalizeRepeatedWhitespace(
  value: string,
): string {
  return value.replace(
    /[^\S\n]+/gu,
    " ",
  );
}

function createOutputText(
  originalText: string,
  options: DuplicateLinesOptions,
): string {
  let outputText =
    originalText;

  if (
    options.ignoreRepeatedWhitespace
  ) {
    outputText =
      normalizeRepeatedWhitespace(
        outputText,
      );
  }

  if (options.trimLines) {
    outputText =
      outputText.trim();
  }

  return outputText;
}

function createComparisonKey(
  outputText: string,
  options: DuplicateLinesOptions,
): string {
  if (options.caseSensitive) {
    return outputText;
  }

  return outputText.toLocaleLowerCase();
}

function isEmptyProcessedLine(
  outputText: string,
): boolean {
  return outputText.trim().length === 0;
}

function splitInputIntoLines(
  text: string,
): string[] {
  if (text.length === 0) {
    return [];
  }

  return normalizeLineEndings(
    text,
  ).split("\n");
}

function createProcessedLine(
  originalText: string,
  originalIndex: number,
  options: DuplicateLinesOptions,
): ProcessedLine {
  const outputText =
    createOutputText(
      originalText,
      options,
    );

  return {
    originalText,
    outputText,

    comparisonKey:
      createComparisonKey(
        outputText,
        options,
      ),

    lineNumber:
      originalIndex + 1,

    originalIndex,
  };
}

function groupProcessedLines(
  lines: ProcessedLine[],
): Map<string, LineGroupRecord> {
  const groups =
    new Map<
      string,
      LineGroupRecord
    >();

  for (const line of lines) {
    const existingGroup =
      groups.get(
        line.comparisonKey,
      );

    if (existingGroup) {
      existingGroup.occurrences.push(
        line,
      );

      continue;
    }

    groups.set(
      line.comparisonKey,
      {
        comparisonKey:
          line.comparisonKey,

        occurrences: [line],
      },
    );
  }

  return groups;
}

function getKeptOccurrence(
  group: LineGroupRecord,
  options: DuplicateLinesOptions,
): ProcessedLine {
  if (
    options.keepOccurrence ===
    "last"
  ) {
    return group.occurrences[
      group.occurrences.length - 1
    ];
  }

  return group.occurrences[0];
}

function createDuplicateLineGroup(
  group: LineGroupRecord,
  options: DuplicateLinesOptions,
): DuplicateLineGroup {
  const keptOccurrence =
    getKeptOccurrence(
      group,
      options,
    );

  const occurrences:
    DuplicateLineOccurrence[] =
    group.occurrences.map(
      (occurrence) => ({
        lineNumber:
          occurrence.lineNumber,

        originalText:
          occurrence.originalText,
      }),
    );

  return {
    comparisonKey:
      group.comparisonKey,

    displayText:
      keptOccurrence.outputText,

    occurrenceCount:
      group.occurrences.length,

    removedCount:
      Math.max(
        0,
        group.occurrences.length -
          1,
      ),

    lineNumbers:
      group.occurrences.map(
        (occurrence) =>
          occurrence.lineNumber,
      ),

    keptLineNumber:
      keptOccurrence.lineNumber,

    occurrences,
  };
}

function compareAlphabetically(
  firstLine: ProcessedLine,
  secondLine: ProcessedLine,
): number {
  return firstLine.outputText.localeCompare(
    secondLine.outputText,
    undefined,
    {
      numeric: true,
      sensitivity: "base",
    },
  );
}

function sortResultLines(
  lines: ProcessedLine[],
  sortMode: DuplicateLinesSortMode,
): ProcessedLine[] {
  const sortedLines =
    [...lines];

  switch (sortMode) {
    case "ascending":
      return sortedLines.sort(
        (
          firstLine,
          secondLine,
        ) =>
          compareAlphabetically(
            firstLine,
            secondLine,
          ) ||
          firstLine.originalIndex -
            secondLine.originalIndex,
      );

    case "descending":
      return sortedLines.sort(
        (
          firstLine,
          secondLine,
        ) =>
          compareAlphabetically(
            secondLine,
            firstLine,
          ) ||
          firstLine.originalIndex -
            secondLine.originalIndex,
      );

    case "shortest-first":
      return sortedLines.sort(
        (
          firstLine,
          secondLine,
        ) =>
          countUnicodeCharacters(
            firstLine.outputText,
          ) -
            countUnicodeCharacters(
              secondLine.outputText,
            ) ||
          compareAlphabetically(
            firstLine,
            secondLine,
          ) ||
          firstLine.originalIndex -
            secondLine.originalIndex,
      );

    case "longest-first":
      return sortedLines.sort(
        (
          firstLine,
          secondLine,
        ) =>
          countUnicodeCharacters(
            secondLine.outputText,
          ) -
            countUnicodeCharacters(
              firstLine.outputText,
            ) ||
          compareAlphabetically(
            firstLine,
            secondLine,
          ) ||
          firstLine.originalIndex -
            secondLine.originalIndex,
      );

    case "original":
    default:
      return sortedLines.sort(
        (
          firstLine,
          secondLine,
        ) =>
          firstLine.originalIndex -
          secondLine.originalIndex,
      );
  }
}

function calculateReductionPercentage(
  originalLineCount: number,
  resultLineCount: number,
): number {
  if (originalLineCount <= 0) {
    return 0;
  }

  const removedLineCount =
    Math.max(
      0,
      originalLineCount -
        resultLineCount,
    );

  return Number(
    (
      (removedLineCount /
        originalLineCount) *
      100
    ).toFixed(2),
  );
}

function calculateStatistics(
  originalText: string,
  resultText: string,
  originalLineCount: number,
  processedLineCount: number,
  resultLineCount: number,
  duplicateLinesRemoved: number,
  duplicateGroupCount: number,
  emptyLinesRemoved: number,
): DuplicateLinesStatistics {
  const originalCharacterCount =
    countUnicodeCharacters(
      originalText,
    );

  const resultCharacterCount =
    countUnicodeCharacters(
      resultText,
    );

  return {
    originalLineCount,

    processedLineCount,

    uniqueLineCount:
      resultLineCount,

    duplicateLinesRemoved,

    duplicateGroupCount,

    emptyLinesRemoved,

    originalCharacterCount,

    resultCharacterCount,

    characterReduction:
      Math.max(
        0,
        originalCharacterCount -
          resultCharacterCount,
      ),

    lineReductionPercentage:
      calculateReductionPercentage(
        originalLineCount,
        resultLineCount,
      ),
  };
}

export function validateDuplicateLinesText(
  text: string,
): void {
  if (typeof text !== "string") {
    throw createRemoveDuplicateLinesError(
      "PROCESSING_FAILED",
      "The supplied content is invalid.",
      "Remove Duplicate Lines requires a string value.",
    );
  }

  if (text.length === 0) {
    throw createRemoveDuplicateLinesError(
      "EMPTY_TEXT",
      "Enter, paste, or extract some text first.",
      "The text cannot be empty.",
    );
  }

  const characterCount =
    countUnicodeCharacters(
      text,
    );

  if (
    characterCount >
    REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH
  ) {
    throw createRemoveDuplicateLinesError(
      "TEXT_TOO_LONG",
      "The supplied text is too long.",
      `Text must contain no more than ${REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH.toLocaleString()} Unicode characters.`,
    );
  }
}

export function removeDuplicateLines(
  text: string,
  options?: Partial<DuplicateLinesOptions>,
): DuplicateLinesResult {
  validateDuplicateLinesText(
    text,
  );

  const normalizedOptions =
    normalizeOptions(options);

  try {
    const normalizedText =
      normalizeLineEndings(
        text,
      );

    const originalLines =
      splitInputIntoLines(
        normalizedText,
      );

    const processedLines =
      originalLines.map(
        (
          originalLine,
          originalIndex,
        ) =>
          createProcessedLine(
            originalLine,
            originalIndex,
            normalizedOptions,
          ),
      );

    const emptyLines =
      processedLines.filter(
        (line) =>
          isEmptyProcessedLine(
            line.outputText,
          ),
      );

    const comparableLines =
      normalizedOptions.removeEmptyLines
        ? processedLines.filter(
            (line) =>
              !isEmptyProcessedLine(
                line.outputText,
              ),
          )
        : processedLines;

    const groupedLines =
      groupProcessedLines(
        comparableLines,
      );

    const keptLines:
      ProcessedLine[] = [];

    const duplicateGroups:
      DuplicateLineGroup[] = [];

    let duplicateLinesRemoved = 0;

    for (
      const group of
      groupedLines.values()
    ) {
      const keptOccurrence =
        getKeptOccurrence(
          group,
          normalizedOptions,
        );

      keptLines.push(
        keptOccurrence,
      );

      if (
        group.occurrences.length >
        1
      ) {
        const duplicateGroup =
          createDuplicateLineGroup(
            group,
            normalizedOptions,
          );

        duplicateGroups.push(
          duplicateGroup,
        );

        duplicateLinesRemoved +=
          duplicateGroup.removedCount;
      }
    }

    const sortedKeptLines =
      sortResultLines(
        keptLines,
        normalizedOptions.sortMode,
      );

    const resultLines =
      sortedKeptLines.map(
        (line) =>
          line.outputText,
      );

    const resultText =
      resultLines.join("\n");

    duplicateGroups.sort(
      (
        firstGroup,
        secondGroup,
      ) =>
        firstGroup.keptLineNumber -
        secondGroup.keptLineNumber,
    );

    const emptyLinesRemoved =
      normalizedOptions.removeEmptyLines
        ? emptyLines.length
        : 0;

    const statistics =
      calculateStatistics(
        normalizedText,
        resultText,
        originalLines.length,
        comparableLines.length,
        resultLines.length,
        duplicateLinesRemoved,
        duplicateGroups.length,
        emptyLinesRemoved,
      );

    return {
      originalText:
        normalizedText,

      resultText,

      resultLines,

      duplicateGroups,

      statistics,

      options:
        normalizedOptions,

      processedAt:
        new Date().toISOString(),
    };
  } catch (error) {
    if (
      error instanceof
      RemoveDuplicateLinesEngineError
    ) {
      throw error;
    }

    throw createRemoveDuplicateLinesError(
      "PROCESSING_FAILED",
      "The duplicate lines could not be removed.",
      "An unexpected line-processing error occurred.",
    );
  }
}

export function createEmptyDuplicateLinesStatistics(): DuplicateLinesStatistics {
  return {
    originalLineCount: 0,
    processedLineCount: 0,
    uniqueLineCount: 0,
    duplicateLinesRemoved: 0,
    duplicateGroupCount: 0,
    emptyLinesRemoved: 0,
    originalCharacterCount: 0,
    resultCharacterCount: 0,
    characterReduction: 0,
    lineReductionPercentage: 0,
  };
}

export function createEmptyDuplicateLinesResult(
  options?: Partial<DuplicateLinesOptions>,
): DuplicateLinesResult {
  return {
    originalText: "",
    resultText: "",
    resultLines: [],
    duplicateGroups: [],

    statistics:
      createEmptyDuplicateLinesStatistics(),

    options:
      normalizeOptions(options),

    processedAt: "",
  };
}

export function isRemoveDuplicateLinesEngineError(
  error: unknown,
): error is RemoveDuplicateLinesEngineError {
  return (
    error instanceof
    RemoveDuplicateLinesEngineError
  );
}

export function getRemoveDuplicateLinesEngineError(
  error: unknown,
): RemoveDuplicateLinesEngineError {
  if (
    error instanceof
    RemoveDuplicateLinesEngineError
  ) {
    return error;
  }

  return createRemoveDuplicateLinesError(
    "PROCESSING_FAILED",
    "The duplicate lines could not be removed.",
    "An unexpected line-processing error occurred.",
  );
}