"use client";

import { useEffect } from "react";
import Link from "next/link";

type TextCaseConverterErrorProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function TextCaseConverterError({
  error,
  reset,
}: TextCaseConverterErrorProps) {
  useEffect(() => {
    console.error(
      "Text Case Converter route error:",
      {
        message: error.message,
        digest: error.digest,
      },
    );
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center bg-gray-50 px-4 py-16 sm:px-6 lg:px-8">
      <section
        role="alert"
        aria-labelledby="text-case-converter-error-heading"
        className="mx-auto w-full max-w-2xl rounded-3xl border border-red-200 bg-white p-6 text-center shadow-sm sm:p-10"
      >
        <span
          aria-hidden="true"
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl"
        >
          ⚠️
        </span>

        <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-red-600">
          Text Case Converter unavailable
        </p>

        <h1
          id="text-case-converter-error-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl"
        >
          Something went wrong while loading this tool
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-600 sm:text-base">
          AM Converter Tools could not finish rendering the Text Case
          Converter. This may be a temporary browser or application
          issue.
        </p>

        {error.digest && (
          <p className="mt-3 text-xs text-gray-500">
            Error reference:{" "}
            <span className="font-mono">
              {error.digest}
            </span>
          </p>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path
                d="M20 11A8 8 0 1 0 18.2 16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              <path
                d="M20 5V11H14"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            Try again
          </button>

          <Link
            href="/text-tools"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Back to text tools
          </Link>
        </div>

        <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4 text-left">
          <h2 className="text-sm font-semibold text-gray-900">
            Before trying again
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            Reload the page and confirm that JavaScript is enabled.
            Clipboard buttons may also require localhost or a secure
            HTTPS connection.
          </p>
        </div>
      </section>
    </main>
  );
}
