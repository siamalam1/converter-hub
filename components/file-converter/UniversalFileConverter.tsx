"use client";

import {
  useRef,
  useState,
} from "react";

import { fileConverterCategories } from "@/data/file-converter-catalog";
import FileConverter from "@/components/file-converter/FileConverter";

type DetectedFormat = {
  category: (typeof fileConverterCategories)[number];
  format: (typeof fileConverterCategories)[number]["formats"][number];
};

const catalogFormats =
  fileConverterCategories
    .flatMap((category) =>
      category.formats.map((format) => ({
        category,
        format,
      })),
    )
    .sort(
      (first, second) =>
        second.format.extension.length -
        first.format.extension.length,
    );

function detectFormat(
  filename: string,
): DetectedFormat | null {
  const normalized = filename.toLowerCase();

  return (
    catalogFormats.find(({ format }) =>
      normalized.endsWith(
        `.${format.extension}`,
      ),
    ) ?? null
  );
}

export default function UniversalFileConverter() {
  const inputRef =
    useRef<HTMLInputElement>(null);
  const [file, setFile] =
    useState<File | null>(null);
  const [detected, setDetected] =
    useState<DetectedFormat | null>(null);
  const [error, setError] =
    useState<string | null>(null);
  const [isDragging, setIsDragging] =
    useState(false);

  function chooseFile(selected: File | null) {
    setError(null);

    if (!selected) {
      setFile(null);
      setDetected(null);
      return;
    }

    if (selected.size < 1) {
      setError("Choose a non-empty file.");
      return;
    }

    const match = detectFormat(selected.name);

    if (!match) {
      setError(
        "This filename extension is not in the AM Converter Tools format catalog yet.",
      );
      setFile(null);
      setDetected(null);
      return;
    }

    setFile(selected);
    setDetected(match);
  }

  function reset() {
    setFile(null);
    setDetected(null);
    setError(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  if (file && detected) {
    return (
      <FileConverter
        key={`${file.name}-${file.size}-${file.lastModified}`}
        category={detected.category.slug}
        categoryName={detected.category.name}
        inputFormat={
          detected.format.extension
        }
        inputLabel={detected.format.label}
        initialFile={file}
        showFilePicker={false}
        onReset={reset}
      />
    );
  }

  return (
    <section
      aria-labelledby="universal-converter-heading"
      className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-2xl shadow-blue-950/10 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-700">
            Universal converter
          </p>
          <h2
            id="universal-converter-heading"
            className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl"
          >
            Convert a file in one workspace
          </h2>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
          Self-hosted
        </span>
      </div>

      <input
        ref={inputRef}
        id="universal-file-input"
        type="file"
        className="sr-only"
        onChange={(event) =>
          chooseFile(
            event.target.files?.[0] ?? null,
          )
        }
      />

      <label
        htmlFor="universal-file-input"
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) =>
          event.preventDefault()
        }
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          chooseFile(
            event.dataTransfer.files[0] ?? null,
          );
        }}
        className={`mt-7 flex cursor-pointer flex-col items-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition ${
          isDragging
            ? "border-blue-600 bg-blue-50"
            : "border-slate-300 bg-slate-50 hover:border-blue-500 hover:bg-blue-50/60"
        }`}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-black text-white">
          +
        </span>
        <span className="mt-5 text-lg font-bold text-slate-950">
          Choose a file or drop it here
        </span>
        <span className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
          AM Converter Tools detects the input format, shows only available outputs,
          and keeps the complete workflow on this page.
        </span>
      </label>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {fileConverterCategories.map(
          (category) => (
            <span
              key={category.slug}
              className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600"
            >
              {category.name}
            </span>
          ),
        )}
      </div>
    </section>
  );
}
