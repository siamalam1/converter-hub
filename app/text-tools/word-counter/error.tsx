"use client";

import {
  useEffect,
} from "react";

type WordCounterErrorPageProps = {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
};

export default function WordCounterErrorPage({
  error,
  reset,
}: WordCounterErrorPageProps) {
  useEffect(() => {
    console.error(
      "Word Counter route error:",
      error,
    );
  }, [error]);

  const handleReload = () => {
    window.location.reload();
  };

  return (
    <main className="bg-gray-50">
      <section className="mx-auto flex min-h-[65vh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-2xl rounded-3xl border border-red-200 bg-white p-6 text-center shadow-sm sm:p-10">
          <span
            aria-hidden="true"
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-4xl"
          >
            ⚠️
          </span>

          <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-red-600">
            Word Counter error
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            The Word Counter could not be loaded
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-600 sm:text-base">
            An unexpected problem interrupted the tool. Your browser,
            an extraction library, or a temporary application error may
            have caused it.
          </p>

          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-left"
          >
            <p className="text-sm font-semibold text-red-950">
              Error details
            </p>

            <p className="mt-2 break-words text-sm leading-6 text-red-800">
              {error.message ||
                "An unexpected Word Counter error occurred."}
            </p>

            {error.digest && (
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-red-700">
                Reference: {error.digest}
              </p>
            )}
          </div>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">
                🔄
              </span>

              Try again
            </button>

            <button
              type="button"
              onClick={handleReload}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">
                ↻
              </span>

              Reload page
            </button>
          </div>

          <div className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-4 text-left">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg"
              >
                💡
              </span>

              <div>
                <p className="text-sm font-semibold text-blue-950">
                  Before trying again
                </p>

                <p className="mt-1 text-sm leading-6 text-blue-900">
                  For file-related errors, confirm that the selected
                  file is supported, not corrupted, not password
                  protected, and within the allowed size limit.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}