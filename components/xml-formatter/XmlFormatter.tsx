"use client";

import {
  useMemo,
  useState,
} from "react";

import XmlFileUpload from "./XmlFileUpload";
import XmlFormattingOptions from "./XmlFormattingOptions";
import XmlInput from "./XmlInput";
import XmlResult from "./XmlResult";
import XmlStatistics from "./XmlStatistics";
import XmlTreeView from "./XmlTreeView";
import XmlUploadedFileCard from "./XmlUploadedFileCard";
import XmlValidationStatus from "./XmlValidationStatus";

import {
  DEFAULT_XML_FORMATTING_OPTIONS,
  XML_SOURCE_OPTIONS,
} from "@/lib/xml/xml-formatter-constants";

import {
  formatXmlInput,
  getXmlFormatterEngineError,
} from "@/lib/xml/xml-formatter";

import {
  parseXmlInput,
} from "@/lib/xml/xml-parser";

import {
  createXmlStatistics,
} from "@/lib/xml/xml-statistics";

import type {
  XmlFileMetadata,
  XmlFileReadError,
  XmlFileReadStatus,
  XmlFormatterState,
  XmlFormattingOptions as XmlFormattingOptionsValue,
  XmlParserResult,
  XmlProcessingResult,
  XmlSourceType,
  XmlToolStatus,
} from "@/lib/xml/xml-formatter-types";

function createInitialFormatterState(): XmlFormatterState {
  return {
    source: "text",

    inputText: "",
    resultText: "",

    options: {
      ...DEFAULT_XML_FORMATTING_OPTIONS,
    },

    validationStatus: "idle",
    toolStatus: "idle",

    parserResult: null,
    processingResult: null,

    selectedFile: null,
    fileMetadata: null,

    fileReadStatus: "idle",
    fileReadProgress: 0,
    fileReadError: null,
  };
}

function resetProcessedData(
  currentState: XmlFormatterState,
): XmlFormatterState {
  return {
    ...currentState,

    resultText: "",

    validationStatus: "idle",
    toolStatus: "idle",

    parserResult: null,
    processingResult: null,
  };
}

function ProcessingStatus({
  status,
  errorMessage,
}: {
  status: XmlToolStatus;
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
            className="mt-1 inline-block h-7 w-7 shrink-0 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"
          />

          <div>
            <p className="font-semibold text-blue-950">
              Processing XML
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              The tool is validating,
              formatting and analysing the
              current XML document.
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
              XML could not be processed
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              {errorMessage ||
                "An unexpected XML processing error occurred."}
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
              XML processing completed
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              The formatted result,
              statistics and interactive XML
              tree were generated
              successfully.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function XmlFormatter() {
  const [
    formatterState,
    setFormatterState,
  ] = useState<XmlFormatterState>(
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

  const sourceDescription =
    useMemo(
      () =>
        XML_SOURCE_OPTIONS.find(
          (option) =>
            option.value === source,
        )?.description ?? "",
      [source],
    );

  const handleSourceChange = (
    nextSource: XmlSourceType,
  ) => {
    if (
      isProcessing ||
      nextSource === source
    ) {
      return;
    }

    setFormatterState(
      (currentState) => ({
        ...resetProcessedData(
          currentState,
        ),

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
        ...resetProcessedData(
          currentState,
        ),

        inputText: value,
      }),
    );

    setProcessingError("");
  };

  const handleOptionsChange = (
    nextOptions: XmlFormattingOptionsValue,
  ) => {
    setFormatterState(
      (currentState) => ({
        ...resetProcessedData(
          currentState,
        ),

        options: nextOptions,
      }),
    );

    setProcessingError("");
  };

  const handleFileStatusChange = ({
    status,
    progress,
  }: {
    status: XmlFileReadStatus;
    progress: number;
  }) => {
    setFormatterState(
      (currentState) => ({
        ...currentState,

        fileReadStatus: status,
        fileReadProgress: progress,

        fileReadError:
          status === "error"
            ? currentState.fileReadError
            : null,
      }),
    );
  };

  const handleFileLoaded = ({
    file,
    text,
    metadata,
  }: {
    file: File;
    text: string;
    metadata: XmlFileMetadata;
  }) => {
    setFormatterState(
      (currentState) => ({
        ...resetProcessedData(
          currentState,
        ),

        source: "file",
        inputText: text,

        selectedFile: file,
        fileMetadata: metadata,

        fileReadStatus: "success",
        fileReadProgress: 100,
        fileReadError: null,
      }),
    );

    setProcessingError("");
  };

  const handleFileError = (
    error: XmlFileReadError,
  ) => {
    setFormatterState(
      (currentState) => ({
        ...currentState,

        fileReadStatus: "error",
        fileReadProgress: 0,
        fileReadError: error,
      }),
    );
  };

  const handleRemoveFile = () => {
    if (isProcessing) {
      return;
    }

    setFormatterState(
      (currentState) => ({
        ...resetProcessedData(
          currentState,
        ),

        inputText: "",

        selectedFile: null,
        fileMetadata: null,

        fileReadStatus: "idle",
        fileReadProgress: 0,
        fileReadError: null,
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

  const handleProcessXml =
    async () => {
      if (!canProcess) {
        const nextParserResult =
          parseXmlInput(inputText);

        setFormatterState(
          (currentState) => ({
            ...currentState,

            validationStatus:
              nextParserResult.success
                ? "valid"
                : "invalid",

            toolStatus: "error",

            parserResult:
              nextParserResult,

            processingResult: null,
            resultText: "",
          }),
        );

        setProcessingError(
          nextParserResult.success
            ? "Enter XML content before processing."
            : nextParserResult.error.message,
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

          parserResult: null,
          processingResult: null,
          resultText: "",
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
        parseXmlInput(inputText);

      if (!nextParserResult.success) {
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

            resultText: "",
          }),
        );

        setProcessingError(
          nextParserResult.error.details ||
            nextParserResult.error.message,
        );

        return;
      }

      try {
        const formattingResult =
          formatXmlInput(
            inputText,
            options,
          );

        const statistics =
          createXmlStatistics({
            document:
              formattingResult.document,

            originalInput:
              formattingResult.originalInput,

            formattedText:
              formattingResult.formattedText,

            minifiedText:
              formattingResult.minifiedText,
          });

        const nextProcessingResult:
          XmlProcessingResult = {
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
          getXmlFormatterEngineError(
            error,
          );

        const failedParserResult:
          XmlParserResult =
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

            resultText: "",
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
        aria-labelledby="xml-source-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              XML source
            </p>

            <h2
              id="xml-source-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Choose how to add XML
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
          {XML_SOURCE_OPTIONS.map(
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
          <XmlFileUpload
            onFileLoaded={
              handleFileLoaded
            }
            onFileError={
              handleFileError
            }
            onStatusChange={
              handleFileStatusChange
            }
            disabled={
              isProcessing
            }
          />

          {selectedFile &&
            fileMetadata && (
              <XmlUploadedFileCard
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

          {!selectedFile &&
            fileReadError && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-5 shadow-sm sm:p-6"
              >
                <p className="font-semibold text-red-950">
                  File could not be loaded
                </p>

                <p className="mt-1 text-sm leading-6 text-red-800">
                  {
                    fileReadError.message
                  }
                </p>

                {fileReadError.details && (
                  <p className="mt-2 text-sm leading-6 text-red-800">
                    {
                      fileReadError.details
                    }
                  </p>
                )}
              </div>
            )}
        </div>
      )}

      <XmlInput
        text={inputText}
        onTextChange={
          handleInputTextChange
        }
        disabled={
          isProcessing
        }
        placeholder={
          source === "file"
            ? "Uploaded XML content will appear here. You can edit it before processing."
            : '<?xml version="1.0" encoding="UTF-8"?>\n<catalog>\n  <product />\n</catalog>'
        }
      />

      <XmlFormattingOptions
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
              Process XML
            </p>

            <h2 className="mt-1 text-lg font-semibold text-gray-950">
              Validate and generate output
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Validate the current XML,
              apply formatting options and
              generate statistics and an
              interactive document tree.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              void handleProcessXml();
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
              ? "Processing XML"
              : "Process XML"}
          </button>
        </div>

        {!hasInput && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-sm font-semibold text-amber-950">
              XML input required
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Enter XML directly or load a
              supported XML or text file
              before processing.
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

      <XmlValidationStatus
        status={
          validationStatus
        }
        parserResult={
          parserResult
        }
      />

      <XmlResult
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

      <XmlStatistics
        statistics={
          processingResult?.statistics ??
          null
        }
      />

      <XmlTreeView
        document={
          processingResult?.document ??
          null
        }
        disabled={
          isProcessing
        }
      />
    </div>
  );
}