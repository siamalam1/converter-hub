"use client";

import {
  useId,
  useRef,
  useState,
} from "react";

import {
  MAX_DOCUMENT_FILE_SIZE,
  MAX_IMAGE_FILE_SIZE,
  MAX_PDF_FILE_SIZE,
  MAX_PLAIN_TEXT_FILE_SIZE,
  MAX_SPREADSHEET_FILE_SIZE,
} from "@/lib/file-extractors/file-extractor-constants";

import {
  formatFileSize,
  getFileDetectionError,
  validateFile,
} from "@/lib/file-extractors/detect-file-type";

import type {
  FileExtractionError,
} from "@/lib/file-extractors/file-extractor-types";

import type {
  DuplicateLinesSource,
} from "@/lib/text/remove-duplicate-lines-types";

type DuplicateLinesFileUploadProps = {
  source: Extract<
    DuplicateLinesSource,
    "document" | "image"
  >;

  onFileSelect: (
    file: File,
  ) => void;

  error?: FileExtractionError | null;

  disabled?: boolean;
};

const DOCUMENT_ACCEPT =
  ".txt,.md,.csv,.json,.xml,.html,.htm,.css,.js,.jsx,.ts,.tsx,.pdf,.docx,.xlsx,.xls";

const IMAGE_ACCEPT =
  ".png,.jpg,.jpeg,.webp";

function createLocalError(
  error: unknown,
): FileExtractionError {
  const resolvedError =
    getFileDetectionError(
      error,
    );

  return {
    code: resolvedError.code,
    message: resolvedError.message,
    details: resolvedError.details,
  };
}

export default function DuplicateLinesFileUpload({
  source,
  onFileSelect,
  error = null,
  disabled = false,
}: DuplicateLinesFileUploadProps) {
  const inputId = useId();
  const helpId = useId();
  const errorId = useId();

  const fileInputRef =
    useRef<HTMLInputElement | null>(
      null,
    );

  const [
    isDragging,
    setIsDragging,
  ] = useState(false);

  const [
    localError,
    setLocalError,
  ] =
    useState<FileExtractionError | null>(
      null,
    );

  const displayedError =
    localError ?? error;

  const isImageSource =
    source === "image";

  const accept =
    isImageSource
      ? IMAGE_ACCEPT
      : DOCUMENT_ACCEPT;

  const heading =
    isImageSource
      ? "Upload an image"
      : "Upload a document";

  const description =
    isImageSource
      ? "Upload an image containing repeated text lines. OCR will extract the visible text before duplicate detection."
      : "Upload a supported text file, PDF, DOCX document, spreadsheet, or CSV file.";

  const supportedFormats =
    isImageSource
      ? "PNG, JPG, JPEG and WebP"
      : "TXT, MD, CSV, JSON, XML, HTML, CSS, JS, TS, PDF, DOCX, XLSX and XLS";

  const maximumSize =
    isImageSource
      ? formatFileSize(
          MAX_IMAGE_FILE_SIZE,
        )
      : [
          `Plain text ${formatFileSize(
            MAX_PLAIN_TEXT_FILE_SIZE,
          )}`,
          `PDF ${formatFileSize(
            MAX_PDF_FILE_SIZE,
          )}`,
          `DOCX ${formatFileSize(
            MAX_DOCUMENT_FILE_SIZE,
          )}`,
          `Spreadsheet ${formatFileSize(
            MAX_SPREADSHEET_FILE_SIZE,
          )}`,
        ].join(" · ");

  const processSelectedFile = (
    file: File | null,
  ) => {
    if (
      !file ||
      disabled
    ) {
      return;
    }

    setLocalError(null);

    try {
      const detectedType =
        validateFile(file);

      if (
        isImageSource &&
        detectedType.category !==
          "image"
      ) {
        setLocalError({
          code: "UNSUPPORTED_FILE_TYPE",
          message:
            "Select a supported image file.",
          details:
            "The Upload Image source accepts PNG, JPG, JPEG, and WebP files.",
        });

        return;
      }

      if (
        !isImageSource &&
        detectedType.category ===
          "image"
      ) {
        setLocalError({
          code: "UNSUPPORTED_FILE_TYPE",
          message:
            "Select a supported document file.",
          details:
            "Use the Upload Image source for PNG, JPG, JPEG, or WebP files.",
        });

        return;
      }

      onFileSelect(file);
    } catch (selectionError) {
      setLocalError(
        createLocalError(
          selectionError,
        ),
      );
    }
  };

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    processSelectedFile(
      event.target.files?.[0] ??
        null,
    );

    event.target.value = "";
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

    if (!disabled) {
      event.dataTransfer.dropEffect =
        "copy";
    }
  };

  const handleDragLeave = (
    event: React.DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const relatedTarget =
      event.relatedTarget;

    if (
      relatedTarget instanceof Node &&
      event.currentTarget.contains(
        relatedTarget,
      )
    ) {
      return;
    }

    setIsDragging(false);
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

    processSelectedFile(
      event.dataTransfer.files?.[0] ??
        null,
    );
  };

  const openFilePicker = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <section
      id={`duplicate-lines-panel-${source}`}
      role="tabpanel"
      aria-labelledby={`duplicate-lines-tab-${source}`}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          File input
        </p>

        <h2 className="mt-1 text-lg font-semibold text-gray-950">
          {heading}
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          {description}
        </p>
      </div>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={
          handleInputChange
        }
        className="sr-only"
      />

      <div
        role="button"
        tabIndex={
          disabled ? -1 : 0
        }
        aria-disabled={disabled}
        aria-describedby={`${helpId}${
          displayedError
            ? ` ${errorId}`
            : ""
        }`}
        onClick={
          openFilePicker
        }
        onKeyDown={(event) => {
          if (
            event.key === "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();
            openFilePicker();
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
        onDrop={
          handleDrop
        }
        className={`mt-6 cursor-pointer rounded-2xl border-2 border-dashed px-5 py-12 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          disabled
            ? "cursor-not-allowed border-gray-200 bg-gray-100 opacity-60"
            : isDragging
              ? "border-blue-500 bg-blue-50"
              : displayedError
                ? "border-red-300 bg-red-50"
                : "border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/50"
        }`}
      >
        <span
          aria-hidden="true"
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-sm"
        >
          {isImageSource
            ? "🖼️"
            : "📄"}
        </span>

        <h3 className="mt-5 text-base font-semibold text-gray-950">
          {isDragging
            ? "Drop the file here"
            : "Drag and drop a file here"}
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          or choose a file from your
          device
        </p>

        <span className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white">
          Browse files
        </span>
      </div>

      <div
        id={helpId}
        className="mt-5 grid gap-3 sm:grid-cols-2"
      >
        <article className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Supported formats
          </p>

          <p className="mt-2 text-sm leading-6 text-gray-700">
            {supportedFormats}
          </p>
        </article>

        <article className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Maximum size
          </p>

          <p className="mt-2 text-sm leading-6 text-gray-700">
            {maximumSize}
          </p>
        </article>
      </div>

      {displayedError && (
        <div
          id={errorId}
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              ⚠️
            </span>

            <div>
              <p className="text-sm font-semibold text-red-950">
                {
                  displayedError.message
                }
              </p>

              {displayedError.details && (
                <p className="mt-1 text-sm leading-6 text-red-800">
                  {
                    displayedError.details
                  }
                </p>
              )}
            </div>
          </div>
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
              The selected file is passed
              to the existing browser-based
              extraction system. Extracted
              text can be reviewed before
              duplicate lines are removed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}