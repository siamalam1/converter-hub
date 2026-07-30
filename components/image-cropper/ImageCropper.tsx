"use client";

import { useCallback, useRef, useState } from "react";

import {
  DownloadButton,
  ResultCard,
  UploadZone,
} from "@/components/shared/image";

import { cropImage } from "@/lib/image/crop-image";

import CropArea from "./CropArea";
import CropButton from "./CropButton";
import type { CropRect } from "./CropBox";

export default function ImageCropper() {
  const operationIdRef = useRef(0);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [crop, setCrop] = useState<CropRect | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [error, setError] = useState("");

  const handleFileSelect = useCallback((file: File) => {
    operationIdRef.current += 1;
    setSelectedFile(file);
    setCroppedFile(null);
    setCrop(null);
    setError("");
    setIsCropping(false);
  }, []);

  const handleCropChange = useCallback((nextCrop: CropRect) => {
    operationIdRef.current += 1;
    setCrop(nextCrop);
    setCroppedFile(null);
    setError("");
  }, []);

  const handleCrop = async () => {
    if (!selectedFile || !crop) {
      setError("Please select an image and adjust the crop area.");
      return;
    }

    const requestId = operationIdRef.current + 1;
    operationIdRef.current = requestId;

    try {
      setIsCropping(true);
      setError("");
      setCroppedFile(null);

      const result = await cropImage(selectedFile, crop);

      if (operationIdRef.current !== requestId) {
        return;
      }

      setCroppedFile(result);
    } catch (cropError) {
      if (operationIdRef.current !== requestId) {
        return;
      }

      setError(
        cropError instanceof Error
          ? cropError.message
          : "Unable to crop the image.",
      );
    } finally {
      if (operationIdRef.current === requestId) {
        setIsCropping(false);
      }
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <UploadZone
          onSelectFile={handleFileSelect}
          disabled={isCropping}
        />

        {selectedFile && (
          <>
            <CropArea
              key={`${selectedFile.name}-${selectedFile.size}-${selectedFile.lastModified}`}
              file={selectedFile}
              onCropChange={handleCropChange}
              disabled={isCropping}
            />

            <div className="flex justify-center">
              <CropButton
                onClick={handleCrop}
                disabled={!crop || isCropping}
                isLoading={isCropping}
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

        {selectedFile && croppedFile && (
          <>
            <ResultCard
              originalFile={selectedFile}
              processedFile={croppedFile}
              title="Image Cropped Successfully ✅"
            />

            <div className="flex justify-center">
              <DownloadButton file={croppedFile} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
