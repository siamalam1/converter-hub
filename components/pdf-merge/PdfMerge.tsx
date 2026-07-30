"use client";

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { DownloadButton } from "@/components/shared/image";
import { mergePdfs } from "@/lib/pdf/merge-pdfs";
import {
  MAX_MERGED_PDF_TOTAL_BYTES,
  MAX_PDF_FILE_SIZE_BYTES,
} from "@/lib/pdf/pdf-limits";

import MergePdfButton from "./MergePdfButton";
import PdfList from "./PdfList";

const MAX_PDF_COUNT = 10;

function createFileIdentity(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

function validateFiles(files: File[]): {
  validFiles: File[];
  error: string;
} {
  const validFiles: File[] = [];

  for (const file of files) {
    if (!isPdfFile(file)) {
      return {
        validFiles: [],
        error: `"${file.name}" is not a valid PDF file.`,
      };
    }

    if (file.size > MAX_PDF_FILE_SIZE_BYTES) {
      return {
        validFiles: [],
        error: `"${file.name}" is larger than 50 MB.`,
      };
    }

    validFiles.push(file);
  }

  return {
    validFiles,
    error: "",
  };
}

export default function PdfMerge() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [mergedFile, setMergedFile] = useState<File | null>(null);
  const [isMerging, setIsMerging] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [error, setError] = useState("");

  const addFiles = useCallback((incomingFiles: File[]) => {
    if (incomingFiles.length === 0) {
      return;
    }

    const validation = validateFiles(incomingFiles);

    if (validation.error) {
      setError(validation.error);
      return;
    }

    setFiles((currentFiles) => {
      const existingIdentities = new Set(
        currentFiles.map(createFileIdentity),
      );

      const uniqueNewFiles = validation.validFiles.filter((file) => {
        const identity = createFileIdentity(file);

        if (existingIdentities.has(identity)) {
          return false;
        }

        existingIdentities.add(identity);
        return true;
      });

      const nextFiles = [...currentFiles, ...uniqueNewFiles];

      if (nextFiles.length > MAX_PDF_COUNT) {
        setError(`You can add a maximum of ${MAX_PDF_COUNT} PDF files.`);

        return nextFiles.slice(0, MAX_PDF_COUNT);
      }

      const totalBytes =
        nextFiles.reduce(
          (total, file) =>
            total + file.size,
          0,
        );

      if (
        totalBytes >
        MAX_MERGED_PDF_TOTAL_BYTES
      ) {
        setError(
          "Selected PDFs cannot exceed 150 MB in total.",
        );

        return currentFiles;
      }

      setError("");
      return nextFiles;
    });

    setMergedFile(null);
  }, []);

  const handleFileInputChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isMerging) {
      setIsDraggingOver(true);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isMerging) {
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

    if (isMerging) {
      return;
    }

    addFiles(Array.from(event.dataTransfer.files));
  };

  const handleRemove = useCallback((index: number) => {
    setFiles((currentFiles) =>
      currentFiles.filter((_, fileIndex) => fileIndex !== index),
    );

    setMergedFile(null);
    setError("");
  }, []);

  const handleMoveUp = useCallback((index: number) => {
    if (index <= 0) {
      return;
    }

    setFiles((currentFiles) => {
      const nextFiles = [...currentFiles];

      [nextFiles[index - 1], nextFiles[index]] = [
        nextFiles[index],
        nextFiles[index - 1],
      ];

      return nextFiles;
    });

    setMergedFile(null);
    setError("");
  }, []);

  const handleMoveDown = useCallback((index: number) => {
    setFiles((currentFiles) => {
      if (index < 0 || index >= currentFiles.length - 1) {
        return currentFiles;
      }

      const nextFiles = [...currentFiles];

      [nextFiles[index], nextFiles[index + 1]] = [
        nextFiles[index + 1],
        nextFiles[index],
      ];

      return nextFiles;
    });

    setMergedFile(null);
    setError("");
  }, []);

  const handleMerge = async () => {
    if (files.length < 2) {
      setError("Please add at least two PDF files.");
      return;
    }

    try {
      setIsMerging(true);
      setMergedFile(null);
      setError("");

      const result = await mergePdfs(files, {
        fileName: "merged-document",
      });

      setMergedFile(result);
    } catch (mergeError) {
      console.error("PDF merge failed:", mergeError);

      setError(
        mergeError instanceof Error
          ? mergeError.message
          : "Unable to merge the selected PDF files.",
      );
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          onChange={handleFileInputChange}
          disabled={isMerging}
          aria-label="Select PDF files to merge"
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
            Add PDF files
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
            Drag and drop multiple PDF files here, or select them from
            your device. They will be merged in the order shown below.
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isMerging || files.length >= MAX_PDF_COUNT}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {files.length > 0 ? "Add More PDFs" : "Select PDFs"}
          </button>

          <p className="mt-3 text-xs text-gray-500">
            PDF files only · Maximum 50 MB each · Up to {MAX_PDF_COUNT} files and 150 MB total
          </p>
        </div>

        <PdfList
          files={files}
          onRemove={handleRemove}
          onMoveUp={handleMoveUp}
          onMoveDown={handleMoveDown}
          disabled={isMerging}
        />

        {files.length > 0 && (
          <div className="flex justify-center">
            <MergePdfButton
              onClick={handleMerge}
              disabled={files.length < 2}
              isLoading={isMerging}
            />
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {mergedFile && (
          <section
            aria-labelledby="merged-pdf-result-heading"
            className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
              <div>
                <h2
                  id="merged-pdf-result-heading"
                  className="text-lg font-semibold text-green-900"
                >
                  PDFs merged successfully ✅
                </h2>

                <p className="mt-1 text-sm text-green-800">
                  {mergedFile.name} · {files.length} source PDFs
                </p>
              </div>

              <DownloadButton file={mergedFile} />
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
