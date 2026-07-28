"use client";

import Link from "next/link";
import { useEffect } from "react";

type RemoveDuplicateLinesErrorProps = {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
};

export default function RemoveDuplicateLinesError({
  error,
  reset,
}: RemoveDuplicateLinesErrorProps) {
  useEffect(() => {
    console.error(
      "Remove Duplicate Lines route error:",
      error,
    );
  }, [error]);

  const handleReload = () => {
    window.location.reload();
  };

  const showTechnicalDetails =
    process.env.NODE_ENV === "development";

  return (
    <main className="bg-gray-50">
      <section className="mx-auto flex min-h-[70vh] max-w-4xl items-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full overflow-hidden rounded-3xl border border-red-200 bg-white shadow-sm">
          <div className="border-b border-red-100 bg-red-50 px-6 py-10 text-center sm:px-10">
            <span
              aria-hidden="true"
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-red-200 bg-white text-4xl shadow-sm"
            >
              ⚠️
            </span>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-red-700">
              Tool error
            </p>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Remove Duplicate Lines could not load
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-700 sm:text-base">
              An unexpected error interrupted this tool. Your original file
              remains on your device, and no file was uploaded by this error
              screen.
            </p>
          </div>

          <div className="px-6 py-8 sm:px-10">
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 text-xl"
                >
                  ❌
                </span>

                <div>
                  <p className="text-sm font-semibold text-red-950">
                    The page encountered a runtime error
                  </p>

                  <p className="mt-1 text-sm leading-6 text-red-800">
                    Try rebuilding the current route first. Reload the browser
                    only when retrying does not solve the issue.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                <span aria-hidden="true">
                  🔄
                </span>

                Try again
              </button>

              <button
                type="button"
                onClick={handleReload}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                <span aria-hidden="true">
                  ↻
                </span>

                Reload page
              </button>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Link
                href="/text-tools"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                <span aria-hidden="true">
                  📝
                </span>

                Back to Text Tools
              </Link>

              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                <span aria-hidden="true">
                  🏠
                </span>

                Go to homepage
              </Link>
            </div>

            {showTechnicalDetails && (
              <details className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
                <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset">
                  Development error details
                </summary>

                <div className="border-t border-gray-200 px-5 py-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Error message
                  </p>

                  <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-gray-950 px-4 py-3 font-mono text-xs leading-6 text-gray-100">
                    {error.message || "Unknown runtime error"}
                  </pre>

                  {error.digest && (
                    <>
                      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Error digest
                      </p>

                      <code className="mt-2 block break-all rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-800">
                        {error.digest}
                      </code>
                    </>
                  )}
                </div>
              </details>
            )}

            <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-4">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 text-lg"
                >
                  💡
                </span>

                <div>
                  <p className="text-sm font-semibold text-blue-950">
                    Development troubleshooting
                  </p>

                  <p className="mt-1 text-sm leading-6 text-blue-900">
                    When this error appears during local development, inspect
                    the terminal first. TypeScript, missing exports, or file
                    extractor import errors will normally be shown there with
                    the exact file and line number.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}