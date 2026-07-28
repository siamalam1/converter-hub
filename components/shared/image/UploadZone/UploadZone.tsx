"use client";

import { useState } from "react";

type UploadZoneProps = {
  onSelectFile?: (file: File) => void;
};

export default function UploadZone({
  onSelectFile,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  function validateAndSelect(file: File) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert(
        "Unsupported file format.\n\nPlease upload JPG, PNG, WebP or AVIF images."
      );
      return;
    }

    const maxSize = 50 * 1024 * 1024; // 50 MB

    if (file.size > maxSize) {
      alert("Maximum file size is 50 MB.");
      return;
    }

    onSelectFile?.(file);
  }

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    validateAndSelect(file);

    // একই ফাইল আবার নির্বাচন করা যাবে
    event.target.value = "";
  }

  function handleDragOver(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (!file) return;

    validateAndSelect(file);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-3xl border-2 border-dashed p-10 text-center transition ${
        isDragging
          ? "border-blue-600 bg-blue-100"
          : "border-blue-300 bg-blue-50 hover:border-blue-500 hover:bg-blue-100"
      }`}
    >
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow">
        <span className="text-4xl">🖼️</span>
      </div>

      <h2 className="mt-6 text-2xl font-bold text-gray-900">
        Upload Your Image
      </h2>

      <p className="mt-3 text-gray-600">
        Drag & drop an image here or choose one from your device.
      </p>

      <label className="mt-8 inline-flex cursor-pointer rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700">
        Choose Image

        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleChange}
        />
      </label>

      <p className="mt-4 text-sm text-gray-500">
        Supported formats: JPG, PNG, WebP, AVIF
      </p>

      {isDragging && (
        <p className="mt-4 font-medium text-blue-600">
          Drop your image here...
        </p>
      )}
    </div>
  );
}