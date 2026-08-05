"use client";

import { useEffect, useRef, useState } from "react";

import { readEncodedImageDimensions } from "@/lib/image/read-image-dimensions";

const MAX_FILE_SIZE_BYTES = Number.POSITIVE_INFINITY;
const MAX_IMAGE_PIXELS = 40_000_000;
const MAX_IMAGE_DIMENSION = 16_384;

type UploadZoneProps = {
  onSelectFile?: (file: File) => void;
  disabled?: boolean;
};

export default function UploadZone({
  onSelectFile,
  disabled = false,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState("");
  const validationIdRef = useRef(0);
  const validationUrlRef = useRef<string | null>(null);
  const isDisabled = disabled || isValidating;

  useEffect(() => {
    return () => {
      validationIdRef.current += 1;

      if (validationUrlRef.current) {
        URL.revokeObjectURL(validationUrlRef.current);
        validationUrlRef.current = null;
      }
    };
  }, []);

  async function validateAndSelect(file: File) {
    if (isDisabled) {
      return;
    }

    if (file.size === 0) {
      setValidationError("The selected image is empty.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError("Maximum file size is 15 MB.");
      return;
    }

    const validationId = ++validationIdRef.current;
    setValidationError("");
    setIsValidating(true);

    try {
      const encodedDimensions =
        await readEncodedImageDimensions(file);

      if (
        validationId !== validationIdRef.current
      ) {
        return;
      }

      if (
        encodedDimensions.mimeType === "image/gif" ||
        encodedDimensions.mimeType === "image/bmp"
      ) {
        throw new Error(
          "Unsupported file format. Please upload a JPG, PNG, WebP, or AVIF image.",
        );
      }

      if (
        encodedDimensions.width > MAX_IMAGE_DIMENSION ||
        encodedDimensions.height > MAX_IMAGE_DIMENSION ||
        encodedDimensions.width * encodedDimensions.height >
          MAX_IMAGE_PIXELS
      ) {
        throw new Error(
          "Image dimensions are too large. Choose an image up to 16,384 pixels per side and 40 megapixels.",
        );
      }
    } catch (error) {
      if (validationId === validationIdRef.current) {
        setValidationError(
          error instanceof Error
            ? error.message
            : "The selected file is not a supported image.",
        );
        setIsValidating(false);
      }

      return;
    }

    if (validationUrlRef.current) {
      URL.revokeObjectURL(validationUrlRef.current);
      validationUrlRef.current = null;
    }

    const imageUrl = URL.createObjectURL(file);
    validationUrlRef.current = imageUrl;

    try {
      const dimensions = await new Promise<{
        width: number;
        height: number;
      }>((resolve, reject) => {
        const image = new Image();

        image.onload = () => {
          resolve({
            width: image.naturalWidth,
            height: image.naturalHeight,
          });
        };
        image.onerror = () => {
          reject(new Error("The selected file could not be decoded as an image."));
        };
        image.src = imageUrl;
      });

      if (validationId !== validationIdRef.current) {
        return;
      }

      if (dimensions.width <= 0 || dimensions.height <= 0) {
        setValidationError("The selected image has invalid dimensions.");
        return;
      }

      if (
        dimensions.width > MAX_IMAGE_DIMENSION ||
        dimensions.height > MAX_IMAGE_DIMENSION ||
        dimensions.width * dimensions.height > MAX_IMAGE_PIXELS
      ) {
        setValidationError(
          "Image dimensions are too large. Choose an image up to 16,384 pixels per side and 40 megapixels.",
        );
        return;
      }

      onSelectFile?.(file);
    } catch (error) {
      if (validationId === validationIdRef.current) {
        setValidationError(
          error instanceof Error
            ? error.message
            : "The selected file could not be decoded as an image.",
        );
      }
    } finally {
      if (validationUrlRef.current === imageUrl) {
        URL.revokeObjectURL(imageUrl);
        validationUrlRef.current = null;
      }

      if (validationId === validationIdRef.current) {
        setIsValidating(false);
      }
    }
  }

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    void validateAndSelect(file);

    // Let the same file trigger another change event if selected again.
    event.target.value = "";
  }

  function handleDragOver(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    if (isDisabled) {
      event.dataTransfer.dropEffect = "none";
      return;
    }

    event.dataTransfer.dropEffect = "copy";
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

    if (isDisabled) {
      return;
    }

    const file = event.dataTransfer.files?.[0];

    if (!file) return;

    void validateAndSelect(file);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-busy={isValidating}
      aria-disabled={isDisabled}
      className={`rounded-3xl border-2 border-dashed p-10 text-center transition ${
        isDragging
          ? "border-blue-600 bg-blue-100"
          : "border-blue-300 bg-blue-50 hover:border-blue-500 hover:bg-blue-100"
      } ${isDisabled ? "cursor-not-allowed opacity-60" : ""}`}
    >
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow">
        <span
          aria-hidden="true"
          className="text-xl font-black tracking-tight text-blue-600"
        >
          IMG
        </span>
      </div>

      <h2 className="mt-6 text-2xl font-bold text-gray-900">
        Upload Your Image
      </h2>

      <p className="mt-3 text-gray-600">
        Drag & drop an image here or choose one from your device.
      </p>

      <label
        className={`mt-8 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition ${
          isDisabled
            ? "cursor-not-allowed"
            : "cursor-pointer hover:bg-blue-700"
        }`}
      >
        {isValidating ? "Checking Image..." : "Choose Image"}

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={handleChange}
          disabled={isDisabled}
          aria-label="Choose an image to upload"
          aria-describedby="shared-image-upload-help"
        />
      </label>

      <p
        id="shared-image-upload-help"
        className="mt-4 text-sm text-gray-500"
      >
        JPG, PNG, WebP, or AVIF. No upload-size limit; 16,384 pixels per side,
        and 40 megapixels.
      </p>

      {isValidating && (
        <p role="status" className="mt-4 text-sm font-medium text-blue-700">
          Checking image size and dimensions...
        </p>
      )}

      {validationError && (
        <p
          role="alert"
          className="mt-4 text-sm font-medium text-red-700"
        >
          {validationError}
        </p>
      )}

      {isDragging && (
        <p className="mt-4 font-medium text-blue-600">
          Drop your image here...
        </p>
      )}
    </div>
  );
}
