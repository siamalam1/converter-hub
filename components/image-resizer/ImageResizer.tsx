"use client";

import { ResultCard } from "@/components/shared/image";
import { resizeImage } from "@/lib/image/resize-image";
import { useState } from "react";
import UploadZone from "./UploadZone";
import PreviewCard from "./PreviewCard";
import ResizeOptions from "./ResizeOptions";
import ResizeButton from "./ResizeButton";
import DownloadButton from "./DownloadButton";

export default function ImageResizer() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resizedFile, setResizedFile] = useState<File | null>(null);

  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);

  const [lockAspectRatio, setLockAspectRatio] =
    useState(true);
  const [format, setFormat] = useState<
  "image/jpeg" | "image/png" | "image/webp"
>("image/jpeg");
  const [isResizing, setIsResizing] = useState(false);
  const [originalWidth, setOriginalWidth] = useState(0);
  const [originalHeight, setOriginalHeight] = useState(0);
  

  function handleFileSelect(file: File) {
  setSelectedFile(file);
  setResizedFile(null);

  const image = new Image();

  image.onload = () => {
    setOriginalWidth(image.width);
    setOriginalHeight(image.height);

    setWidth(image.width);
    setHeight(image.height);

    URL.revokeObjectURL(image.src);
  };

  image.src = URL.createObjectURL(file);
}

  async function handleResize() {
  if (!selectedFile) return;

  try {
    setIsResizing(true);

    const result = await resizeImage(selectedFile, {
      width,
      height,
      format,
    });

    setResizedFile(result);
  } catch (error) {
    console.error(error);
    alert("Failed to resize image.");
  } finally {
    setIsResizing(false);
  }
}
  function handleWidthChange(value: number) {
  setWidth(value);

  if (
    lockAspectRatio &&
    originalWidth &&
    originalHeight
  ) {
    const ratio = originalHeight / originalWidth;

    setHeight(Math.round(value * ratio));
  }
}

function handleHeightChange(value: number) {
  setHeight(value);

  if (
    lockAspectRatio &&
    originalWidth &&
    originalHeight
  ) {
    const ratio = originalWidth / originalHeight;

    setWidth(Math.round(value * ratio));
  }
}
  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <UploadZone onSelectFile={handleFileSelect} />

      {selectedFile && (
        <>
          <PreviewCard file={selectedFile} />

          <ResizeOptions
            width={width}
            height={height}
            lockAspectRatio={lockAspectRatio}
            format={format}
            onWidthChange={handleWidthChange}
            onHeightChange={handleHeightChange}
            onLockAspectRatioChange={
              setLockAspectRatio
            }
            onFormatChange={setFormat}
          />

          <ResizeButton
            loading={isResizing}
            onClick={handleResize}
          />
        </>
      )}

      {resizedFile && (
  <>
    <ResultCard
      originalFile={selectedFile!}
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