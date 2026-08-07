"use client";

import {
  useCallback,
  useState,
  type ChangeEvent,
} from "react";

import { DownloadButton } from "@/components/shared/image";
import {
  generateQrCode,
  type GenerateQrCodeResult,
} from "@/lib/qr/generate-qr-code";

import GenerateQrButton from "./GenerateQrButton";
import QrOptions, {
  type QrErrorCorrectionLevel,
} from "./QrOptions";

const MAX_CONTENT_LENGTH = 4000;

function formatFileSize(sizeInBytes: number): string {
  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  if (sizeInBytes < 1024 * 1024) {
    return `${(sizeInBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeInBytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getCorrectionLabel(
  level: QrErrorCorrectionLevel,
): string {
  switch (level) {
    case "L":
      return "Low";

    case "Q":
      return "Quartile";

    case "H":
      return "High";

    case "M":
    default:
      return "Medium";
  }
}

export default function QrCodeGenerator() {
  const [content, setContent] = useState("");
  const [fileName, setFileName] = useState(
    "am-converter-tools-qr-code",
  );

  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(4);

  const [errorCorrectionLevel, setErrorCorrectionLevel] =
    useState<QrErrorCorrectionLevel>("M");

  const [foregroundColor, setForegroundColor] =
    useState("#000000");

  const [backgroundColor, setBackgroundColor] =
    useState("#FFFFFF");

  const [generationResult, setGenerationResult] =
    useState<GenerateQrCodeResult | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const resetResult = useCallback(() => {
    setGenerationResult(null);
    setError("");
  }, []);

  const handleContentChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    setContent(event.target.value);
    resetResult();
  };

  const handleFileNameChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setFileName(event.target.value);
    resetResult();
  };

  const handleSizeChange = useCallback(
    (nextSize: number) => {
      setSize(nextSize);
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

  const handleErrorCorrectionLevelChange = useCallback(
    (nextLevel: QrErrorCorrectionLevel) => {
      setErrorCorrectionLevel(nextLevel);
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
    if (!content.trim()) {
      setError(
        "Please enter text, a URL, or other content for the QR code.",
      );
      return;
    }

    try {
      setIsGenerating(true);
      setGenerationResult(null);
      setError("");

      const result = await generateQrCode({
        content,
        size,
        margin,
        errorCorrectionLevel,
        foregroundColor,
        backgroundColor,
        fileName,
      });

      setGenerationResult(result);
    } catch (generationError) {
      console.error(
        "QR code generation failed:",
        generationError,
      );

      setError(
        generationError instanceof Error
          ? generationError.message
          : "Unable to generate the QR code.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    setContent("");
    setFileName("am-converter-tools-qr-code");
    setGenerationResult(null);
    setError("");
  };

  const remainingCharacters =
    MAX_CONTENT_LENGTH - content.length;

  const isContentTooLong = remainingCharacters < 0;

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="space-y-8">
        <section
          aria-labelledby="qr-content-heading"
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div>
            <h2
              id="qr-content-heading"
              className="text-lg font-semibold text-gray-900"
            >
              QR code content
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Enter a website URL, plain text, contact detail, email
              address, phone number, or any other content.
            </p>
          </div>

          <div className="mt-5">
            <label
              htmlFor="qr-code-content"
              className="text-sm font-semibold text-gray-900"
            >
              Text or URL
            </label>

            <textarea
              id="qr-code-content"
              value={content}
              onChange={handleContentChange}
              disabled={isGenerating}
              rows={7}
              maxLength={MAX_CONTENT_LENGTH + 200}
              placeholder="https://example.com"
              className="mt-2 min-h-40 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-6 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-gray-500">
                Whitespace at the beginning and end will be removed.
              </p>

              <p
                className={`text-xs font-medium ${
                  isContentTooLong
                    ? "text-red-600"
                    : remainingCharacters <= 200
                      ? "text-amber-700"
                      : "text-gray-500"
                }`}
              >
                {isContentTooLong
                  ? `${Math.abs(remainingCharacters)} characters over the limit`
                  : `${remainingCharacters} characters remaining`}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="qr-output-file-name"
              className="text-sm font-semibold text-gray-900"
            >
              Download file name
            </label>

            <div className="mt-2 flex overflow-hidden rounded-xl border border-gray-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <input
                id="qr-output-file-name"
                type="text"
                value={fileName}
                onChange={handleFileNameChange}
                disabled={isGenerating}
                maxLength={100}
                placeholder="am-converter-tools-qr-code"
                className="min-h-11 min-w-0 flex-1 border-0 bg-transparent px-4 py-2 text-sm text-gray-900 outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
              />

              <span className="flex items-center border-l border-gray-300 bg-gray-50 px-4 text-sm font-medium text-gray-600">
                .png
              </span>
            </div>
          </div>
        </section>

        <QrOptions
          size={size}
          margin={margin}
          errorCorrectionLevel={errorCorrectionLevel}
          foregroundColor={foregroundColor}
          backgroundColor={backgroundColor}
          onSizeChange={handleSizeChange}
          onMarginChange={handleMarginChange}
          onErrorCorrectionLevelChange={
            handleErrorCorrectionLevelChange
          }
          onForegroundColorChange={
            handleForegroundColorChange
          }
          onBackgroundColorChange={
            handleBackgroundColorChange
          }
          disabled={isGenerating}
        />

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <GenerateQrButton
            onClick={handleGenerate}
            disabled={
              !content.trim() ||
              isContentTooLong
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
            aria-labelledby="qr-result-heading"
            className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm sm:p-6"
          >
            <div>
              <h2
                id="qr-result-heading"
                className="text-lg font-semibold text-green-900"
              >
                QR code generated successfully ✅
              </h2>

              <p className="mt-1 text-sm leading-6 text-green-800">
                Scan the preview to verify the content, then download
                the PNG image.
              </p>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
              <div className="order-2 space-y-5 lg:order-1">
                <div className="rounded-xl border border-green-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-gray-900">
                    QR details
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
                        Image dimensions
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {generationResult.size} ×{" "}
                        {generationResult.size} px
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        Error correction
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {getCorrectionLabel(
                          errorCorrectionLevel,
                        )}{" "}
                        ({errorCorrectionLevel})
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-600">
                        Margin
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {generationResult.margin}{" "}
                        {generationResult.margin === 1
                          ? "module"
                          : "modules"}
                      </dd>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-gray-600">
                        Encoded characters
                      </dt>

                      <dd className="font-semibold text-gray-900">
                        {generationResult.content.length}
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
                  <div
                    className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-gray-200"
                    style={{
                      backgroundColor:
                        generationResult.backgroundColor,
                    }}
                  >
                    {/* Native img is used because the QR preview is a generated data URL. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={generationResult.dataUrl}
                      alt="Generated QR code preview"
                      width={generationResult.size}
                      height={generationResult.size}
                      className="h-full w-full object-contain"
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
