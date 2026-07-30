"use client";

import {
  useRef,
  useState,
} from "react";

import {
  DownloadButton,
  PreviewCard,
  UploadZone,
} from "@/components/shared/image";
import {
  compressImage,
} from "@/lib/image/compress-image";

import CompressButton from "./CompressButton";
import CompressionMode from "./CompressionMode";
import CompressionOptions from "./CompressionOptions";
import TargetSize from "./TargetSize";

export default function ImageCompressor() {
  const operationIdRef = useRef(0);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);
  const [quality, setQuality] =
    useState(80);
  const [compressedFile, setCompressedFile] =
    useState<File | null>(null);
  const [isCompressing, setIsCompressing] =
    useState(false);
  const [error, setError] =
    useState("");
  const [format, setFormat] = useState<
    "image/jpeg" | "image/png" | "image/webp"
  >("image/jpeg");
  const [mode, setMode] = useState<
    "target-size" | "quality"
  >("target-size");
  const [targetSize, setTargetSize] =
    useState(500);
  const [targetUnit, setTargetUnit] =
    useState<"KB" | "MB">("KB");

  function invalidateCompressionResult() {
    operationIdRef.current += 1;
    setCompressedFile(null);
    setIsCompressing(false);
  }

  function handleFileSelect(file: File) {
    invalidateCompressionResult();
    setSelectedFile(file);
    setError("");
  }

  function handleModeChange(nextMode: "target-size" | "quality") {
    if (nextMode === "target-size" && format === "image/png") {
      setError(
        "Target-size compression is not available for lossless PNG output. Choose JPEG or WebP first.",
      );
      return;
    }

    invalidateCompressionResult();
    setMode(nextMode);
    setError("");
  }

  function handleTargetSizeChange(nextTargetSize: number) {
    invalidateCompressionResult();
    setTargetSize(nextTargetSize);
    setError("");
  }

  function handleTargetUnitChange(nextTargetUnit: "KB" | "MB") {
    invalidateCompressionResult();
    setTargetUnit(nextTargetUnit);
    setError("");
  }

  function handleQualityChange(nextQuality: number) {
    invalidateCompressionResult();
    setQuality(nextQuality);
    setError("");
  }

  function handleFormatChange(
    nextFormat: "image/jpeg" | "image/png" | "image/webp",
  ) {
    invalidateCompressionResult();
    setFormat(nextFormat);

    if (nextFormat === "image/png" && mode === "target-size") {
      setMode("quality");
      setError(
        "PNG uses lossless encoding, so target-size mode was changed to standard lossless output.",
      );
      return;
    }

    setError("");
  }

  async function handleCompress() {
    if (!selectedFile) {
      return;
    }

    if (
      mode === "target-size" &&
      (!Number.isFinite(targetSize) || targetSize <= 0)
    ) {
      setError("Enter a target file size greater than zero.");
      return;
    }

    const requestId = operationIdRef.current + 1;
    operationIdRef.current = requestId;

    try {
      setError("");
      setIsCompressing(true);
      setCompressedFile(null);

      const result = await compressImage(
        selectedFile,
        {
          quality,
          format,
          targetSize:
            mode === "target-size"
              ? targetSize
              : undefined,
          targetUnit:
            mode === "target-size"
              ? targetUnit
              : undefined,
        },
      );

      if (operationIdRef.current !== requestId) {
        return;
      }

      setCompressedFile(result);
    } catch (compressionError) {
      if (operationIdRef.current !== requestId) {
        return;
      }

      setError(
        compressionError instanceof Error
          ? compressionError.message
          : "Failed to compress the image. Try another file or different settings.",
      );
    } finally {
      if (operationIdRef.current === requestId) {
        setIsCompressing(false);
      }
    }
  }

  const wasReduced =
    selectedFile && compressedFile
      ? compressedFile.size < selectedFile.size
      : false;

  const sizeChangePercentage =
    selectedFile && compressedFile && selectedFile.size > 0
      ? Math.abs(
          ((selectedFile.size - compressedFile.size) /
            selectedFile.size) *
            100,
        )
      : 0;

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <UploadZone
        onSelectFile={handleFileSelect}
        disabled={isCompressing}
      />

      {selectedFile && (
        <>
          <CompressionMode
            mode={mode}
            onModeChange={handleModeChange}
            disabled={isCompressing}
            targetSizeDisabled={format === "image/png"}
          />

          {mode === "target-size" && (
            <TargetSize
              value={targetSize}
              unit={targetUnit}
              onValueChange={handleTargetSizeChange}
              onUnitChange={handleTargetUnitChange}
              disabled={isCompressing}
            />
          )}

          <PreviewCard
            file={selectedFile}
          />

          <CompressionOptions
            mode={mode}
            quality={quality}
            onQualityChange={handleQualityChange}
            format={format}
            onFormatChange={handleFormatChange}
            disabled={isCompressing}
          />

          <CompressButton
            onClick={handleCompress}
            loading={isCompressing}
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

      {selectedFile && compressedFile && (
        <div
          className={`mt-8 rounded-2xl border p-6 ${
            wasReduced
              ? "border-green-200 bg-green-50"
              : "border-amber-200 bg-amber-50"
          }`}
        >
          <DownloadButton
            file={compressedFile}
          />

          <h3
            className={`text-xl font-semibold ${
              wasReduced ? "text-green-700" : "text-amber-900"
            }`}
          >
            {wasReduced
              ? "Compression successful"
              : "Image processing completed"}
          </h3>

          <p className="mt-3">
            Original Size:{" "}
            {(
              selectedFile.size / 1024
            ).toFixed(2)}{" "}
            KB
          </p>

          <p>
            Compressed Size:{" "}
            {(
              compressedFile.size / 1024
            ).toFixed(2)}{" "}
            KB
          </p>

          <p
            className={`mt-2 font-medium ${
              wasReduced ? "text-green-700" : "text-amber-900"
            }`}
          >
            {wasReduced
              ? `Saved ${sizeChangePercentage.toFixed(1)}%`
              : `Output is ${sizeChangePercentage.toFixed(1)}% larger. Try JPEG or WebP, lower quality, or a larger target size.`}
          </p>
        </div>
      )}
    </section>
  );
}
