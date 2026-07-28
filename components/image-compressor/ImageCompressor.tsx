"use client";


import CompressionOptions from "./CompressionOptions";
import { useState } from "react";
import { compressImage } from "@/lib/image/compress-image";
import CompressButton from "./CompressButton";
import CompressionMode from "./CompressionMode";
import TargetSize from "./TargetSize";
import {
  DownloadButton,
  PreviewCard,
  UploadZone,
} from "@/components/shared/image";

export default function ImageCompressor() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(80);
  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [error, setError] = useState("");
  const [format, setFormat] = useState<
    "image/jpeg" | "image/png" | "image/webp"
  >("image/jpeg");
  const [mode, setMode] = useState<
    "target-size" | "quality"
    >("target-size");

  const [targetSize, setTargetSize] = useState(500);
  const [targetUnit, setTargetUnit] = useState<"KB" | "MB">("KB");

  function handleFileSelect(file: File) {
    setSelectedFile(file);
  }
async function handleCompress() {
  if (!selectedFile) return;

  try {
    setError("");
    setIsCompressing(true);

    const result = await compressImage(selectedFile, {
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
});

    setCompressedFile(result);
  } catch {
    setError("Failed to compress image.");
  } finally {
    setIsCompressing(false);
  }
}
  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <UploadZone onSelectFile={handleFileSelect} />
      
      {selectedFile && (
        <CompressionMode
          mode={mode}
          onModeChange={setMode}
  />
)}

      {selectedFile && mode === "target-size" && (
        <TargetSize
          value={targetSize}
          unit={targetUnit}
          onValueChange={setTargetSize}
          onUnitChange={setTargetUnit}
  />
)}
     {selectedFile && <PreviewCard file={selectedFile} />}
     {selectedFile && (
        <CompressionOptions
  mode={mode}
  quality={quality}
  onQualityChange={setQuality}
  format={format}
  onFormatChange={setFormat}
/>

)}
{selectedFile && (
  <CompressButton
    onClick={handleCompress}
    loading={isCompressing}
  />
)}
{compressedFile && (
  <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-6">
    {compressedFile && (
  <DownloadButton file={compressedFile} />
)}
    <h3 className="text-xl font-semibold text-green-700">
      Compression Successful ✅
    </h3>

    <p className="mt-3">
      Original Size: {(selectedFile!.size / 1024).toFixed(2)} KB
    </p>

    <p>
      Compressed Size: {(compressedFile.size / 1024).toFixed(2)} KB
    </p>

    <p className="mt-2 font-medium text-green-700">
      Saved{" "}
      {(
        ((selectedFile!.size - compressedFile.size) /
          selectedFile!.size) *
        100
      ).toFixed(1)}
      %
    </p>
  </div>
  
)}
    </section>
  );
}