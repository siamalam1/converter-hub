"use client";

import { useEffect, useMemo } from "react";

type ImageListProps = {
  files: File[];
  onRemove: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  disabled?: boolean;
};

type ImageListItemProps = {
  file: File;
  index: number;
  totalFiles: number;
  onRemove: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  disabled: boolean;
};

function formatFileSize(sizeInBytes: number): string {
  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  if (sizeInBytes < 1024 * 1024) {
    return `${(sizeInBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeInBytes / (1024 * 1024)).toFixed(2)} MB`;
}

function ImageListItem({
  file,
  index,
  totalFiles,
  onRemove,
  onMoveUp,
  onMoveDown,
  disabled,
}: ImageListItemProps) {
  const imageUrl = useMemo(() => URL.createObjectURL(file), [file]);

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const isFirstImage = index === 0;
  const isLastImage = index === totalFiles - 1;

  return (
    <li className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={`PDF page ${index + 1}: ${file.name}`}
            className="h-full w-full object-cover"
          />

          <span className="absolute left-1.5 top-1.5 inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-black/70 px-1.5 text-xs font-semibold text-white">
            {index + 1}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p
            title={file.name}
            className="truncate text-sm font-semibold text-gray-900"
          >
            {file.name}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {formatFileSize(file.size)}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            PDF page {index + 1}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => onMoveUp(index)}
            disabled={disabled || isFirstImage}
            aria-label={`Move ${file.name} up`}
            title="Move up"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↑
          </button>

          <button
            type="button"
            onClick={() => onMoveDown(index)}
            disabled={disabled || isLastImage}
            aria-label={`Move ${file.name} down`}
            title="Move down"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↓
          </button>

          <button
            type="button"
            onClick={() => onRemove(index)}
            disabled={disabled}
            aria-label={`Remove ${file.name}`}
            title="Remove image"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-red-200 bg-white px-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export default function ImageList({
  files,
  onRemove,
  onMoveUp,
  onMoveDown,
  disabled = false,
}: ImageListProps) {
  if (files.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="selected-images-heading"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="selected-images-heading"
            className="text-lg font-semibold text-gray-900"
          >
            Selected images
          </h2>

          <p className="mt-1 text-sm text-gray-600">
            Images will appear in the PDF in the order shown below.
          </p>
        </div>

        <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
          {files.length} {files.length === 1 ? "image" : "images"}
        </span>
      </div>

      <ol className="mt-5 space-y-3">
        {files.map((file, index) => (
          <ImageListItem
            key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
            file={file}
            index={index}
            totalFiles={files.length}
            onRemove={onRemove}
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
            disabled={disabled}
          />
        ))}
      </ol>
    </section>
  );
}