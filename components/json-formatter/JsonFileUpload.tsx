"use client";

import {
  useCallback,
  useId,
  useRef,
  useState,
} from "react";

import {
  JSON_FORMATTER_ACCEPTED_EXTENSIONS,
  JSON_FORMATTER_ACCEPTED_MIME_TYPES,
  JSON_FORMATTER_FILE_ACCEPT,
  JSON_FORMATTER_MAX_FILE_SIZE,
  JSON_FORMATTER_MAX_INPUT_LENGTH,
} from "@/lib/json/json-formatter-constants";

import type {
  JsonFileMetadata,
  JsonFileReadError,
  JsonFileReadStatus,
} from "@/lib/json/json-formatter-types";

type JsonFileUploadProps = {
  onFileLoaded: ({
    file,
    text,
    metadata,
  }: {
    file: File;
    text: string;
    metadata: JsonFileMetadata;
  }) => void;

  onFileError?: (
    error: JsonFileReadError,
  ) => void;

  disabled?: boolean;
};

function getFileExtension(
  fileName: string,
): string {
  const lastDotIndex =
    fileName.lastIndexOf(".");

  if (lastDotIndex === -1) {
    return "";
  }

  return fileName
    .slice(lastDotIndex)
    .toLowerCase();
}

function createFileMetadata(
  file: File,
): JsonFileMetadata {
  return {
    name: file.name,
    size: file.size,
    extension:
      getFileExtension(file.name),
    type:
      file.type ||
      "Unknown",
    lastModified:
      file.lastModified,
  };
}

function countUnicodeCharacters(
  value: string,
): number {
  return Array.from(value).length;
}

function normalizeFileText(
  value: string,
): string {
  return value
    .replace(
      /\r\n?|\u2028|\u2029/gu,
      "\n",
    )
    .replace(
      /^\uFEFF/u,
      "",
    );
}

function validateFile(
  file: File,
): JsonFileReadError | null {
  if (file.size === 0) {
    return {
      code: "EMPTY_FILE",
      message:
        "The selected file is empty.",
      details:
        "Choose a JSON or text file that contains JSON content.",
    };
  }

  if (
    file.size >
    JSON_FORMATTER_MAX_FILE_SIZE
  ) {
    return {
      code: "FILE_TOO_LARGE",
      message:
        "The selected file is too large.",
      details:
        `Choose a file smaller than ${(
          JSON_FORMATTER_MAX_FILE_SIZE /
          1024 /
          1024
        ).toFixed(0)} MB.`,
    };
  }

  const extension =
    getFileExtension(file.name);

  const isAcceptedExtension =
    JSON_FORMATTER_ACCEPTED_EXTENSIONS.includes(
      extension as
        (typeof JSON_FORMATTER_ACCEPTED_EXTENSIONS)[number],
    );

  const isAcceptedMimeType =
    JSON_FORMATTER_ACCEPTED_MIME_TYPES.includes(
      file.type as
        (typeof JSON_FORMATTER_ACCEPTED_MIME_TYPES)[number],
    );

  if (
    !isAcceptedExtension ||
    !isAcceptedMimeType
  ) {
    return {
      code:
        "UNSUPPORTED_FILE_TYPE",
      message:
        "The selected file type is not supported.",
      details:
        "Choose a .json or .txt file.",
    };
  }

  return null;
}

function readFileAsText(
  file: File,
  onProgress: (
    progress: number,
  ) => void,
): Promise<string> {
  return new Promise(
    (resolve, reject) => {
      const reader =
        new FileReader();

      reader.onprogress = (
        event,
      ) => {
        if (
          !event.lengthComputable
        ) {
          return;
        }

        const progress =
          Math.round(
            (event.loaded /
              event.total) *
              100,
          );

        onProgress(progress);
      };

      reader.onerror = () => {
        reject(
          new Error(
            "The browser could not read the selected file.",
          ),
        );
      };

      reader.onabort = () => {
        reject(
          new Error(
            "File reading was cancelled.",
          ),
        );
      };

      reader.onload = () => {
        if (
          typeof reader.result !==
          "string"
        ) {
          reject(
            new Error(
              "The selected file did not contain readable text.",
            ),
          );

          return;
        }

        onProgress(100);
        resolve(reader.result);
      };

      reader.readAsText(
        file,
        "UTF-8",
      );
    },
  );
}

export default function JsonFileUpload({
  onFileLoaded,
  onFileError,
  disabled = false,
}: JsonFileUploadProps) {
  const inputId = useId();

  const inputRef =
    useRef<HTMLInputElement | null>(
      null,
    );

  const [
    isDragging,
    setIsDragging,
  ] = useState(false);

  const [
    readStatus,
    setReadStatus,
  ] =
    useState<JsonFileReadStatus>(
      "idle",
    );

  const [
    readProgress,
    setReadProgress,
  ] = useState(0);

  const [
    localError,
    setLocalError,
  ] =
    useState<JsonFileReadError | null>(
      null,
    );

  const reportError = useCallback(
    (
      error: JsonFileReadError,
    ) => {
      setLocalError(error);
      setReadStatus("error");
      setReadProgress(0);
      onFileError?.(error);
    },
    [onFileError],
  );

  const processFile = useCallback(
    async (file: File) => {
      if (disabled) {
        return;
      }

      setLocalError(null);
      setReadProgress(0);
      setReadStatus(
        "validating",
      );

      const validationError =
        validateFile(file);

      if (validationError) {
        reportError(
          validationError,
        );

        return;
      }

      try {
        setReadStatus(
          "reading",
        );

        const rawText =
          await readFileAsText(
            file,
            setReadProgress,
          );

        const normalizedText =
          normalizeFileText(
            rawText,
          );

        if (
          normalizedText.trim()
            .length === 0
        ) {
          reportError({
            code: "EMPTY_FILE",
            message:
              "The selected file does not contain JSON content.",
            details:
              "Choose a file containing readable JSON text.",
          });

          return;
        }

        if (
          countUnicodeCharacters(
            normalizedText,
          ) >
          JSON_FORMATTER_MAX_INPUT_LENGTH
        ) {
          reportError({
            code:
              "FILE_TOO_LARGE",
            message:
              "The file content exceeds the supported JSON length.",
            details:
              `JSON content must contain no more than ${JSON_FORMATTER_MAX_INPUT_LENGTH.toLocaleString()} Unicode characters.`,
          });

          return;
        }

        const metadata =
          createFileMetadata(file);

        onFileLoaded({
          file,
          text:
            normalizedText,
          metadata,
        });

        setReadStatus(
          "success",
        );
        setReadProgress(100);
      } catch (error) {
        reportError({
          code:
            "FILE_READ_FAILED",
          message:
            "The selected file could not be read.",
          details:
            error instanceof Error
              ? error.message
              : "An unexpected file-reading error occurred.",
        });
      }
    },
    [
      disabled,
      onFileLoaded,
      reportError,
    ],
  );

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    void processFile(file);

    event.target.value = "";
  };

  const handleBrowseClick = () => {
    if (disabled) {
      return;
    }

    inputRef.current?.click();
  };

  const handleDragEnter = (
    event: React.DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (
    event: React.DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      event.dataTransfer
    ) {
      event.dataTransfer.dropEffect =
        disabled
          ? "none"
          : "copy";
    }
  };

  const handleDragLeave = (
    event: React.DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      event.currentTarget ===
      event.target
    ) {
      setIsDragging(false);
    }
  };

  const handleDrop = (
    event: React.DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setIsDragging(false);

    if (disabled) {
      return;
    }

    const file =
      event.dataTransfer.files?.[0];

    if (!file) {
      return;
    }

    void processFile(file);
  };

  const isReading =
    readStatus ===
      "validating" ||
    readStatus === "reading";

  return (
    <section
      aria-labelledby="json-file-upload-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          File input
        </p>

        <h2
          id="json-file-upload-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Upload a JSON file
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Upload a supported JSON or
          plain-text file. The file is
          read locally in your browser.
        </p>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={
          JSON_FORMATTER_FILE_ACCEPT
        }
        onChange={
          handleInputChange
        }
        disabled={disabled}
        className="sr-only"
      />

      <div
        role="button"
        tabIndex={
          disabled ? -1 : 0
        }
        aria-disabled={disabled}
        aria-describedby={`${inputId}-help`}
        onClick={
          handleBrowseClick
        }
        onKeyDown={(event) => {
          if (
            event.key ===
              "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();
            handleBrowseClick();
          }
        }}
        onDragEnter={
          handleDragEnter
        }
        onDragOver={
          handleDragOver
        }
        onDragLeave={
          handleDragLeave
        }
        onDrop={handleDrop}
        className={`mt-6 flex min-h-72 flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center outline-none transition ${
          disabled
            ? "cursor-not-allowed border-gray-200 bg-gray-50 opacity-60"
            : isDragging
              ? "cursor-copy border-blue-500 bg-blue-50 ring-4 ring-blue-100"
              : "cursor-pointer border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50 focus-visible:border-blue-500 focus-visible:ring-4 focus-visible:ring-blue-100"
        }`}
      >
        <span
          aria-hidden="true"
          className="text-5xl"
        >
          {isReading
            ? "⏳"
            : "📄"}
        </span>

        <p className="mt-5 text-base font-semibold text-gray-950">
          {isDragging
            ? "Drop the file here"
            : isReading
              ? "Reading file"
              : "Drag and drop a JSON file"}
        </p>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Or click this area to browse
          files from your device.
        </p>

        <span className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm">
          Browse file
        </span>

        <p
          id={`${inputId}-help`}
          className="mt-4 text-xs leading-5 text-gray-500"
        >
          Supported formats: .json and
          .txt · Maximum size:{" "}
          {(
            JSON_FORMATTER_MAX_FILE_SIZE /
            1024 /
            1024
          ).toFixed(0)}{" "}
          MB
        </p>
      </div>

      {isReading && (
        <div className="mt-5">
          <div className="flex items-center justify-between gap-4 text-sm">
            <p className="font-semibold text-gray-800">
              {readStatus ===
              "validating"
                ? "Validating file"
                : "Reading file content"}
            </p>

            <p className="font-semibold text-blue-700">
              {readProgress}%
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="File reading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={
              readProgress
            }
            className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100"
          >
            <div
              className="h-full rounded-full bg-blue-600 transition-[width]"
              style={{
                width: `${readProgress}%`,
              }}
            />
          </div>
        </div>
      )}

      {readStatus ===
        "success" && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-emerald-950">
            File loaded successfully
          </p>

          <p className="mt-1 text-sm leading-6 text-emerald-800">
            The file content is ready
            for JSON validation and
            formatting.
          </p>
        </div>
      )}

      {localError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            {localError.message}
          </p>

          {localError.details && (
            <p className="mt-1 text-sm leading-6 text-red-800">
              {localError.details}
            </p>
          )}
        </div>
      )}

      <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            🔒
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Browser-based processing
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Your file is read inside
              the browser and is not
              uploaded to a server by
              this component.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}