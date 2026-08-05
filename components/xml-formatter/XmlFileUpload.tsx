"use client";

import {
  useRef,
  useState,
} from "react";

import type {
  ChangeEvent,
  DragEvent,
} from "react";

import {
  XML_FORMATTER_ACCEPTED_EXTENSIONS,
  XML_FORMATTER_ACCEPTED_MIME_TYPES,
  XML_FORMATTER_FILE_ACCEPT,
  XML_FORMATTER_MAX_FILE_SIZE,
  XML_FORMATTER_MAX_INPUT_LENGTH,
} from "@/lib/xml/xml-formatter-constants";

import type {
  XmlFileMetadata,
  XmlFileReadError,
  XmlFileReadStatus,
} from "@/lib/xml/xml-formatter-types";

type XmlFileUploadProps = {
  onFileLoaded: ({
    file,
    text,
    metadata,
  }: {
    file: File;
    text: string;
    metadata: XmlFileMetadata;
  }) => void;

  onFileError: (
    error: XmlFileReadError,
  ) => void;

  onStatusChange?: ({
    status,
    progress,
  }: {
    status: XmlFileReadStatus;
    progress: number;
  }) => void;

  disabled?: boolean;
};

function getFileExtension(
  filename: string,
): string {
  const lastDotIndex =
    filename.lastIndexOf(".");

  if (
    lastDotIndex === -1 ||
    lastDotIndex ===
      filename.length - 1
  ) {
    return "";
  }

  return filename
    .slice(lastDotIndex)
    .toLowerCase();
}

function isAcceptedExtension(
  extension: string,
): boolean {
  return (
    XML_FORMATTER_ACCEPTED_EXTENSIONS as readonly string[]
  ).includes(extension);
}

function isAcceptedMimeType(
  mimeType: string,
): boolean {
  return (
    XML_FORMATTER_ACCEPTED_MIME_TYPES as readonly string[]
  ).includes(
    mimeType.toLowerCase(),
  );
}

function createFileMetadata(
  file: File,
): XmlFileMetadata {
  return {
    name:
      file.name,

    size:
      file.size,

    extension:
      getFileExtension(
        file.name,
      ),

    type:
      file.type ||
      "Unknown",

    lastModified:
      file.lastModified,
  };
}

function validateFile(
  file: File,
): XmlFileReadError | null {
  const extension =
    getFileExtension(
      file.name,
    );

  if (
    !isAcceptedExtension(
      extension,
    )
  ) {
    return {
      code:
        "UNSUPPORTED_FILE_TYPE",

      message:
        "Select a supported .xml or .txt file.",

      details:
        `The selected file uses the ${
          extension || "unknown"
        } extension.`,
    };
  }

  if (
    !isAcceptedMimeType(
      file.type,
    )
  ) {
    return {
      code:
        "UNSUPPORTED_FILE_TYPE",

      message:
        "The selected file type is not supported.",

      details:
        `Received MIME type: ${
          file.type ||
          "unknown"
        }.`,
    };
  }

  if (file.size === 0) {
    return {
      code:
        "EMPTY_FILE",

      message:
        "The selected file is empty.",

      details:
        "Choose a file that contains XML or plain-text content.",
    };
  }

  if (
    file.size >
    XML_FORMATTER_MAX_FILE_SIZE
  ) {
    return {
      code:
        "FILE_TOO_LARGE",

      message:
        "The selected file exceeds the maximum supported size.",

      details:
        `Maximum file size is ${(
          XML_FORMATTER_MAX_FILE_SIZE /
          1024 /
          1024
        ).toFixed(0)} MB.`,
    };
  }

  return null;
}

function readFileAsText({
  file,
  onProgress,
}: {
  file: File;

  onProgress: (
    progress: number,
  ) => void;
}): Promise<string> {
  return new Promise(
    (
      resolve,
      reject,
    ) => {
      const reader =
        new FileReader();

      reader.onloadstart =
        () => {
          onProgress(5);
        };

      reader.onprogress =
        (event) => {
          if (
            !event.lengthComputable ||
            event.total === 0
          ) {
            return;
          }

          const progress =
            Math.min(
              Math.round(
                (event.loaded /
                  event.total) *
                  90,
              ),
              90,
            );

          onProgress(progress);
        };

      reader.onload =
        () => {
          if (
            typeof reader.result !==
            "string"
          ) {
            reject(
              new Error(
                "The browser returned an unsupported file result.",
              ),
            );

            return;
          }

          onProgress(100);
          resolve(reader.result);
        };

      reader.onerror =
        () => {
          reject(
            reader.error ??
              new Error(
                "The selected file could not be read.",
              ),
          );
        };

      reader.onabort =
        () => {
          reject(
            new Error(
              "File reading was cancelled.",
            ),
          );
        };

      reader.readAsText(
        file,
        "UTF-8",
      );
    },
  );
}

export default function XmlFileUpload({
  onFileLoaded,
  onFileError,
  onStatusChange,
  disabled = false,
}: XmlFileUploadProps) {
  const fileInputRef =
    useRef<HTMLInputElement>(
      null,
    );

  const [
    isDragging,
    setIsDragging,
  ] = useState(false);

  const [
    localStatus,
    setLocalStatus,
  ] =
    useState<XmlFileReadStatus>(
      "idle",
    );

  const [
    localProgress,
    setLocalProgress,
  ] = useState(0);

  const isBusy =
    localStatus ===
      "validating" ||
    localStatus ===
      "reading";

  const updateStatus = ({
    status,
    progress,
  }: {
    status: XmlFileReadStatus;
    progress: number;
  }) => {
    setLocalStatus(status);
    setLocalProgress(progress);

    onStatusChange?.({
      status,
      progress,
    });
  };

  const handleSelectedFile =
    async (
      file: File,
    ) => {
      if (
        disabled ||
        isBusy
      ) {
        return;
      }

      updateStatus({
        status:
          "validating",

        progress:
          0,
      });

      const validationError =
        validateFile(file);

      if (validationError) {
        updateStatus({
          status:
            "error",

          progress:
            0,
        });

        onFileError(
          validationError,
        );

        return;
      }

      updateStatus({
        status:
          "reading",

        progress:
          5,
      });

      try {
        const text =
          await readFileAsText({
            file,

            onProgress:
              (progress) => {
                updateStatus({
                  status:
                    "reading",

                  progress,
                });
              },
          });

        if (
          text.trim().length ===
          0
        ) {
          const emptyFileError:
            XmlFileReadError = {
              code:
                "EMPTY_FILE",

              message:
                "The selected file does not contain readable XML content.",

              details:
                "The file is empty or contains only whitespace.",
            };

          updateStatus({
            status:
              "error",

            progress:
              0,
          });

          onFileError(
            emptyFileError,
          );

          return;
        }

        if (
          text.length >
          XML_FORMATTER_MAX_INPUT_LENGTH
        ) {
          const contentLengthError:
            XmlFileReadError = {
              code:
                "FILE_CONTENT_TOO_LONG",

              message:
                "The file content exceeds the maximum supported input length.",

              details:
                `Maximum supported content length is ${XML_FORMATTER_MAX_INPUT_LENGTH.toLocaleString()} characters.`,
            };

          updateStatus({
            status:
              "error",

            progress:
              0,
          });

          onFileError(
            contentLengthError,
          );

          return;
        }

        const metadata =
          createFileMetadata(
            file,
          );

        updateStatus({
          status:
            "success",

          progress:
            100,
        });

        onFileLoaded({
          file,
          text,
          metadata,
        });
      } catch (error) {
        const fileReadError:
          XmlFileReadError = {
            code:
              "FILE_READ_FAILED",

            message:
              "The selected file could not be read.",

            details:
              error instanceof Error
                ? error.message
                : "An unexpected browser file-reading error occurred.",
          };

        updateStatus({
          status:
            "error",

          progress:
            0,
        });

        onFileError(
          fileReadError,
        );
      }
    };

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFile =
      event.target.files?.[0];

    event.target.value = "";

    if (!selectedFile) {
      return;
    }

    void handleSelectedFile(
      selectedFile,
    );
  };

  const handleDragEnter = (
    event: DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      disabled ||
      isBusy
    ) {
      return;
    }

    setIsDragging(true);
  };

  const handleDragOver = (
    event: DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      event.dataTransfer
    ) {
      event.dataTransfer.dropEffect =
        disabled || isBusy
          ? "none"
          : "copy";
    }

    if (
      !disabled &&
      !isBusy
    ) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (
    event: DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      event.currentTarget.contains(
        event.relatedTarget as Node | null,
      )
    ) {
      return;
    }

    setIsDragging(false);
  };

  const handleDrop = (
    event: DragEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setIsDragging(false);

    if (
      disabled ||
      isBusy
    ) {
      return;
    }

    const droppedFile =
      event.dataTransfer.files[0];

    if (!droppedFile) {
      return;
    }

    void handleSelectedFile(
      droppedFile,
    );
  };

  const handleBrowse = () => {
    if (
      disabled ||
      isBusy
    ) {
      return;
    }

    fileInputRef.current?.click();
  };

  return (
    <section
      aria-labelledby="xml-file-upload-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          XML file upload
        </p>

        <h2
          id="xml-file-upload-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Upload an XML or text file
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Drop a supported file below or
          browse your device. The file is
          read locally inside the browser.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={
          XML_FORMATTER_FILE_ACCEPT
        }
        onChange={
          handleInputChange
        }
        disabled={
          disabled ||
          isBusy
        }
        className="sr-only"
        aria-label="Choose an XML or text file"
      />

      <div
        role="button"
        tabIndex={
          disabled || isBusy
            ? -1
            : 0
        }
        onClick={
          handleBrowse
        }
        onKeyDown={(event) => {
          if (
            event.key ===
              "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();
            handleBrowse();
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
        aria-disabled={
          disabled || isBusy
        }
        className={`mt-6 flex min-h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          disabled || isBusy
            ? "cursor-not-allowed border-gray-200 bg-gray-100 opacity-70"
            : isDragging
              ? "cursor-copy border-blue-500 bg-blue-50 ring-4 ring-blue-100"
              : "cursor-pointer border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50"
        }`}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
          <span aria-hidden="true">
            {isBusy
              ? "⏳"
              : isDragging
                ? "📥"
                : "📄"}
          </span>
        </div>

        <p className="mt-5 text-base font-semibold text-gray-950">
          {isBusy
            ? "Reading your file"
            : isDragging
              ? "Drop the file here"
              : "Drag and drop your file here"}
        </p>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Or click this area to browse
          your device.
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
            .xml
          </span>

          <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
            .txt
          </span>

          <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
            No upload-size limit
          </span>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleBrowse();
          }}
          disabled={
            disabled ||
            isBusy
          }
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Browse file
        </button>
      </div>

      {isBusy && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-4"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-blue-950">
              {localStatus ===
              "validating"
                ? "Validating file"
                : "Reading file"}
            </p>

            <p className="text-sm font-semibold text-blue-700">
              {localProgress}%
            </p>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
              style={{
                width:
                  `${localProgress}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            🔒
          </span>

          <div>
            <p className="text-sm font-semibold text-gray-950">
              Local file processing
            </p>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              The selected file is read
              with the browser FileReader
              API. This component does not
              upload XML content to an
              external processing service.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
