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
  getPdfPageCount,
  splitPdf,
} from "@/lib/pdf/split-pdf";
import {
  MAX_PDF_FILE_SIZE_BYTES,
} from "@/lib/pdf/pdf-limits";

import SplitOptions, {
  type PdfSplitMode,
} from "./SplitOptions";
import SplitPdfButton from "./SplitPdfButton";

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

export default function PdfSplit() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [outputFiles, setOutputFiles] = useState<File[]>([]);
  const [totalPages, setTotalPages] = useState(0);

  const [mode, setMode] =
    useState<PdfSplitMode>("every-page");

  const [pageRange, setPageRange] = useState("");
  const [selectedPages, setSelectedPages] = useState("");

  const [isReadingPdf, setIsReadingPdf] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [error, setError] = useState("");

  const resetResults = useCallback(() => {
    setOutputFiles([]);
    setError("");
  }, []);

  const handleSelectedFile = useCallback(async (file: File) => {
    if (!isPdfFile(file)) {
      setError(`"${file.name}" is not a valid PDF file.`);
      return;
    }

    if (file.size > MAX_PDF_FILE_SIZE_BYTES) {
      setError(`"${file.name}" is larger than 50 MB.`);
      return;
    }

    try {
      setIsReadingPdf(true);
      setSelectedFile(null);
      setOutputFiles([]);
      setTotalPages(0);
      setPageRange("");
      setSelectedPages("");
      setError("");

      const pageCount = await getPdfPageCount(file);

      if (pageCount <= 0) {
        throw new Error(`"${file.name}" does not contain any pages.`);
      }

      setSelectedFile(file);
      setTotalPages(pageCount);
    } catch (fileError) {
      console.error("PDF reading failed:", fileError);

      setError(
        fileError instanceof Error
          ? fileError.message
          : "Unable to read the selected PDF.",
      );
    } finally {
      setIsReadingPdf(false);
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

    if (!isReadingPdf && !isSplitting) {
      setIsDraggingOver(true);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isReadingPdf && !isSplitting) {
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

    if (isReadingPdf || isSplitting) {
      return;
    }

    const file = event.dataTransfer.files[0];

    if (file) {
      void handleSelectedFile(file);
    }
  };

  const handleModeChange = useCallback(
    (nextMode: PdfSplitMode) => {
      setMode(nextMode);
      resetResults();
    },
    [resetResults],
  );

  const handlePageRangeChange = useCallback(
    (value: string) => {
      setPageRange(value);
      resetResults();
    },
    [resetResults],
  );

  const handleSelectedPagesChange = useCallback(
    (value: string) => {
      setSelectedPages(value);
      resetResults();
    },
    [resetResults],
  );

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setOutputFiles([]);
    setTotalPages(0);
    setPageRange("");
    setSelectedPages("");
    setError("");
  };

  const handleSplit = async () => {
    if (!selectedFile) {
      setError("Please select a PDF file.");
      return;
    }

    try {
      setIsSplitting(true);
      setOutputFiles([]);
      setError("");

      const results = await splitPdf(selectedFile, {
        mode,
        pageRange,
        selectedPages,
      });

      setOutputFiles(results);
    } catch (splitError) {
      console.error("PDF split failed:", splitError);

      setError(
        splitError instanceof Error
          ? splitError.message
          : "Unable to split the selected PDF.",
      );
    } finally {
      setIsSplitting(false);
    }
  };

  const isBusy = isReadingPdf || isSplitting;

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileInputChange}
          disabled={isBusy}
          aria-label="Select a PDF to split"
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
            Select a PDF to split
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
            Drag and drop one PDF here, or select it from your device.
            You can split every page, extract a range, or select
            specific pages.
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
            <SplitOptions
              mode={mode}
              pageRange={pageRange}
              selectedPages={selectedPages}
              totalPages={totalPages}
              onModeChange={handleModeChange}
              onPageRangeChange={handlePageRangeChange}
              onSelectedPagesChange={handleSelectedPagesChange}
              disabled={isBusy}
            />

            <div className="flex justify-center">
              <SplitPdfButton
                onClick={handleSplit}
                disabled={!selectedFile || totalPages <= 0}
                isLoading={isSplitting}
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

        {outputFiles.length > 0 && (
          <section
            aria-labelledby="split-results-heading"
            className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm sm:p-6"
          >
            <div>
              <h2
                id="split-results-heading"
                className="text-lg font-semibold text-green-900"
              >
                PDF split successfully ✅
              </h2>

              <p className="mt-1 text-sm text-green-800">
                {outputFiles.length}{" "}
                {outputFiles.length === 1
                  ? "PDF file is"
                  : "PDF files are"}{" "}
                ready to download.
              </p>
            </div>

            <ul className="mt-5 space-y-3">
              {outputFiles.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}-${index}`}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-green-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p
                      title={file.name}
                      className="truncate text-sm font-semibold text-gray-900"
                    >
                      {file.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {formatFileSize(file.size)}
                    </p>
                  </div>

                  <DownloadButton file={file} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </section>
  );
}
