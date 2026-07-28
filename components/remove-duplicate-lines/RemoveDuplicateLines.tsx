"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

import DuplicateLineGroups from "@/components/remove-duplicate-lines/DuplicateLineGroups";
import DuplicateLinesExtractedText from "@/components/remove-duplicate-lines/DuplicateLinesExtractedText";
import DuplicateLinesExtractionStatus from "@/components/remove-duplicate-lines/DuplicateLinesExtractionStatus";
import DuplicateLinesFileUpload from "@/components/remove-duplicate-lines/DuplicateLinesFileUpload";
import DuplicateLinesInput from "@/components/remove-duplicate-lines/DuplicateLinesInput";
import DuplicateLinesOptions from "@/components/remove-duplicate-lines/DuplicateLinesOptions";
import DuplicateLinesResult from "@/components/remove-duplicate-lines/DuplicateLinesResult";
import DuplicateLinesSourceTabs from "@/components/remove-duplicate-lines/DuplicateLinesSourceTabs";
import DuplicateLinesSummary from "@/components/remove-duplicate-lines/DuplicateLinesSummary";
import DuplicateLinesUploadedFileCard from "@/components/remove-duplicate-lines/DuplicateLinesUploadedFileCard";

import {
  extractFileText,
} from "@/lib/file-extractors/extract-file-text";

import type {
  FileExtractionError,
  FileExtractionResult,
  FileExtractionStatus,
} from "@/lib/file-extractors/file-extractor-types";

import {
  DEFAULT_DUPLICATE_LINES_OPTIONS,
  DUPLICATE_LINES_STATUS_MESSAGES,
} from "@/lib/text/remove-duplicate-lines-constants";

import {
  getRemoveDuplicateLinesEngineError,
  removeDuplicateLines,
} from "@/lib/text/remove-duplicate-lines";

import type {
  DuplicateLinesError,
  DuplicateLinesOptions as DuplicateLinesOptionsType,
  DuplicateLinesResult as DuplicateLinesResultType,
  DuplicateLinesSource,
  DuplicateLinesStatus,
} from "@/lib/text/remove-duplicate-lines-types";

type ExtractionCallbacks = {
  onStatusChange?: (
    status: FileExtractionStatus,
  ) => void;

  onProgress?: (
    progress?: number,
  ) => void;
};

type ExtractFileTextRunner = (
  file: File,
  callbacks?: ExtractionCallbacks,
) => Promise<FileExtractionResult>;

const runExtractFileText =
  extractFileText as unknown as ExtractFileTextRunner;

function isExtractionRunning(
  status: FileExtractionStatus,
): boolean {
  return (
    status === "validating" ||
    status === "reading" ||
    status === "extracting" ||
    status === "ocr"
  );
}

function createExtractionError(
  error: unknown,
): FileExtractionError {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error
  ) {
    const possibleError =
      error as Partial<FileExtractionError>;

    return {
      code:
        possibleError.code ??
        ("EXTRACTION_FAILED" as FileExtractionError["code"]),

      message:
        typeof possibleError.message ===
        "string"
          ? possibleError.message
          : "The selected file could not be processed.",

      details:
        typeof possibleError.details ===
        "string"
          ? possibleError.details
          : undefined,
    };
  }

  if (error instanceof Error) {
    return {
      code:
        "EXTRACTION_FAILED" as FileExtractionError["code"],

      message:
        "The selected file could not be processed.",

      details: error.message,
    };
  }

  return {
    code:
      "EXTRACTION_FAILED" as FileExtractionError["code"],

    message:
      "The selected file could not be processed.",

    details:
      "An unexpected browser-based extraction error occurred.",
  };
}

function createProcessingError(
  error: unknown,
): DuplicateLinesError {
  const engineError =
    getRemoveDuplicateLinesEngineError(
      error,
    );

  return {
    code: engineError.code,
    message: engineError.message,
    details: engineError.details,
  };
}

function waitForBrowserPaint(): Promise<void> {
  return new Promise(
    (resolve) => {
      window.requestAnimationFrame(
        () => {
          window.setTimeout(
            resolve,
            0,
          );
        },
      );
    },
  );
}

export default function RemoveDuplicateLines() {
  const [
    source,
    setSource,
  ] =
    useState<DuplicateLinesSource>(
      "text",
    );

  const [
    inputText,
    setInputText,
  ] = useState("");

  const [
    options,
    setOptions,
  ] =
    useState<DuplicateLinesOptionsType>(
      {
        ...DEFAULT_DUPLICATE_LINES_OPTIONS,
      },
    );

  const [
    status,
    setStatus,
  ] =
    useState<DuplicateLinesStatus>(
      "idle",
    );

  const [
    result,
    setResult,
  ] =
    useState<DuplicateLinesResultType | null>(
      null,
    );

  const [
    resultText,
    setResultText,
  ] = useState("");

  const [
    processingError,
    setProcessingError,
  ] =
    useState<DuplicateLinesError | null>(
      null,
    );

  const [
    selectedFile,
    setSelectedFile,
  ] =
    useState<File | null>(
      null,
    );

  const [
    extractionStatus,
    setExtractionStatus,
  ] =
    useState<FileExtractionStatus>(
      "idle",
    );

  const [
    extractionProgress,
    setExtractionProgress,
  ] = useState(0);

  const [
    extractionResult,
    setExtractionResult,
  ] =
    useState<FileExtractionResult | null>(
      null,
    );

  const [
    extractionError,
    setExtractionError,
  ] =
    useState<FileExtractionError | null>(
      null,
    );

  const isExtracting =
    isExtractionRunning(
      extractionStatus,
    );

  const isProcessing =
    status === "processing";

  const isBusy =
    isExtracting ||
    isProcessing;

  const hasInputText =
    inputText.trim().length > 0;

  const hasProcessedResult =
    result !== null;

  const currentStatusMessage =
    DUPLICATE_LINES_STATUS_MESSAGES[
      status
    ];

  const sourceLabel =
    source === "image"
      ? "uploaded image"
      : "uploaded document";

  const extractionWarnings =
    extractionResult?.warnings ??
    [];

  const canProcess =
    hasInputText &&
    !isBusy;

  const processButtonLabel =
    hasProcessedResult
      ? "Update duplicate result"
      : "Remove duplicate lines";

  const processButtonIcon =
    hasProcessedResult
      ? "🔄"
      : "🧹";

  const processingStatusClasses =
    useMemo(() => {
      switch (status) {
        case "processing":
          return "border-blue-200 bg-blue-50 text-blue-900";

        case "success":
          return "border-green-200 bg-green-50 text-green-900";

        case "error":
          return "border-red-200 bg-red-50 text-red-900";

        case "idle":
        default:
          return "border-gray-200 bg-gray-50 text-gray-700";
      }
    }, [status]);

  const resetProcessingResult =
    useCallback(() => {
      setStatus("idle");
      setResult(null);
      setResultText("");
      setProcessingError(null);
    }, []);

  const resetFileState =
    useCallback(() => {
      setSelectedFile(null);
      setExtractionStatus("idle");
      setExtractionProgress(0);
      setExtractionResult(null);
      setExtractionError(null);
    }, []);

  const handleSourceChange = (
    nextSource: DuplicateLinesSource,
  ) => {
    if (
      isBusy ||
      nextSource === source
    ) {
      return;
    }

    setSource(nextSource);
    setInputText("");
    resetFileState();
    resetProcessingResult();
  };

  const handleInputTextChange = (
    value: string,
  ) => {
    setInputText(value);

    if (
      result !== null ||
      processingError !== null
    ) {
      resetProcessingResult();
    }
  };

  const handleOptionsChange = (
    nextOptions: DuplicateLinesOptionsType,
  ) => {
    setOptions(nextOptions);

    if (result !== null) {
      try {
        const nextResult =
          removeDuplicateLines(
            inputText,
            nextOptions,
          );

        setResult(nextResult);
        setResultText(
          nextResult.resultText,
        );
        setProcessingError(null);
        setStatus("success");
      } catch (error) {
        setResult(null);
        setResultText("");
        setProcessingError(
          createProcessingError(
            error,
          ),
        );
        setStatus("error");
      }
    }
  };

  const handleProcessText =
    async () => {
      if (
        !canProcess
      ) {
        if (!hasInputText) {
          setProcessingError({
            code: "EMPTY_TEXT",
            message:
              "Enter, paste, or extract some text first.",
            details:
              "Duplicate detection requires at least one non-empty text value.",
          });

          setStatus("error");
        }

        return;
      }

      setStatus("processing");
      setProcessingError(null);

      try {
        await waitForBrowserPaint();

        const processedResult =
          removeDuplicateLines(
            inputText,
            options,
          );

        setResult(
          processedResult,
        );

        setResultText(
          processedResult.resultText,
        );

        setStatus("success");
      } catch (error) {
        setResult(null);
        setResultText("");

        setProcessingError(
          createProcessingError(
            error,
          ),
        );

        setStatus("error");
      }
    };

  const extractSelectedFile =
    async (
      file: File,
    ) => {
      setSelectedFile(file);
      setInputText("");
      resetProcessingResult();

      setExtractionStatus(
        "validating",
      );
      setExtractionProgress(0);
      setExtractionResult(null);
      setExtractionError(null);

      try {
        const extractedResult =
          await runExtractFileText(
            file,
            {
              onStatusChange:
                (
                  nextStatus,
                ) => {
                  setExtractionStatus(
                    nextStatus,
                  );
                },

              onProgress:
                (
                  progress,
                ) => {
                  setExtractionProgress(
                    progress ?? 0,
                  );
                },
            },
          );

        setExtractionResult(
          extractedResult,
        );

        setInputText(
          extractedResult.text,
        );

        setExtractionProgress(100);
        setExtractionStatus(
          "success",
        );
      } catch (error) {
        const resolvedError =
          createExtractionError(
            error,
          );

        setInputText("");
        setExtractionResult(null);
        setExtractionError(
          resolvedError,
        );
        setExtractionProgress(0);
        setExtractionStatus(
          "error",
        );
      }
    };

  const handleFileSelect = (
    file: File,
  ) => {
    void extractSelectedFile(
      file,
    );
  };

  const handleRemoveFile = () => {
    if (isExtracting) {
      return;
    }

    setInputText("");
    resetFileState();
    resetProcessingResult();
  };

  const handleClearResult = () => {
    setResult(null);
    setResultText("");
    setProcessingError(null);
    setStatus("idle");
  };

  const handleResetTool = () => {
    if (isBusy) {
      return;
    }

    setSource("text");
    setInputText("");

    setOptions({
      ...DEFAULT_DUPLICATE_LINES_OPTIONS,
    });

    resetFileState();
    resetProcessingResult();
  };

  return (
    <div className="space-y-6">
      <DuplicateLinesSourceTabs
        source={source}
        onSourceChange={
          handleSourceChange
        }
        disabled={isBusy}
      />

      {source === "text" && (
        <DuplicateLinesInput
          text={inputText}
          onTextChange={
            handleInputTextChange
          }
          disabled={isBusy}
        />
      )}

      {(source === "document" ||
        source === "image") && (
        <>
          {!selectedFile && (
            <DuplicateLinesFileUpload
              source={source}
              onFileSelect={
                handleFileSelect
              }
              error={
                extractionError
              }
              disabled={isBusy}
            />
          )}

          {selectedFile && (
            <>
              <DuplicateLinesUploadedFileCard
                file={selectedFile}
                status={
                  extractionStatus
                }
                progress={
                  extractionProgress
                }
                result={
                  extractionResult
                }
                error={
                  extractionError
                }
                onRemove={
                  handleRemoveFile
                }
                disabled={
                  isProcessing
                }
              />

              <DuplicateLinesExtractionStatus
                status={
                  extractionStatus
                }
                progress={
                  extractionProgress
                }
                result={
                  extractionResult
                }
                error={
                  extractionError
                }
              />

              <DuplicateLinesExtractedText
                text={inputText}
                onTextChange={
                  handleInputTextChange
                }
                warnings={
                  extractionWarnings
                }
                disabled={
                  extractionStatus ===
                  "error"
                }
                isProcessing={
                  isExtracting
                }
                sourceLabel={
                  sourceLabel
                }
              />
            </>
          )}
        </>
      )}

      <DuplicateLinesOptions
        options={options}
        onOptionsChange={
          handleOptionsChange
        }
        disabled={isBusy}
      />

      <section
        aria-labelledby="duplicate-lines-process-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Duplicate processing
            </p>

            <h2
              id="duplicate-lines-process-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Generate the unique-line result
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Apply the selected case,
              whitespace, empty-line,
              occurrence, and sorting
              options to the current text.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={
                handleProcessText
              }
              disabled={
                !canProcess
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              <span aria-hidden="true">
                {isProcessing
                  ? "⚙️"
                  : processButtonIcon}
              </span>

              {isProcessing
                ? "Processing…"
                : processButtonLabel}
            </button>

            <button
              type="button"
              onClick={
                handleResetTool
              }
              disabled={isBusy}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ↺
              </span>

              Reset tool
            </button>
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          className={`mt-5 rounded-xl border px-4 py-3 ${processingStatusClasses}`}
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              {status === "processing"
                ? "⚙️"
                : status === "success"
                  ? "✅"
                  : status === "error"
                    ? "⚠️"
                    : "ℹ️"}
            </span>

            <div>
              <p className="text-sm font-semibold">
                {currentStatusMessage}
              </p>

              {status === "idle" && (
                <p className="mt-1 text-sm leading-6">
                  Current input contains{" "}
                  {inputText.length.toLocaleString()}{" "}
                  character
                  {inputText.length === 1
                    ? ""
                    : "s"}
                  .
                </p>
              )}

              {status === "success" &&
                result && (
                  <p className="mt-1 text-sm leading-6">
                    {
                      result.statistics
                        .duplicateLinesRemoved
                    }{" "}
                    duplicate occurrence
                    {result.statistics
                      .duplicateLinesRemoved ===
                    1
                      ? ""
                      : "s"}{" "}
                    removed and{" "}
                    {
                      result.statistics
                        .uniqueLineCount
                    }{" "}
                    unique line
                    {result.statistics
                      .uniqueLineCount ===
                    1
                      ? ""
                      : "s"}{" "}
                    preserved.
                  </p>
                )}
            </div>
          </div>
        </div>

        {processingError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-4"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg"
              >
                ❌
              </span>

              <div>
                <p className="text-sm font-semibold text-red-950">
                  {
                    processingError.message
                  }
                </p>

                {processingError.details && (
                  <p className="mt-1 text-sm leading-6 text-red-800">
                    {
                      processingError.details
                    }
                  </p>
                )}

                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-red-700">
                  Error code:{" "}
                  {
                    processingError.code
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {!hasInputText && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg"
              >
                💡
              </span>

              <p className="text-sm leading-6 text-amber-900">
                Enter text directly or
                extract readable content
                from a supported file
                before running duplicate
                processing.
              </p>
            </div>
          </div>
        )}
      </section>

      <DuplicateLinesSummary
        result={result}
        isProcessing={
          isProcessing
        }
      />

      <DuplicateLinesResult
        text={resultText}
        onTextChange={
          setResultText
        }
        onClear={
          handleClearResult
        }
        disabled={false}
        isProcessing={
          isProcessing
        }
        hasProcessedResult={
          hasProcessedResult
        }
      />

      <DuplicateLineGroups
        result={result}
        isProcessing={
          isProcessing
        }
        initialVisibleCount={5}
      />
    </div>
  );
}