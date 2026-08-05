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
  convertPdfToWord,
  getPdfPageCount,
  type PdfToWordResult,
} from "@/lib/pdf/pdf-to-word";
import {
  MAX_PDF_FILE_SIZE_BYTES,
} from "@/lib/pdf/pdf-limits";

import ConversionOptions, {
  type PdfWordLayoutMode,
  type PdfWordParagraphSpacing,
} from "./ConversionOptions";
import ConvertPdfButton from "./ConvertPdfButton";

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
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

export default function PdfToWord() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileRequestIdRef = useRef(0);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [conversionResult, setConversionResult] =
    useState<PdfToWordResult | null>(null);

  const [totalPages, setTotalPages] = useState(0);
  const [completedPages, setCompletedPages] = useState(0);

  const [layoutMode, setLayoutMode] =
    useState<PdfWordLayoutMode>("structured");

  const [paragraphSpacing, setParagraphSpacing] =
    useState<PdfWordParagraphSpacing>("normal");

  const [preservePageBreaks, setPreservePageBreaks] =
    useState(true);

  const [includePageHeadings, setIncludePageHeadings] =
    useState(false);

  const [isReadingPdf, setIsReadingPdf] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [error, setError] = useState("");

  const resetResults = useCallback(() => {
    setConversionResult(null);
    setCompletedPages(0);
    setError("");
  }, []);

  const handleSelectedFile = useCallback(async (file: File) => {
    if (!isPdfFile(file)) {
      setError(`"${file.name}" is not a valid PDF file.`);
      return;
    }

    if (file.size === 0) {
      setError(`"${file.name}" is empty.`);
      return;
    }

    if (file.size > MAX_PDF_FILE_SIZE_BYTES) {
      setError(`"${file.name}" is larger than 50 MB.`);
      return;
    }

    const currentRequestId = fileRequestIdRef.current + 1;
    fileRequestIdRef.current = currentRequestId;

    try {
      setIsReadingPdf(true);
      setSelectedFile(null);
      setConversionResult(null);
      setTotalPages(0);
      setCompletedPages(0);
      setError("");

      const pageCount = await getPdfPageCount(file);

      if (fileRequestIdRef.current !== currentRequestId) {
        return;
      }

      if (pageCount <= 0) {
        throw new Error(`"${file.name}" does not contain any pages.`);
      }

      setSelectedFile(file);
      setTotalPages(pageCount);
    } catch (fileError) {
      if (fileRequestIdRef.current !== currentRequestId) {
        return;
      }

      console.error("PDF reading failed:", fileError);

      setError(
        fileError instanceof Error
          ? fileError.message
          : "Unable to read the selected PDF.",
      );
    } finally {
      if (fileRequestIdRef.current === currentRequestId) {
        setIsReadingPdf(false);
      }
    }
  }, []);

  const handleFileInputChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (file) {
      void handleSelectedFile(file);
    }

    event.target.value = "";
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isReadingPdf && !isConverting) {
      setIsDraggingOver(true);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isReadingPdf && !isConverting) {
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

    if (isReadingPdf || isConverting) {
      return;
    }

    const file = event.dataTransfer.files[0];

    if (file) {
      void handleSelectedFile(file);
    }
  };

  const handleLayoutModeChange = useCallback(
    (nextMode: PdfWordLayoutMode) => {
      setLayoutMode(nextMode);
      resetResults();
    },
    [resetResults],
  );

  const handleParagraphSpacingChange = useCallback(
    (nextSpacing: PdfWordParagraphSpacing) => {
      setParagraphSpacing(nextSpacing);
      resetResults();
    },
    [resetResults],
  );

  const handlePreservePageBreaksChange = useCallback(
    (enabled: boolean) => {
      setPreservePageBreaks(enabled);
      resetResults();
    },
    [resetResults],
  );

  const handleIncludePageHeadingsChange = useCallback(
    (enabled: boolean) => {
      setIncludePageHeadings(enabled);
      resetResults();
    },
    [resetResults],
  );

  const handleRemoveFile = () => {
    fileRequestIdRef.current += 1;

    setSelectedFile(null);
    setConversionResult(null);
    setTotalPages(0);
    setCompletedPages(0);
    setError("");
    setIsReadingPdf(false);
  };

  const handleConvert = async () => {
    if (!selectedFile) {
      setError("Please select a PDF file.");
      return;
    }

    try {
      setIsConverting(true);
      setConversionResult(null);
      setCompletedPages(0);
      setError("");

      const result = await convertPdfToWord(selectedFile, {
        layoutMode,
        paragraphSpacing,
        preservePageBreaks,
        includePageHeadings,
        onProgress: (convertedPages) => {
          setCompletedPages(convertedPages);
        },
      });

      setConversionResult(result);
      setTotalPages(result.totalPages);
    } catch (conversionError) {
      console.error(
        "PDF to Word conversion failed:",
        conversionError,
      );

      setError(
        conversionError instanceof Error
          ? conversionError.message
          : "Unable to convert the selected PDF to Word.",
      );
    } finally {
      setIsConverting(false);
    }
  };

  const isBusy = isReadingPdf || isConverting;

  const progressPercentage =
    totalPages > 0
      ? Math.min(
          100,
          Math.round((completedPages / totalPages) * 100),
        )
      : 0;

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileInputChange}
          disabled={isBusy}
          aria-label="Select a PDF to convert to Word"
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
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl">
            📄
          </div>

          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Select a PDF to convert
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
            Drag and drop one PDF here, or select it from your device.
            Selectable text will be extracted into an editable Word
            document.
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {isReadingPdf
              ? "Reading PDF..."
              : selectedFile
                ? "Choose Another PDF"
                : "Select PDF"}
          </button>

          <p className="mt-3 text-xs text-gray-500">
            PDF files only · No upload-size limit · Up to 200 pages
          </p>
        </div>

        {selectedFile && (
          <section
            aria-labelledby="selected-pdf-heading"
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <h2
                  id="selected-pdf-heading"
                  className="text-lg font-semibold text-gray-900"
                >
                  Selected PDF
                </h2>

                <p
                  title={selectedFile.name}
                  className="mt-2 truncate text-sm font-semibold text-gray-800"
                >
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  {formatFileSize(selectedFile.size)} · {totalPages}{" "}
                  {totalPages === 1 ? "page" : "pages"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={isBusy}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Remove PDF
              </button>
            </div>
          </section>
        )}

        {selectedFile && (
          <>
            <ConversionOptions
              layoutMode={layoutMode}
              paragraphSpacing={paragraphSpacing}
              preservePageBreaks={preservePageBreaks}
              includePageHeadings={includePageHeadings}
              onLayoutModeChange={handleLayoutModeChange}
              onParagraphSpacingChange={
                handleParagraphSpacingChange
              }
              onPreservePageBreaksChange={
                handlePreservePageBreaksChange
              }
              onIncludePageHeadingsChange={
                handleIncludePageHeadingsChange
              }
              disabled={isBusy}
            />

            <div className="flex justify-center">
              <ConvertPdfButton
                onClick={handleConvert}
                disabled={!selectedFile || totalPages <= 0}
                isLoading={isConverting}
              />
            </div>
          </>
        )}

        {isConverting && totalPages > 0 && (
          <section
            aria-labelledby="pdf-to-word-progress-heading"
            aria-live="polite"
            className="rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2
                  id="pdf-to-word-progress-heading"
                  className="text-sm font-semibold text-blue-900"
                >
                  Extracting PDF text
                </h2>

                <p className="mt-1 text-sm text-blue-800">
                  Page {completedPages} of {totalPages}
                </p>
              </div>

              <span className="text-sm font-semibold text-blue-800">
                {progressPercentage}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="PDF to Word conversion progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercentage}
              className="mt-4 h-2 overflow-hidden rounded-full bg-blue-100"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
                style={{
                  width: `${progressPercentage}%`,
                }}
              />
            </div>
          </section>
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
            aria-labelledby="pdf-to-word-result-heading"
            className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <h2
                  id="pdf-to-word-result-heading"
                  className="text-lg font-semibold text-green-900"
                >
                  PDF converted successfully ✅
                </h2>

                <div className="mt-3 space-y-1 text-sm text-green-800">
                  <p>
                    Output file:{" "}
                    <span className="font-semibold">
                      {conversionResult.file.name}
                    </span>
                  </p>

                  <p>
                    Word file size:{" "}
                    <span className="font-semibold">
                      {formatFileSize(
                        conversionResult.file.size,
                      )}
                    </span>
                  </p>

                  <p>
                    PDF pages:{" "}
                    <span className="font-semibold">
                      {conversionResult.totalPages}
                    </span>
                  </p>

                  <p>
                    Pages with selectable text:{" "}
                    <span className="font-semibold">
                      {conversionResult.pagesWithText}
                    </span>
                  </p>

                  <p>
                    Extracted paragraphs:{" "}
                    <span className="font-semibold">
                      {conversionResult.extractedParagraphs}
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
