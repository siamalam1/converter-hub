"use client";

import { useEffect, useRef, useState } from "react";

import { ResultCard } from "@/components/shared/image";
import { resizeImage } from "@/lib/image/resize-image";

import DownloadButton from "./DownloadButton";
import PreviewCard from "./PreviewCard";
import ResizeButton from "./ResizeButton";
import ResizeOptions from "./ResizeOptions";
import UploadZone from "./UploadZone";

type ResizeFormat = "image/jpeg" | "image/png" | "image/webp";

const MAX_OUTPUT_DIMENSION = 12_000;
const MAX_OUTPUT_PIXELS = 40_000_000;

export default function ImageResizer() {
  const operationIdRef = useRef(0);
  const imageLoadUrlRef = useRef<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resizedFile, setResizedFile] = useState<File | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockAspectRatio, setLockAspectRatio] = useState(true);
  const [format, setFormat] = useState<ResizeFormat>("image/jpeg");
  const [isReadingImage, setIsReadingImage] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [originalWidth, setOriginalWidth] = useState(0);
  const [originalHeight, setOriginalHeight] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      operationIdRef.current += 1;

      if (imageLoadUrlRef.current) {
        URL.revokeObjectURL(imageLoadUrlRef.current);
        imageLoadUrlRef.current = null;
      }
    };
  }, []);

  function invalidateResult() {
    operationIdRef.current += 1;
    setResizedFile(null);
    setIsResizing(false);
  }

  function handleFileSelect(file: File) {
    const requestId = operationIdRef.current + 1;
    operationIdRef.current = requestId;

    if (imageLoadUrlRef.current) {
      URL.revokeObjectURL(imageLoadUrlRef.current);
      imageLoadUrlRef.current = null;
    }

    setSelectedFile(file);
    setResizedFile(null);
    setOriginalWidth(0);
    setOriginalHeight(0);
    setError("");
    setIsReadingImage(true);
    setIsResizing(false);

    const image = new Image();
    const imageUrl = URL.createObjectURL(file);
    imageLoadUrlRef.current = imageUrl;

    const releaseImageUrl = () => {
      URL.revokeObjectURL(imageUrl);

      if (imageLoadUrlRef.current === imageUrl) {
        imageLoadUrlRef.current = null;
      }
    };

    image.onload = () => {
      releaseImageUrl();

      if (operationIdRef.current !== requestId) {
        return;
      }

      if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
        setSelectedFile(null);
        setError("The selected image has invalid dimensions.");
        setIsReadingImage(false);
        return;
      }

      setOriginalWidth(image.naturalWidth);
      setOriginalHeight(image.naturalHeight);
      setWidth(image.naturalWidth);
      setHeight(image.naturalHeight);
      setIsReadingImage(false);
    };

    image.onerror = () => {
      releaseImageUrl();

      if (operationIdRef.current !== requestId) {
        return;
      }

      setSelectedFile(null);
      setError(
        "The selected file could not be decoded as an image. Try another file.",
      );
      setIsReadingImage(false);
    };

    image.src = imageUrl;
  }

  function validateOutputDimensions(): string {
    if (
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width <= 0 ||
      height <= 0
    ) {
      return "Width and height must be positive whole numbers.";
    }

    if (
      width > MAX_OUTPUT_DIMENSION ||
      height > MAX_OUTPUT_DIMENSION ||
      width * height > MAX_OUTPUT_PIXELS
    ) {
      return "The requested output is too large. Use dimensions up to 12,000 px and no more than 40 megapixels.";
    }

    return "";
  }

  async function handleResize() {
    if (!selectedFile) {
      setError("Please select an image.");
      return;
    }

    const dimensionError = validateOutputDimensions();

    if (dimensionError) {
      setError(dimensionError);
      return;
    }

    const requestId = operationIdRef.current + 1;
    operationIdRef.current = requestId;

    try {
      setIsResizing(true);
      setResizedFile(null);
      setError("");

      const result = await resizeImage(selectedFile, {
        width,
        height,
        format,
      });

      if (operationIdRef.current !== requestId) {
        return;
      }

      setResizedFile(result);
    } catch (resizeError) {
      if (operationIdRef.current !== requestId) {
        return;
      }

      setError(
        resizeError instanceof Error
          ? resizeError.message
          : "Failed to resize the image.",
      );
    } finally {
      if (operationIdRef.current === requestId) {
        setIsResizing(false);
      }
    }
  }

  function handleWidthChange(value: number) {
    invalidateResult();
    setWidth(value);
    setError("");

    if (lockAspectRatio && originalWidth > 0 && originalHeight > 0) {
      const ratio = originalHeight / originalWidth;
      setHeight(Math.max(1, Math.round(value * ratio)));
    }
  }

  function handleHeightChange(value: number) {
    invalidateResult();
    setHeight(value);
    setError("");

    if (lockAspectRatio && originalWidth > 0 && originalHeight > 0) {
      const ratio = originalWidth / originalHeight;
      setWidth(Math.max(1, Math.round(value * ratio)));
    }
  }

  function handleAspectRatioLockChange(value: boolean) {
    invalidateResult();
    setLockAspectRatio(value);
    setError("");
  }

  function handleFormatChange(value: ResizeFormat) {
    invalidateResult();
    setFormat(value);
    setError("");
  }

  const isBusy = isReadingImage || isResizing;

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <UploadZone
        onSelectFile={handleFileSelect}
        disabled={isBusy}
      />

      {isReadingImage && (
        <p
          role="status"
          className="mt-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800"
        >
          Reading image dimensions...
        </p>
      )}

      {selectedFile && originalWidth > 0 && originalHeight > 0 && (
        <>
          <PreviewCard file={selectedFile} />

          <ResizeOptions
            width={width}
            height={height}
            lockAspectRatio={lockAspectRatio}
            format={format}
            onWidthChange={handleWidthChange}
            onHeightChange={handleHeightChange}
            onLockAspectRatioChange={handleAspectRatioLockChange}
            onFormatChange={handleFormatChange}
            disabled={isBusy}
          />

          <ResizeButton
            loading={isResizing}
            disabled={isBusy}
            onClick={handleResize}
          />
        </>
      )}

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}

      {selectedFile && resizedFile && (
        <>
          <ResultCard
            originalFile={selectedFile}
            processedFile={resizedFile}
            title="Image Resized Successfully ✅"
          />

          <div className="mt-6">
            <DownloadButton file={resizedFile} />
          </div>
        </>
      )}
    </section>
  );
}
