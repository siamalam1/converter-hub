"use client";

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { DownloadButton } from "@/components/shared/image";
import {
  convertWordToPdf,
  type WordToPdfResult,
} from "@/lib/pdf/word-to-pdf";

import ConvertWordButton from "./ConvertWordButton";
import PdfOptions, {
  type WordPdfMargin,
  type WordPdfOrientation,
  type WordPdfPageSize,
} from "./PdfOptions";

const MAX_FILE_SIZE = Number.POSITIVE_INFINITY;

function isDocxFile(file: File): boolean {
  return (
    file.name.toLowerCase().endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );
}

function formatFileSize(sizeInBytes: number): string {
  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  if (sizeInBytes < 1024 * 1024) {
    return `${(sizeInBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeInBytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function WordToPdf() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [conversionResult, setConversionResult] =
    useState<WordToPdfResult | null>(null);

  const [pageSize, setPageSize] =
    useState<WordPdfPageSize>("a4");

  const [orientation, setOrientation] =
    useState<WordPdfOrientation>("portrait");

  const [margin, setMargin] =
    useState<WordPdfMargin>("normal");

  const [isConverting, setIsConverting] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [error, setError] = useState("");

  const resetResults = useCallback(() => {
    setConversionResult(null);
    setError("");
  }, []);

  const handleSelectedFile = useCallback((file: File) => {
    if (!isDocxFile(file)) {
      setError(
        `"${file.name}" is not a valid DOCX Word document.`,
      );
      return;
    }

    if (file.size === 0) {
      setError(`"${file.name}" is empty.`);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(`"${file.name}" is larger than 25 MB.`);
      return;
    }

    setSelectedFile(file);
    setConversionResult(null);
    setError("");
  }, []);

  const handleFileInputChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (file) {
      handleSelectedFile(file);
    }

    event.target.value = "";
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isConverting) {
      setIsDraggingOver(true);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isConverting) {
      event.dataTransfer.dropEffect = "copy";
      setIsDraggingOver(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.currentTarget === event.target) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    setIsDraggingOver(false);

    if (isConverting) {
      return;
    }

    const file = event.dataTransfer.files[0];

    if (file) {
      handleSelectedFile(file);
    }
  };

  const handlePageSizeChange = useCallback(
    (nextPageSize: WordPdfPageSize) => {
      setPageSize(nextPageSize);
      resetResults();
    },
    [resetResults],
  );

  const handleOrientationChange = useCallback(
    (nextOrientation: WordPdfOrientation) => {
      setOrientation(nextOrientation);
      resetResults();
    },
    [resetResults],
  );

  const handleMarginChange = useCallback(
    (nextMargin: WordPdfMargin) => {
      setMargin(nextMargin);
      resetResults();
    },
    [resetResults],
  );

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setConversionResult(null);
    setError("");
  };

  const handleConvert = async () => {
    if (!selectedFile) {
      setError("Please select a DOCX Word document.");
      return;
    }

    try {
      setIsConverting(true);
      setConversionResult(null);
      setError("");

      const result = await convertWordToPdf(selectedFile, {
        pageSize,
        orientation,
        margin,
      });

      setConversionResult(result);
    } catch (conversionError) {
      console.error(
        "Word to PDF conversion failed:",
        conversionError,
      );

      setError(
        conversionError instanceof Error
          ? conversionError.message
          : "Unable to convert the selected Word document.",
      );
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileInputChange}
          disabled={isConverting}
          aria-label="Select a Word document to convert to PDF"
          className="sr-only"
        />

        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition sm:p-12 ${
            isDraggingOver
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-gray-50 hover:border-gray-400"
          }`}
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-2xl">
            📝
          </div>

          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Select a Word document
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
            Drag and drop one DOCX file here, or select it from your
            device. The document will be converted directly in your
            browser.
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isConverting}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {selectedFile
              ? "Choose Another Document"
              : "Select DOCX"}
          </button>

          <p className="mt-3 text-xs text-gray-500">
            DOCX files only · No upload-size limit
          </p>
        </div>

        {selectedFile && (
          <section
            aria-labelledby="selected-word-document-heading"
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <h2
                  id="selected-word-document-heading"
                  className="text-lg font-semibold text-gray-900"
                >
                  Selected Word document
                </h2>

                <p
                  title={selectedFile.name}
                  className="mt-2 truncate text-sm font-semibold text-gray-800"
                >
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={isConverting}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Remove document
              </button>
            </div>
          </section>
        )}

        {selectedFile && (
          <>
            <PdfOptions
              pageSize={pageSize}
              orientation={orientation}
              margin={margin}
              onPageSizeChange={handlePageSizeChange}
              onOrientationChange={handleOrientationChange}
              onMarginChange={handleMarginChange}
              disabled={isConverting}
            />

            <div className="flex justify-center">
              <ConvertWordButton
                onClick={handleConvert}
                disabled={!selectedFile}
                isLoading={isConverting}
              />
            </div>
          </>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {conversionResult && (
          <section
            aria-labelledby="word-to-pdf-result-heading"
            className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <h2
                  id="word-to-pdf-result-heading"
                  className="text-lg font-semibold text-green-900"
                >
                  Word document converted successfully ✅
                </h2>

                <div className="mt-3 space-y-1 text-sm text-green-800">
                  <p>
                    Output file:{" "}
                    <span className="font-semibold">
                      {conversionResult.file.name}
                    </span>
                  </p>

                  <p>
                    PDF size:{" "}
                    <span className="font-semibold">
                      {formatFileSize(
                        conversionResult.file.size,
                      )}
                    </span>
                  </p>

                  <p>
                    Total pages:{" "}
                    <span className="font-semibold">
                      {conversionResult.pageCount}
                    </span>
                  </p>
                </div>
              </div>

              <DownloadButton file={conversionResult.file} />
            </div>

            {conversionResult.warnings.length > 0 && (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h3 className="text-sm font-semibold text-amber-900">
                  Conversion notices
                </h3>

                <p className="mt-1 text-sm leading-6 text-amber-800">
                  Some Word formatting may not have been preserved
                  exactly.
                </p>

                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-amber-900">
                  {conversionResult.warnings.map(
                    (warning, index) => (
                      <li key={`${warning}-${index}`}>
                        {warning}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            )}
          </section>
        )}
      </div>
    </section>
  );
}
