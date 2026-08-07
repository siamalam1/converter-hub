"use client";

import {
  useCallback,
  useState,
  type ChangeEvent,
} from "react";

import { DownloadButton } from "@/components/shared/image";
import {
  generateBarcode,
  type GenerateBarcodeResult,
} from "@/lib/barcode/generate-barcode";

import BarcodeOptions, {
  type BarcodeFormat,
} from "./BarcodeOptions";
import GenerateBarcodeButton from "./GenerateBarcodeButton";

const MAX_VALUE_LENGTH = 200;

function formatFileSize(sizeInBytes: number): string {
  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  if (sizeInBytes < 1024 * 1024) {
    return `${(sizeInBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeInBytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFormatLabel(format: BarcodeFormat): string {
  switch (format) {
    case "CODE128":
      return "Code 128";

    case "CODE39":
      return "Code 39";

    case "EAN13":
      return "EAN-13";

    case "EAN8":
      return "EAN-8";

    case "UPC":
      return "UPC-A";

    case "ITF14":
      return "ITF-14";

    case "MSI":
      return "MSI";

    case "pharmacode":
      return "Pharmacode";

    default:
      return format;
  }
}

function getExampleValue(format: BarcodeFormat): string {
  switch (format) {
    case "CODE39":
      return "PRODUCT-123";

    case "EAN13":
      return "5901234123457";

    case "EAN8":
      return "96385074";

    case "UPC":
      return "123456789012";

    case "ITF14":
      return "10012345000017";

    case "MSI":
      return "123456789";

    case "pharmacode":
      return "12345";

    case "CODE128":
    default:
      return "ORDER-2026-001";
  }
}

export default function BarcodeGenerator() {
  const [value, setValue] = useState("");
  const [fileName, setFileName] = useState(
    "am-converter-tools-barcode",
  );

  const [format, setFormat] =
    useState<BarcodeFormat>("CODE128");

  const [barWidth, setBarWidth] = useState(2);
  const [height, setHeight] = useState(100);
  const [margin, setMargin] = useState(10);
  const [displayValue, setDisplayValue] = useState(true);

  const [foregroundColor, setForegroundColor] =
    useState("#000000");

  const [backgroundColor, setBackgroundColor] =
    useState("#FFFFFF");

  const [generationResult, setGenerationResult] =
    useState<GenerateBarcodeResult | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const resetResult = useCallback(() => {
    setGenerationResult(null);
    setError("");
  }, []);

  const handleValueChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setValue(event.target.value);
    resetResult();
  };

  const handleFileNameChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setFileName(event.target.value);
    resetResult();
  };

  const handleFormatChange = useCallback(
    (nextFormat: BarcodeFormat) => {
      setFormat(nextFormat);
      setValue("");
      resetResult();
    },
    [resetResult],
  );

  const handleBarWidthChange = useCallback(
    (nextWidth: number) => {
      setBarWidth(nextWidth);
      resetResult();
    },
    [resetResult],
  );

  const handleHeightChange = useCallback(
    (nextHeight: number) => {
      setHeight(nextHeight);
      resetResult();
    },
    [resetResult],
  );

  const handleMarginChange = useCallback(
    (nextMargin: number) => {
      setMargin(nextMargin);
      resetResult();
    },
    [resetResult],
  );

  const handleDisplayValueChange = useCallback(
    (enabled: boolean) => {
      setDisplayValue(enabled);
      resetResult();
    },
    [resetResult],
  );

  const handleForegroundColorChange = useCallback(
    (nextColor: string) => {
      setForegroundColor(nextColor);
      resetResult();
    },
    [resetResult],
  );

  const handleBackgroundColorChange = useCallback(
    (nextColor: string) => {
      setBackgroundColor(nextColor);
      resetResult();
    },
    [resetResult],
  );

  const handleGenerate = async () => {
    if (!value.trim()) {
      setError("Please enter a value to encode in the barcode.");
      return;
    }

    try {
      setIsGenerating(true);
      setGenerationResult(null);
      setError("");

      const result = await generateBarcode({
        value,
        format,
        barWidth,
        height,
        margin,
        displayValue,
        foregroundColor,
        backgroundColor,
        fileName,
      });

      setGenerationResult(result);
    } catch (generationError) {
      console.error(
        "Barcode generation failed:",
        generationError,
      );

      setError(
        generationError instanceof Error
          ? generationError.message
          : "Unable to generate the barcode.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    setValue("");
    setFileName("am-converter-tools-barcode");
    setGenerationResult(null);
    setError("");
  };

  const remainingCharacters =
    MAX_VALUE_LENGTH - value.length;

  const isValueTooLong = remainingCharacters < 0;

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <section
          aria-labelledby="barcode-value-heading"
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div>
            <h2
              id="barcode-value-heading"
              className="text-lg font-semibold text-gray-900"
            >
              Barcode value
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Enter the text or numeric value that should be encoded in
              the selected barcode format.
            </p>
          </div>

          <div className="mt-5">
            <label
              htmlFor="barcode-value"
              className="text-sm font-semibold text-gray-900"
            >
              Value
            </label>

            <input
              id="barcode-value"
              type="text"
              value={value}
              onChange={handleValueChange}
              disabled={isGenerating}
              maxLength={MAX_VALUE_LENGTH + 20}
              placeholder={getExampleValue(format)}
              autoComplete="off"
              spellCheck={false}
              className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-gray-500">
                Selected format: {getFormatLabel(format)}
              </p>

              <p
                className={`text-xs font-medium ${
                  isValueTooLong
                    ? "text-red-600"
                    : remainingCharacters <= 20
                      ? "text-amber-700"
                      : "text-gray-500"
                }`}
              >
                {isValueTooLong
                  ? `${Math.abs(remainingCharacters)} characters over the limit`
                  : `${remainingCharacters} characters remaining`}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="barcode-output-file-name"
              className="text-sm font-semibold text-gray-900"
            >
              Download file name
            </label>

            <div className="mt-2 flex overflow-hidden rounded-xl border border-gray-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <input
                id="barcode-output-file-name"
                type="text"
                value={fileName}
                onChange={handleFileNameChange}
                disabled={isGenerating}
                maxLength={100}
                placeholder="am-converter-tools-barcode"
                className="min-h-11 min-w-0 flex-1 border-0 bg-transparent px-4 py-2 text-sm text-gray-900 outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
              />

              <span className="flex items-center border-l border-gray-300 bg-gray-50 px-4 text-sm font-medium text-gray-600">
                .png
              </span>
            </div>
          </div>
        </section>

        <BarcodeOptions
          format={format}
          barWidth={barWidth}
          height={height}
          margin={margin}
          displayValue={displayValue}
          foregroundColor={foregroundColor}
          backgroundColor={backgroundColor}
          onFormatChange={handleFormatChange}
          onBarWidthChange={handleBarWidthChange}
          onHeightChange={handleHeightChange}
          onMarginChange={handleMarginChange}
          onDisplayValueChange={handleDisplayValueChange}
          onForegroundColorChange={
            handleForegroundColorChange
          }
          onBackgroundColorChange={
            handleBackgroundColorChange
          }
          disabled={isGenerating}
        />

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <GenerateBarcodeButton
            onClick={handleGenerate}
            disabled={
              !value.trim() ||
              isValueTooLong
            }
            isLoading={isGenerating}
          />

          <button
            type="button"
            onClick={handleClear}
            disabled={isGenerating}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {generationResult && (
          <section
            aria-labelledby="barcode-result-heading"
            className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm sm:p-6"
          >
            <div>
              <h2
                id="barcode-result-heading"
                className="text-lg font-semibold text-green-900"
              >
                Barcode generated successfully ✅
              </h2>

              <p className="mt-1 text-sm leading-6 text-green-800">
                Verify the preview with a compatible barcode scanner,
                then download the PNG image.
              </p>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)]">
              <div className="order-2 space-y-5 lg:order-1">
                <div className="rounded-xl border border-green-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-gray-900">
                    Barcode details
                  </h3>

                  <dl className="mt-3 space-y-3 text-sm">
                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        Output file
                      </dt>

                      <dd className="max-w-full break-all font-semibold text-gray-900">
                        {generationResult.file.name}
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        File size
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {formatFileSize(
                          generationResult.file.size,
                        )}
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        Format
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {getFormatLabel(
                          generationResult.format,
                        )}
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        Image dimensions
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {generationResult.width} ×{" "}
                        {generationResult.height} px
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        Bar width
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {generationResult.barWidth} px
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        Outer margin
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {generationResult.margin} px
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        Text label
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {generationResult.displayValue
                          ? "Visible"
                          : "Hidden"}
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-gray-600">
                        Encoded value
                      </dt>

                      <dd className="max-w-full break-all font-semibold text-gray-900">
                        {generationResult.value}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex">
                  <DownloadButton file={generationResult.file} />
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <div className="rounded-2xl border border-green-200 bg-white p-4 shadow-sm">
                  <div className="flex min-h-64 items-center justify-center overflow-auto rounded-xl border border-gray-200 bg-white p-4">
                    {/* Native img is used because the preview is a generated data URL. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={generationResult.dataUrl}
                      alt={`${getFormatLabel(generationResult.format)} barcode preview`}
                      width={generationResult.width}
                      height={generationResult.height}
                      className="max-w-full object-contain"
                    />
                  </div>

                  <p className="mt-3 text-center text-xs text-gray-500">
                    Scan this preview before downloading.
                  </p>
                </div>
              </div>
            </div>

            {generationResult.warnings.length > 0 && (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h3 className="text-sm font-semibold text-amber-900">
                  Scanning notices
                </h3>

                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-amber-900">
                  {generationResult.warnings.map(
                    (warning, index) => (
                      <li key={`${warning}-${index}`}>
                        {warning}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            )}
          </section>
        )}
      </div>
    </section>
  );
}
