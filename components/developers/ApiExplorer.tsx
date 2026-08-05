"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { fileConverterCategories } from "@/data/file-converter-catalog";

type OperationsPayload = {
  outputFormats?: string[];
  error?: string;
  supported?: boolean;
  installed?: boolean;
  engine?: string | null;
};

type Language =
  | "curl"
  | "javascript"
  | "python";

export default function ApiExplorer() {
  const [category, setCategory] =
    useState("image");
  const [inputFormat, setInputFormat] =
    useState("png");
  const [outputs, setOutputs] =
    useState<string[]>([]);
  const [outputFormat, setOutputFormat] =
    useState("");
  const [language, setLanguage] =
    useState<Language>("curl");
  const [error, setError] =
    useState<string | null>(null);

  const selectedCategory =
    fileConverterCategories.find(
      (item) => item.slug === category,
    ) ?? fileConverterCategories[0];

  useEffect(() => {
    const controller = new AbortController();

    async function loadOutputs() {
      setError(null);

      try {
        const response = await fetch(
          `/api/file-converter/operations?category=${encodeURIComponent(
            category,
          )}&input=${encodeURIComponent(
            inputFormat,
          )}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        const payload =
          (await response.json()) as OperationsPayload;

        if (!response.ok) {
          throw new Error(
            payload.error ||
              "Output formats are unavailable.",
          );
        }

        const nextOutputs =
          payload.outputFormats ?? [];

        if (payload.installed === false) {
          throw new Error(
            `The ${payload.engine ?? "required"} engine is not installed.`,
          );
        }

        if (payload.supported === false) {
          throw new Error(
            "This catalog input is not readable by the installed self-hosted engine yet.",
          );
        }

        setOutputs(nextOutputs);
        setOutputFormat(
          nextOutputs[0] ?? "",
        );
      } catch (loadError) {
        if (
          loadError instanceof DOMException &&
          loadError.name === "AbortError"
        ) {
          return;
        }

        setOutputs([]);
        setOutputFormat("");
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Output formats are unavailable.",
        );
      }
    }

    void loadOutputs();
    return () => controller.abort();
  }, [category, inputFormat]);

  const snippets = useMemo(
    () => ({
      curl: `curl -X POST "https://your-domain.com/api/file-converter/jobs" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -F "category=${category}" \\
  -F "inputFormat=${inputFormat}" \\
  -F "outputFormat=${outputFormat || "OUTPUT_FORMAT"}" \\
  -F "file=@input.${inputFormat}"`,
      javascript: `const body = new FormData();
body.append("category", "${category}");
body.append("inputFormat", "${inputFormat}");
body.append("outputFormat", "${outputFormat || "OUTPUT_FORMAT"}");
body.append("file", file);

const response = await fetch(
  "https://your-domain.com/api/file-converter/jobs",
  {
    method: "POST",
    headers: { Authorization: "Bearer YOUR_API_KEY" },
    body,
  },
);
const job = await response.json();`,
      python: `import requests

with open("input.${inputFormat}", "rb") as source:
    response = requests.post(
        "https://your-domain.com/api/file-converter/jobs",
        headers={"Authorization": "Bearer YOUR_API_KEY"},
        data={
            "category": "${category}",
            "inputFormat": "${inputFormat}",
            "outputFormat": "${outputFormat || "OUTPUT_FORMAT"}",
        },
        files={"file": source},
    )
response.raise_for_status()
print(response.json())`,
    }),
    [category, inputFormat, outputFormat],
  );

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-700">
            Interactive request builder
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">
            Build an API conversion
          </h2>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
          Bearer authentication
        </span>
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-3">
        <label className="text-sm font-bold text-slate-700">
          Category
          <select
            value={category}
            onChange={(event) => {
              const nextCategory =
                fileConverterCategories.find(
                  (item) =>
                    item.slug ===
                    event.target.value,
                )!;
              setCategory(nextCategory.slug);
              setInputFormat(
                nextCategory.formats[0]
                  .extension,
              );
            }}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950"
          >
            {fileConverterCategories.map(
              (item) => (
                <option
                  key={item.slug}
                  value={item.slug}
                >
                  {item.name}
                </option>
              ),
            )}
          </select>
        </label>

        <label className="text-sm font-bold text-slate-700">
          Input format
          <select
            value={inputFormat}
            onChange={(event) =>
              setInputFormat(event.target.value)
            }
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-slate-950"
          >
            {selectedCategory.formats.map(
              (format) => (
                <option
                  key={format.extension}
                  value={format.extension}
                >
                  {format.label}
                </option>
              ),
            )}
          </select>
        </label>

        <label className="text-sm font-bold text-slate-700">
          Output format
          <select
            value={outputFormat}
            onChange={(event) =>
              setOutputFormat(event.target.value)
            }
            disabled={!outputs.length}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-slate-950 disabled:bg-slate-100"
          >
            {outputs.length ? (
              outputs.map((format) => (
                <option
                  key={format}
                  value={format}
                >
                  {format.toUpperCase()}
                </option>
              ))
            ) : (
              <option>No output available</option>
            )}
          </select>
        </label>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">
          {error}
        </p>
      ) : null}

      <div className="mt-8 overflow-hidden rounded-2xl bg-slate-950">
        <div className="flex flex-wrap gap-1 border-b border-white/10 p-2">
          {(
            [
              "curl",
              "javascript",
              "python",
            ] as Language[]
          ).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setLanguage(item)}
              className={`rounded-lg px-3 py-2 text-xs font-bold capitalize ${
                language === item
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <pre className="overflow-x-auto p-5 text-sm leading-7 text-blue-100">
          <code>{snippets[language]}</code>
        </pre>
      </div>
    </section>
  );
}
