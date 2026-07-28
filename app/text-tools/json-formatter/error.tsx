"use client";

import Link from "next/link";

import {
  useEffect,
  useState,
} from "react";

type JsonFormatterErrorProps = {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
};

function getErrorMessage(
  error: Error,
): string {
  const message =
    error.message.trim();

  if (message.length === 0) {
    return "An unexpected error occurred while loading the JSON Formatter.";
  }

  return message;
}

export default function JsonFormatterError({
  error,
  reset,
}: JsonFormatterErrorProps) {
  const [
    isRetrying,
    setIsRetrying,
  ] = useState(false);

  useEffect(() => {
    console.error(
      "JSON Formatter route error:",
      error,
    );
  }, [error]);

  const handleTryAgain = () => {
    setIsRetrying(true);

    window.setTimeout(() => {
      reset();
      setIsRetrying(false);
    }, 0);
  };

  const handleReload = () => {
    window.location.reload();
  };

  const errorMessage =
    getErrorMessage(error);

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <section
        aria-labelledby="json-formatter-error-heading"
        className="w-full overflow-hidden rounded-3xl border border-red-200 bg-white shadow-xl shadow-red-100/60"
      >
        <div className="border-b border-red-100 bg-gradient-to-br from-red-50 via-white to-amber-50 px-5 py-10 text-center sm:px-8 sm:py-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-red-200 bg-white text-4xl shadow-sm">
            <span aria-hidden="true">
              ⚠️
            </span>
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-red-600">
            JSON Formatter error
          </p>

          <h1
            id="json-formatter-error-heading"
            className="mx-auto mt-3 max-w-3xl text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl"
          >
            The JSON Formatter could not be loaded
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
            An unexpected problem interrupted this page. Your device or
            browser may be able to recover by trying again or reloading
            the route.
          </p>
        </div>

        <div className="px-5 py-8 sm:px-8 sm:py-10">
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-5 py-5"
          >
            <p className="text-sm font-semibold text-red-950">
              Error message
            </p>

            <p className="mt-2 break-words text-sm leading-6 text-red-800">
              {errorMessage}
            </p>

            {error.digest && (
              <div className="mt-4 rounded-xl border border-red-200 bg-white px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
                  Error reference
                </p>

                <p className="mt-1 break-all font-mono text-xs leading-6 text-red-800">
                  {error.digest}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={
                handleTryAgain
              }
              disabled={
                isRetrying
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span aria-hidden="true">
                {isRetrying
                  ? "⏳"
                  : "↻"}
              </span>

              {isRetrying
                ? "Trying again"
                : "Try again"}
            </button>

            <button
              type="button"
              onClick={
                handleReload
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">
                🔄
              </span>

              Reload page
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href="/text-tools"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">
                📝
              </span>

              Back to Text Tools
            </Link>

            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">
                🏠
              </span>

              Go to homepage
            </Link>
          </div>

          <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-5">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-xl"
              >
                💡
              </span>

              <div>
                <p className="text-sm font-semibold text-blue-950">
                  Before trying again
                </p>

                <p className="mt-1 text-sm leading-6 text-blue-900">
                  Save any important JSON text that may still be visible
                  elsewhere, then retry the route. Reloading the page can
                  clear unsaved browser state.
                </p>
              </div>
            </div>
          </div>

          {process.env.NODE_ENV ===
            "development" && (
            <details className="mt-6 rounded-2xl border border-gray-200 bg-gray-50">
              <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset">
                Development error details
              </summary>

              <div className="border-t border-gray-200 px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Name
                </p>

                <p className="mt-1 break-all font-mono text-xs leading-6 text-gray-800">
                  {error.name}
                </p>

                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Message
                </p>

                <p className="mt-1 whitespace-pre-wrap break-words font-mono text-xs leading-6 text-gray-800">
                  {error.message ||
                    "No error message was provided."}
                </p>

                {error.stack && (
                  <>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Stack trace
                    </p>

                    <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-gray-950 px-4 py-4 font-mono text-xs leading-6 text-gray-100">
                      <code>
                        {error.stack}
                      </code>
                    </pre>
                  </>
                )}
              </div>
            </details>
          )}
        </div>
      </section>
    </main>
  );
}