"use client";

import { useCallback, useState } from "react";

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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [crop, setCrop] = useState<CropRect | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [error, setError] = useState("");

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setCroppedFile(null);
    setCrop(null);
    setError("");
  }, []);

  const handleCropChange = useCallback((nextCrop: CropRect) => {
    setCrop(nextCrop);
  }, []);

  const handleCrop = async () => {
    if (!selectedFile || !crop) {
      setError("Please select an image and adjust the crop area.");
      return;
    }

    try {
      setIsCropping(true);
      setError("");
      setCroppedFile(null);

      const result = await cropImage(selectedFile, crop);

      setCroppedFile(result);
    } catch (cropError) {
      console.error("Image crop failed:", cropError);

      setError(
        cropError instanceof Error
          ? cropError.message
          : "Unable to crop the image.",
      );
    } finally {
      setIsCropping(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <UploadZone onSelectFile={handleFileSelect} />

        {selectedFile && (
          <>
            <CropArea
              file={selectedFile}
              onCropChange={handleCropChange}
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