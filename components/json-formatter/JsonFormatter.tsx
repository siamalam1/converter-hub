"use client";

import {
  useMemo,
  useState,
} from "react";

import JsonFileUpload from "@/components/json-formatter/JsonFileUpload";
import JsonFormattingOptionsPanel from "@/components/json-formatter/JsonFormattingOptions";
import JsonInput from "@/components/json-formatter/JsonInput";
import JsonRepairPanel from "@/components/json-formatter/JsonRepairPanel";
import JsonResult from "@/components/json-formatter/JsonResult";
import JsonStatistics from "@/components/json-formatter/JsonStatistics";
import JsonTreeView from "@/components/json-formatter/JsonTreeView";
import JsonUploadedFileCard from "@/components/json-formatter/JsonUploadedFileCard";
import JsonValidationStatusComponent from "@/components/json-formatter/JsonValidationStatus";

import {
  DEFAULT_JSON_FORMATTING_OPTIONS,
  JSON_SOURCE_OPTIONS,
} from "@/lib/json/json-formatter-constants";

import {
  formatJsonInput,
  getJsonFormatterEngineError,
} from "@/lib/json/json-formatter";

import {
  parseJsonInput,
} from "@/lib/json/json-parser";

import {
  createJsonStatistics,
} from "@/lib/json/json-statistics";

import type {
  JsonFileMetadata,
  JsonFileReadError,
  JsonFormatterState,
  JsonFormattingOptions,
  JsonParserResult,
  JsonProcessingResult,
  JsonSourceType,
  JsonToolStatus,
} from "@/lib/json/json-formatter-types";

const INITIAL_FILE_READ_PROGRESS = 0;

function createInitialFormatterState(): JsonFormatterState {
  return {
    source: "text",

    inputText: "",
    resultText: "",

    options: {
      ...DEFAULT_JSON_FORMATTING_OPTIONS,
    },

    validationStatus: "idle",
    toolStatus: "idle",

    parserResult: null,
    processingResult: null,

    selectedFile: null,
    fileMetadata: null,
    fileReadStatus: "idle",
    fileReadProgress:
      INITIAL_FILE_READ_PROGRESS,
    fileReadError: null,
  };
}

function ProcessingStatus({
  status,
  errorMessage,
}: {
  status: JsonToolStatus;
  errorMessage: string;
}) {
  if (
    status === "idle" &&
    errorMessage.length === 0
  ) {
    return null;
  }

  if (status === "processing") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-block h-6 w-6 shrink-0 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"
          />

          <div>
            <p className="font-semibold text-blue-950">
              Processing JSON
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              The tool is validating,
              formatting and analysing the
              current JSON content.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    status === "error" ||
    errorMessage.length > 0
  ) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="text-2xl"
          >
            ⚠️
          </span>

          <div>
            <p className="font-semibold text-red-950">
              JSON could not be processed
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              {errorMessage ||
                "An unexpected JSON processing error occurred."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="text-2xl"
          >
            ✅
          </span>

          <div>
            <p className="font-semibold text-emerald-950">
              JSON processing completed
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              The result, statistics and
              JSON tree have been generated
              successfully.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function JsonFormatter() {
  const [
    formatterState,
    setFormatterState,
  ] = useState<JsonFormatterState>(
    createInitialFormatterState,
  );

  const [
    processingError,
    setProcessingError,
  ] = useState("");

  const {
    source,
    inputText,
    resultText,
    options,
    validationStatus,
    toolStatus,
    parserResult,
    processingResult,
    selectedFile,
    fileMetadata,
    fileReadStatus,
    fileReadProgress,
    fileReadError,
  } = formatterState;

  const isProcessing =
    toolStatus === "processing";

  const hasInput =
    inputText.trim().length > 0;

  const canProcess =
    hasInput &&
    !isProcessing;

  const hasInvalidJson =
    parserResult !== null &&
    !parserResult.success;

  const sourceDescription =
    useMemo(
      () =>
        JSON_SOURCE_OPTIONS.find(
          (sourceOption) =>
            sourceOption.value ===
            source,
        )?.description ?? "",
      [source],
    );

  const handleSourceChange = (
    nextSource: JsonSourceType,
  ) => {
    if (
      isProcessing ||
      nextSource === source
    ) {
      return;
    }

    setFormatterState(
      (currentState) => ({
        ...currentState,
        source: nextSource,
      }),
    );

    setProcessingError("");
  };

  const handleInputTextChange = (
    value: string,
  ) => {
    setFormatterState(
      (currentState) => ({
        ...currentState,

        inputText: value,
        resultText: "",

        validationStatus:
          "idle",

        toolStatus:
          "idle",

        parserResult:
          null,

        processingResult:
          null,
      }),
    );

    setProcessingError("");
  };

  const handleOptionsChange = (
    nextOptions: JsonFormattingOptions,
  ) => {
    setFormatterState(
      (currentState) => ({
        ...currentState,

        options:
          nextOptions,

        resultText: "",

        toolStatus:
          "idle",

        processingResult:
          null,
      }),
    );

    setProcessingError("");
  };

  const handleFileLoaded = ({
    file,
    text,
    metadata,
  }: {
    file: File;
    text: string;
    metadata: JsonFileMetadata;
  }) => {
    setFormatterState(
      (currentState) => ({
        ...currentState,

        source: "file",

        inputText: text,
        resultText: "",

        validationStatus:
          "idle",

        toolStatus:
          "idle",

        parserResult:
          null,

        processingResult:
          null,

        selectedFile:
          file,

        fileMetadata:
          metadata,

        fileReadStatus:
          "success",

        fileReadProgress:
          100,

        fileReadError:
          null,
      }),
    );

    setProcessingError("");
  };

  const handleFileError = (
    error: JsonFileReadError,
  ) => {
    setFormatterState(
      (currentState) => ({
        ...currentState,

        fileReadStatus:
          "error",

        fileReadProgress:
          0,

        fileReadError:
          error,
      }),
    );
  };

  const handleRemoveFile = () => {
    if (isProcessing) {
      return;
    }

    setFormatterState(
      (currentState) => ({
        ...currentState,

        inputText: "",
        resultText: "",

        validationStatus:
          "idle",

        toolStatus:
          "idle",

        parserResult:
          null,

        processingResult:
          null,

        selectedFile:
          null,

        fileMetadata:
          null,

        fileReadStatus:
          "idle",

        fileReadProgress:
          0,

        fileReadError:
          null,
      }),
    );

    setProcessingError("");
  };

  const handleApplyRepair = (
    repairedText: string,
  ) => {
    setFormatterState(
      (currentState) => ({
        ...currentState,

        inputText:
          repairedText,

        resultText:
          "",

        validationStatus:
          "idle",

        toolStatus:
          "idle",

        parserResult:
          null,

        processingResult:
          null,
      }),
    );

    setProcessingError("");
  };

  const handleResultTextChange = (
    value: string,
  ) => {
    setFormatterState(
      (currentState) => ({
        ...currentState,
        resultText: value,
      }),
    );
  };

  const handleClearResult = () => {
    setFormatterState(
      (currentState) => ({
        ...currentState,
        resultText: "",
      }),
    );
  };

  const handleResetTool = () => {
    if (isProcessing) {
      return;
    }

    setFormatterState(
      createInitialFormatterState(),
    );

    setProcessingError("");
  };

  const handleProcessJson =
    async () => {
      if (!canProcess) {
        const emptyParserResult =
          parseJsonInput(
            inputText,
          );

        setFormatterState(
          (currentState) => ({
            ...currentState,

            validationStatus:
              "invalid",

            toolStatus:
              "error",

            parserResult:
              emptyParserResult,

            processingResult:
              null,

            resultText:
              "",
          }),
        );

        setProcessingError(
          emptyParserResult.success
            ? "Enter JSON content before processing."
            : emptyParserResult.error.message,
        );

        return;
      }

      setProcessingError("");

      setFormatterState(
        (currentState) => ({
          ...currentState,

          validationStatus:
            "validating",

          toolStatus:
            "processing",

          parserResult:
            null,

          processingResult:
            null,

          resultText:
            "",
        }),
      );

      await new Promise<void>(
        (resolve) => {
          window.setTimeout(
            resolve,
            0,
          );
        },
      );

      const nextParserResult =
        parseJsonInput(
          inputText,
        );

      if (
        !nextParserResult.success
      ) {
        setFormatterState(
          (currentState) => ({
            ...currentState,

            validationStatus:
              "invalid",

            toolStatus:
              "error",

            parserResult:
              nextParserResult,

            processingResult:
              null,

            resultText:
              "",
          }),
        );

        setProcessingError(
          nextParserResult.error.message,
        );

        return;
      }

      try {
        const formattingResult =
          formatJsonInput(
            inputText,
            options,
          );

        const statistics =
          createJsonStatistics({
            originalInput:
              formattingResult.originalInput,

            formattedText:
              formattingResult.formattedText,

            minifiedText:
              formattingResult.minifiedText,

            parsedValue:
              formattingResult.parsedValue,
          });

        const nextProcessingResult:
          JsonProcessingResult = {
            ...formattingResult,
            statistics,
          };

        setFormatterState(
          (currentState) => ({
            ...currentState,

            validationStatus:
              "valid",

            toolStatus:
              "success",

            parserResult:
              nextParserResult,

            processingResult:
              nextProcessingResult,

            resultText:
              nextProcessingResult.outputText,
          }),
        );
      } catch (error) {
        const formatterError =
          getJsonFormatterEngineError(
            error,
          );

        const failedParserResult:
          JsonParserResult =
          formatterError.parserFailure ??
          nextParserResult;

        setFormatterState(
          (currentState) => ({
            ...currentState,

            validationStatus:
              failedParserResult.success
                ? "valid"
                : "invalid",

            toolStatus:
              "error",

            parserResult:
              failedParserResult,

            processingResult:
              null,

            resultText:
              "",
          }),
        );

        setProcessingError(
          formatterError.details ||
            formatterError.message,
        );
      }
    };

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="json-source-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              JSON source
            </p>

            <h2
              id="json-source-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Choose how to add JSON
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              {sourceDescription}
            </p>
          </div>

          <button
            type="button"
            onClick={
              handleResetTool
            }
            disabled={
              isProcessing
            }
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ↺
            </span>

            Reset tool
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {JSON_SOURCE_OPTIONS.map(
            (sourceOption) => {
              const isSelected =
                source ===
                sourceOption.value;

              return (
                <button
                  key={
                    sourceOption.value
                  }
                  type="button"
                  onClick={() =>
                    handleSourceChange(
                      sourceOption.value,
                    )
                  }
                  disabled={
                    isProcessing
                  }
                  aria-pressed={
                    isSelected
                  }
                  className={`flex min-h-24 items-start gap-4 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                      : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="text-2xl"
                  >
                    {
                      sourceOption.icon
                    }
                  </span>

                  <span>
                    <span className="block text-sm font-semibold text-gray-950">
                      {
                        sourceOption.label
                      }
                    </span>

                    <span className="mt-1 block text-sm leading-6 text-gray-600">
                      {
                        sourceOption.description
                      }
                    </span>
                  </span>
                </button>
              );
            },
          )}
        </div>
      </section>

      {source === "file" && (
        <div className="space-y-6">
          <JsonFileUpload
            onFileLoaded={
              handleFileLoaded
            }
            onFileError={
              handleFileError
            }
            disabled={
              isProcessing
            }
          />

          {selectedFile &&
            fileMetadata && (
              <JsonUploadedFileCard
                file={
                  selectedFile
                }
                metadata={
                  fileMetadata
                }
                status={
                  fileReadStatus
                }
                progress={
                  fileReadProgress
                }
                error={
                  fileReadError
                }
                onRemove={
                  handleRemoveFile
                }
                disabled={
                  isProcessing
                }
              />
            )}
        </div>
      )}

      <JsonInput
        text={inputText}
        onTextChange={
          handleInputTextChange
        }
        disabled={
          isProcessing
        }
        placeholder={
          source === "file"
            ? "Uploaded JSON content will appear here. You can edit it before processing."
            : 'Enter or paste JSON, for example {"name":"AM Converter Tools"}'
        }
      />

      <JsonFormattingOptionsPanel
        options={options}
        onOptionsChange={
          handleOptionsChange
        }
        disabled={
          isProcessing
        }
      />

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Process JSON
            </p>

            <h2 className="mt-1 text-lg font-semibold text-gray-950">
              Validate and generate output
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Validate the current input,
              apply formatting options and
              generate statistics and an
              interactive tree.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              void handleProcessJson();
            }}
            disabled={
              !canProcess
            }
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              {isProcessing
                ? "⏳"
                : "✨"}
            </span>

            {isProcessing
              ? "Processing JSON"
              : "Process JSON"}
          </button>
        </div>

        {!hasInput && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-sm font-semibold text-amber-950">
              JSON input required
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Enter JSON directly or load
              a supported JSON file before
              processing.
            </p>
          </div>
        )}
      </section>

      <ProcessingStatus
        status={toolStatus}
        errorMessage={
          processingError
        }
      />

      <JsonValidationStatusComponent
        status={
          validationStatus
        }
        parserResult={
          parserResult
        }
      />

      {hasInvalidJson && (
        <JsonRepairPanel
          inputText={
            inputText
          }
          onApplyRepair={
            handleApplyRepair
          }
          disabled={
            isProcessing
          }
        />
      )}

      <JsonResult
        resultText={
          resultText
        }
        formattedText={
          processingResult?.formattedText ??
          ""
        }
        minifiedText={
          processingResult?.minifiedText ??
          ""
        }
        mode={
          processingResult?.options.mode ??
          options.mode
        }
        onResultTextChange={
          handleResultTextChange
        }
        onClear={
          handleClearResult
        }
        disabled={
          isProcessing
        }
      />

      <JsonStatistics
        statistics={
          processingResult?.statistics ??
          null
        }
      />

      <JsonTreeView
        value={
          processingResult?.parsedValue ??
          null
        }
        disabled={
          isProcessing
        }
      />
    </div>
  );
}
