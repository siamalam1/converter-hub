"use client";

import {
  useEffect,
} from "react";

type TwitterCardGeneratorErrorProps = {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
};

export default function TwitterCardGeneratorError({
  error,
  reset,
}: TwitterCardGeneratorErrorProps) {
  useEffect(() => {
    console.error(
      "Twitter Card Generator error:",
      error,
    );
  }, [error]);

  return (
    <main className="bg-gray-50">
      <section className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center px-4 py-16 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="w-full rounded-3xl border border-red-200 bg-white p-6 text-center shadow-sm sm:p-10"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-3xl text-red-700">
            <span aria-hidden="true">
              !
            </span>
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-red-700">
            Something went wrong
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Twitter Card Generator could not load
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-gray-600">
            An unexpected error occurred while loading
            or running the Twitter Card Generator.
            Please try the operation again.
          </p>

          {error.digest && (
            <p className="mx-auto mt-4 max-w-2xl break-all rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 font-mono text-xs text-gray-500">
              Error reference: {error.digest}
            </p>
          )}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Try again
            </button>

            <a
              href="/seo-tools"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Return to SEO Tools
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}