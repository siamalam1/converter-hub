"use client";

import {
  useEffect,
} from "react";

import Link from "next/link";

type MetaTagGeneratorErrorProps = {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
};

export default function MetaTagGeneratorError({
  error,
  reset,
}: MetaTagGeneratorErrorProps) {
  useEffect(() => {
    console.error(
      "Meta Tag Generator route error:",
      error,
    );
  }, [error]);

  const handleReloadPage = () => {
    window.location.reload();
  };

  const isDevelopment =
    process.env.NODE_ENV ===
    "development";

  return (
    <main className="bg-gray-50">
      <section className="border-b border-red-100 bg-gradient-to-br from-red-50 via-white to-amber-50">
        <div className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="w-full rounded-3xl border border-red-200 bg-white p-6 shadow-xl sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-3xl">
                <span aria-hidden="true">
                  ⚠️
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-700">
                  Meta Tag Generator error
                </p>

                <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                  The Meta Tag Generator
                  could not load
                </h1>

                <p className="mt-4 max-w-3xl text-base leading-8 text-gray-600">
                  An unexpected application
                  error interrupted this
                  route. Your website,
                  browser files and existing
                  project code were not
                  changed by this tool.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    <span aria-hidden="true">
                      ↻
                    </span>

                    Try again
                  </button>

                  <button
                    type="button"
                    onClick={
                      handleReloadPage
                    }
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    <span aria-hidden="true">
                      ⟳
                    </span>

                    Reload page
                  </button>

                  <Link
                    href="/seo-tools"
                    className="inline-flex min-h-12 items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    SEO Tools
                  </Link>

                  <Link
                    href="/"
                    className="inline-flex min-h-12 items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    Homepage
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 text-xl"
                >
                  💡
                </span>

                <div>
                  <p className="text-sm font-semibold text-amber-950">
                    Before trying again
                  </p>

                  <p className="mt-1 text-sm leading-6 text-amber-800">
                    Reload the page, then
                    enter plain text metadata
                    and a complete HTTP or
                    HTTPS canonical URL.
                    Avoid pasting extremely
                    large or malformed values
                    into the form.
                  </p>
                </div>
              </div>
            </div>

            {isDevelopment && (
              <details className="mt-6 overflow-hidden rounded-2xl border border-gray-800 bg-gray-950">
                <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset">
                  Development error details
                </summary>

                <div className="border-t border-gray-800 px-5 py-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Error message
                  </p>

                  <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap wrap-break-word font-mono text-sm leading-7 text-red-300">
                    <code>
                      {error.message ||
                        "No error message was provided."}
                    </code>
                  </pre>

                  {error.digest && (
                    <div className="mt-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Error digest
                      </p>

                      <code className="mt-2 block break-all rounded-lg border border-gray-800 bg-gray-900 px-3 py-3 font-mono text-xs leading-6 text-gray-200">
                        {error.digest}
                      </code>
                    </div>
                  )}

                  {error.stack && (
                    <details className="mt-5">
                      <summary className="cursor-pointer text-sm font-semibold text-gray-200">
                        Stack trace
                      </summary>

                      <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap wrap-break-word font-mono text-xs leading-6 text-gray-300">
                        <code>
                          {error.stack}
                        </code>
                      </pre>
                    </details>
                  )}
                </div>
              </details>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}