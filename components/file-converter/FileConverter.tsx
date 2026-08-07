"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  ConversionDownload,
  ConversionJobStatus,
} from "@/lib/file-converter/types";
import { ensureWebSession } from "@/lib/client-session";

type FileConverterProps = {
  category: string;
  categoryName: string;
  inputFormat: string;
  inputLabel: string;
  initialFile?: File | null;
  showFilePicker?: boolean;
  onReset?: () => void;
};

type ConverterPhase =
  | "idle"
  | "creating"
  | "uploading"
  | "processing"
  | "finished"
  | "error";

type ApiError = {
  error?: string;
};

type OperationsResponse = ApiError & {
  outputFormats?: string[];
  engine?: string | null;
  installed?: boolean;
  supported?: boolean;
};

type CreateJobResponse = ApiError & {
  token?: string;
};

type JobResponse = ApiError & {
  status?: ConversionJobStatus;
  downloads?: ConversionDownload[];
  error?: string | null;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(1)} MB`;
}

async function readJson<T>(
  response: Response,
): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

export default function FileConverter({
  category,
  categoryName,
  inputFormat,
  inputLabel,
  initialFile = null,
  showFilePicker = true,
  onReset,
}: FileConverterProps) {
  const fileInputRef =
    useRef<HTMLInputElement>(null);
  const [outputFormats, setOutputFormats] =
    useState<string[]>([]);
  const [outputFormat, setOutputFormat] =
    useState("");
  const [file, setFile] =
    useState<File | null>(initialFile);
  const [phase, setPhase] =
    useState<ConverterPhase>("idle");
  const [token, setToken] =
    useState<string | null>(null);
  const [downloads, setDownloads] =
    useState<ConversionDownload[]>([]);
  const [error, setError] =
    useState<string | null>(null);
  const [
    operationsLoading,
    setOperationsLoading,
  ] = useState(true);

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadOutputFormats() {
      setOperationsLoading(true);
      setError(null);

      try {
        await ensureWebSession();
        const response = await fetch(
          `/api/file-converter/operations?category=${encodeURIComponent(
            category,
          )}&input=${encodeURIComponent(
            inputFormat,
          )}`,
          {
            signal: controller.signal,
            cache: "no-store",
          },
        );
        const payload =
          await readJson<OperationsResponse>(
            response,
          );

        if (!response.ok) {
          throw new Error(
            payload.error ||
              "Output formats could not be loaded.",
          );
        }

        const formats =
          payload.outputFormats ?? [];

        setOutputFormats(formats);
        setOutputFormat(
          formats.at(0) ?? "",
        );

        if (
          payload.installed === false
        ) {
          setError(
            `The required local ${payload.engine ?? "conversion"} engine is not installed on this server.`,
          );
        } else if (
          payload.supported === false
        ) {
          setError(
            "This proprietary or legacy input format is not supported by the installed self-hosted engines.",
          );
        }
      } catch (loadError) {
        if (
          loadError instanceof DOMException &&
          loadError.name === "AbortError"
        ) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Output formats could not be loaded.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setOperationsLoading(false);
        }
      }
    }

    void loadOutputFormats();

    return () => controller.abort();
  }, [category, inputFormat]);

  useEffect(() => {
    if (
      phase !== "processing" ||
      !token
    ) {
      return;
    }

    let cancelled = false;
    let timeoutId:
      | ReturnType<typeof setTimeout>
      | undefined;

    async function pollJob() {
      try {
        const response = await fetch(
          `/api/file-converter/jobs/${encodeURIComponent(
            token as string,
          )}`,
          { cache: "no-store" },
        );
        const payload =
          await readJson<JobResponse>(
            response,
          );

        if (!response.ok) {
          throw new Error(
            payload.error ||
              "Conversion status is unavailable.",
          );
        }

        if (cancelled) {
          return;
        }

        if (payload.status === "finished") {
          setDownloads(
            payload.downloads ?? [],
          );
          setPhase("finished");
          return;
        }

        if (payload.status === "error") {
          throw new Error(
            payload.error ||
              "The file could not be converted.",
          );
        }

        timeoutId = setTimeout(
          pollJob,
          2_500,
        );
      } catch (pollError) {
        if (cancelled) {
          return;
        }

        setError(
          pollError instanceof Error
            ? pollError.message
            : "Conversion status is unavailable.",
        );
        setPhase("error");
      }
    }

    void pollJob();

    return () => {
      cancelled = true;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [phase, token]);

  function selectFile(
    selectedFile: File | null,
  ) {
    setError(null);
    setDownloads([]);
    setToken(null);
    setPhase("idle");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (
      selectedFile.size < 1
    ) {
      setFile(null);
      setError(
        "Choose a non-empty file.",
      );
      return;
    }

    const expectedSuffix =
      `.${inputFormat}`.toLowerCase();

    if (
      !selectedFile.name
        .toLowerCase()
        .endsWith(expectedSuffix)
    ) {
      setFile(null);
      setError(
        `Choose a ${expectedSuffix} file.`,
      );
      return;
    }

    setFile(selectedFile);
  }

  async function startConversion() {
    if (
      !file ||
      !outputFormat ||
      phase === "creating" ||
      phase === "uploading" ||
      phase === "processing"
    ) {
      return;
    }

    setError(null);
    setDownloads([]);
    setPhase("uploading");

    try {
      await ensureWebSession();
      const uploadBody = new FormData();

      uploadBody.append(
        "category",
        category,
      );
      uploadBody.append(
        "inputFormat",
        inputFormat,
      );
      uploadBody.append(
        "outputFormat",
        outputFormat,
      );
      // The file is intentionally the final multipart field.
      uploadBody.append("file", file);

      const jobResponse = await fetch(
        "/api/file-converter/jobs",
        {
          method: "POST",
          body: uploadBody,
        },
      );
      const job =
        await readJson<CreateJobResponse>(
          jobResponse,
        );

      if (
        !jobResponse.ok ||
        !job.token
      ) {
        throw new Error(
          job.error ||
            "The conversion job could not be created.",
        );
      }

      setToken(job.token);
      setPhase("processing");
    } catch (conversionError) {
      setError(
        conversionError instanceof Error
          ? conversionError.message
          : "The conversion could not be started.",
      );
      setPhase("error");
    }
  }

  function resetConverter() {
    setFile(null);
    setToken(null);
    setDownloads([]);
    setError(null);
    setPhase("idle");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    onReset?.();
  }

  const isBusy =
    phase === "creating" ||
    phase === "uploading" ||
    phase === "processing";

  return (
    <section
      className="rounded-3xl border border-gray-200 bg-white p-6 shadow-lg sm:p-10"
      aria-labelledby="file-converter-heading"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
            {categoryName} converter
          </p>
          <h2
            id="file-converter-heading"
            className="mt-2 text-2xl font-bold text-gray-950 sm:text-3xl"
          >
            Convert {inputLabel} files
          </h2>
        </div>

        <span className="w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800">
          Self-hosted processing
        </span>
      </div>

      <div
        className={`mt-8 grid gap-6 ${
          showFilePicker
            ? "lg:grid-cols-2"
            : "grid-cols-1"
        }`}
      >
        {showFilePicker ? (
          <div>
          <label
            htmlFor="conversion-file"
            className="text-sm font-bold text-gray-800"
          >
            Choose a {inputLabel} file
          </label>
          <input
            ref={fileInputRef}
            id="conversion-file"
            type="file"
            accept={`.${inputFormat}`}
            disabled={isBusy}
            onChange={(event) =>
              selectFile(
                event.target.files?.[0] ??
                  null,
              )
            }
            className="mt-2 block w-full rounded-xl border border-gray-300 bg-gray-50 p-3 text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <p className="mt-2 text-sm text-gray-500">
            No upload-size limit is currently enforced.
          </p>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="output-format"
            className="text-sm font-bold text-gray-800"
          >
            Convert to
          </label>
          <select
            id="output-format"
            value={outputFormat}
            disabled={
              operationsLoading ||
              isBusy ||
              outputFormats.length === 0
            }
            onChange={(event) =>
              setOutputFormat(
                event.target.value,
              )
            }
            className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 font-semibold text-gray-900 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            {operationsLoading ? (
              <option>
                Loading formats…
              </option>
            ) : outputFormats.length ===
              0 ? (
              <option>
                No output formats available
              </option>
            ) : (
              outputFormats.map((format) => (
                <option
                  key={format}
                  value={format}
                >
                  {format.toUpperCase()}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {file ? (
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm">
          <span className="font-semibold text-gray-900">
            {file.name}
          </span>
          <span className="text-gray-600">
            {formatBytes(file.size)}
          </span>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
        >
          {error}
        </div>
      ) : null}

      {isBusy ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900"
        >
          {phase === "creating"
            ? "Preparing the local conversion job…"
            : phase === "uploading"
              ? "Securely uploading your file to this AM Converter Tools server…"
              : "Converting locally… This page will update automatically."}
        </div>
      ) : null}

      {phase === "finished" ? (
        <div
          className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
          aria-live="polite"
        >
          <h3 className="font-bold text-emerald-950">
            Conversion complete
          </h3>
          {downloads.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-3">
              {downloads.map(
                (download) => (
                  <a
                    key={`${download.filename}-${download.url}`}
                    href={download.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-emerald-700 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-800"
                  >
                    Download{" "}
                    {download.filename}
                  </a>
                ),
              )}
            </div>
          ) : (
            <p className="mt-2 text-sm text-emerald-900">
              The local engine did not return a downloadable file.
            </p>
          )}
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() =>
            void startConversion()
          }
          disabled={
            !file ||
            !outputFormat ||
            operationsLoading ||
            isBusy
          }
          className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          Convert to{" "}
          {outputFormat
            ? outputFormat.toUpperCase()
            : "selected format"}
        </button>

        <button
          type="button"
          onClick={resetConverter}
          disabled={isBusy}
          className="rounded-xl border border-gray-300 bg-white px-6 py-3 font-bold text-gray-800 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      <p className="mt-7 text-sm leading-6 text-gray-500">
        Your file is processed by conversion engines installed on this
        AM Converter Tools server. Temporary inputs and results are automatically
        deleted after one hour.
      </p>
    </section>
  );
}
