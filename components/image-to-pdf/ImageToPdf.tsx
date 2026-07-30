"use client";

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { DownloadButton } from "@/components/shared/image";
import { imagesToPdf } from "@/lib/pdf/images-to-pdf";
import {
  MAX_IMAGE_TO_PDF_FILE_COUNT,
  MAX_IMAGE_TO_PDF_FILE_SIZE_BYTES,
  MAX_IMAGE_TO_PDF_TOTAL_BYTES,
} from "@/lib/pdf/pdf-limits";

import CreatePdfButton from "./CreatePdfButton";
import ImageList from "./ImageList";
import PdfOptions, {
  type PdfMargin,
  type PdfOrientation,
  type PdfPageSize,
} from "./PdfOptions";

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/bmp",
];

function createFileIdentity(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

function validateFiles(files: File[]): {
  validFiles: File[];
  error: string;
} {
  const validFiles: File[] = [];

  for (const file of files) {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      return {
        validFiles: [],
        error: `"${file.name}" is not a supported image file.`,
      };
    }

    if (
      file.size >
      MAX_IMAGE_TO_PDF_FILE_SIZE_BYTES
    ) {
      return {
        validFiles: [],
        error: `"${file.name}" is larger than 15 MB.`,
      };
    }

    validFiles.push(file);
  }

  return {
    validFiles,
    error: "",
  };
}

export default function ImageToPdf() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const [pageSize, setPageSize] =
    useState<PdfPageSize>("a4");

  const [orientation, setOrientation] =
    useState<PdfOrientation>("portrait");

  const [margin, setMargin] =
    useState<PdfMargin>("small");

  const [isCreating, setIsCreating] = useState(false);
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

      if (
        nextFiles.length >
        MAX_IMAGE_TO_PDF_FILE_COUNT
      ) {
        setError(
          `You can add a maximum of ${MAX_IMAGE_TO_PDF_FILE_COUNT} images.`,
        );

        return nextFiles.slice(
          0,
          MAX_IMAGE_TO_PDF_FILE_COUNT,
        );
      }

      const totalBytes =
        nextFiles.reduce(
          (total, file) =>
            total + file.size,
          0,
        );

      if (
        totalBytes >
        MAX_IMAGE_TO_PDF_TOTAL_BYTES
      ) {
        setError(
          "Selected images cannot exceed 100 MB in total.",
        );

        return currentFiles;
      }

      setError("");
      return nextFiles;
    });

    setPdfFile(null);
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

    if (!isCreating) {
      setIsDraggingOver(true);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isCreating) {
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

    if (isCreating) {
      return;
    }

    addFiles(Array.from(event.dataTransfer.files));
  };

  const handleRemove = useCallback((index: number) => {
    setFiles((currentFiles) =>
      currentFiles.filter((_, fileIndex) => fileIndex !== index),
    );

    setPdfFile(null);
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

    setPdfFile(null);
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

    setPdfFile(null);
    setError("");
  }, []);

  const handlePageSizeChange = useCallback(
    (nextPageSize: PdfPageSize) => {
      setPageSize(nextPageSize);
      setPdfFile(null);
      setError("");
    },
    [],
  );

  const handleOrientationChange = useCallback(
    (nextOrientation: PdfOrientation) => {
      setOrientation(nextOrientation);
      setPdfFile(null);
      setError("");
    },
    [],
  );

  const handleMarginChange = useCallback(
    (nextMargin: PdfMargin) => {
      setMargin(nextMargin);
      setPdfFile(null);
      setError("");
    },
    [],
  );

  const handleCreatePdf = async () => {
    if (files.length === 0) {
      setError("Please add at least one image.");
      return;
    }

    try {
      setIsCreating(true);
      setPdfFile(null);
      setError("");

      const result = await imagesToPdf(files, {
        pageSize,
        orientation,
        margin,
        fileName: "converted-images",
      });

      setPdfFile(result);
    } catch (pdfError) {
      console.error("PDF creation failed:", pdfError);

      setError(
        pdfError instanceof Error
          ? pdfError.message
          : "Unable to create the PDF.",
      );
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          onChange={handleFileInputChange}
          disabled={isCreating}
          aria-label="Select images to add to the PDF"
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
            🖼️
          </div>

          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Add images to your PDF
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
            Drag and drop multiple images here, or select them from
            your device. Each image will become a separate PDF page.
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={
              isCreating ||
              files.length >=
                MAX_IMAGE_TO_PDF_FILE_COUNT
            }
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {files.length > 0 ? "Add More Images" : "Select Images"}
          </button>

          <p className="mt-3 text-xs text-gray-500">
            JPG, PNG, WebP, AVIF, GIF or BMP · Maximum 15 MB each ·
            Up to {MAX_IMAGE_TO_PDF_FILE_COUNT} images and 100 MB total
          </p>
        </div>

        <ImageList
          files={files}
          onRemove={handleRemove}
          onMoveUp={handleMoveUp}
          onMoveDown={handleMoveDown}
          disabled={isCreating}
        />

        {files.length > 0 && (
          <>
            <PdfOptions
              pageSize={pageSize}
              orientation={orientation}
              margin={margin}
              onPageSizeChange={handlePageSizeChange}
              onOrientationChange={handleOrientationChange}
              onMarginChange={handleMarginChange}
              disabled={isCreating}
            />

            <div className="flex justify-center">
              <CreatePdfButton
                onClick={handleCreatePdf}
                disabled={files.length === 0}
                isLoading={isCreating}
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

        {pdfFile && (
          <section
            aria-labelledby="pdf-result-heading"
            className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
              <div>
                <h2
                  id="pdf-result-heading"
                  className="text-lg font-semibold text-green-900"
                >
                  PDF created successfully ✅
                </h2>

                <p className="mt-1 text-sm text-green-800">
                  {pdfFile.name} · {files.length}{" "}
                  {files.length === 1 ? "page" : "pages"}
                </p>
              </div>

              <DownloadButton file={pdfFile} />
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
