"use client";

import { useCallback, useRef, useState } from "react";

import {
  DownloadButton,
  ResultCard,
  UploadZone,
} from "@/components/shared/image";
import { convertImage } from "@/lib/image/convert-image";

import ConversionOptions, {
  type ImageOutputFormat,
} from "./ConversionOptions";
import ConvertButton from "./ConvertButton";

export default function ImageConverter() {
  const operationIdRef = useRef(0);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [convertedFile, setConvertedFile] = useState<File | null>(null);

  const [format, setFormat] =
    useState<ImageOutputFormat>("image/webp");

  const [quality, setQuality] = useState(90);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState("");

  const handleFileSelect = useCallback((file: File) => {
    operationIdRef.current += 1;
    setSelectedFile(file);
    setConvertedFile(null);
    setIsConverting(false);
    setError("");
  }, []);

  const handleFormatChange = useCallback(
    (nextFormat: ImageOutputFormat) => {
      operationIdRef.current += 1;
      setFormat(nextFormat);
      setConvertedFile(null);
      setIsConverting(false);
      setError("");
    },
    [],
  );

  const handleQualityChange = useCallback((nextQuality: number) => {
    operationIdRef.current += 1;
    setQuality(nextQuality);
    setConvertedFile(null);
    setIsConverting(false);
    setError("");
  }, []);

  const handleConvert = async () => {
    if (!selectedFile) {
      setError("Please select an image before converting.");
      return;
    }

    const requestId = operationIdRef.current + 1;
    operationIdRef.current = requestId;

    try {
      setIsConverting(true);
      setConvertedFile(null);
      setError("");

      const result = await convertImage(selectedFile, {
        format,
        quality,
      });

      if (operationIdRef.current !== requestId) {
        return;
      }

      setConvertedFile(result);
    } catch (conversionError) {
      if (operationIdRef.current !== requestId) {
        return;
      }

      setError(
        conversionError instanceof Error
          ? conversionError.message
          : "Unable to convert the selected image.",
      );
    } finally {
      if (operationIdRef.current === requestId) {
        setIsConverting(false);
      }
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <UploadZone
          onSelectFile={handleFileSelect}
          disabled={isConverting}
        />

        {selectedFile && (
          <>
            <ConversionOptions
              format={format}
              quality={quality}
              onFormatChange={handleFormatChange}
              onQualityChange={handleQualityChange}
              disabled={isConverting}
            />

            <div className="flex justify-center">
              <ConvertButton
                onClick={handleConvert}
                disabled={isConverting}
                isLoading={isConverting}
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

        {selectedFile && convertedFile && (
          <>
            <ResultCard
              originalFile={selectedFile}
              processedFile={convertedFile}
              title="Image Converted Successfully ✅"
            />

            <div className="flex justify-center">
              <DownloadButton file={convertedFile} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
