function SkeletonBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-gray-200 ${className}`}
    />
  );
}

export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-labelledby="remove-duplicate-lines-loading-heading"
      className="bg-gray-50"
    >
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-3xl">
            <SkeletonBlock className="h-4 w-44" />

            <SkeletonBlock className="mt-5 h-11 w-full max-w-2xl" />

            <SkeletonBlock className="mt-4 h-5 w-full max-w-3xl" />

            <SkeletonBlock className="mt-2 h-5 w-full max-w-2xl" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <h1
          id="remove-duplicate-lines-loading-heading"
          className="sr-only"
        >
          Loading Remove Duplicate Lines
        </h1>

        <div
          role="status"
          aria-live="polite"
          className="sr-only"
        >
          Loading the Remove Duplicate Lines tool.
        </div>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <SkeletonBlock className="h-4 w-28" />

          <SkeletonBlock className="mt-3 h-7 w-72 max-w-full" />

          <SkeletonBlock className="mt-3 h-4 w-full max-w-2xl" />

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
              >
                <SkeletonBlock className="h-12 w-12" />
                <SkeletonBlock className="mt-4 h-5 w-32" />
                <SkeletonBlock className="mt-3 h-4 w-full" />
                <SkeletonBlock className="mt-2 h-4 w-4/5" />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="w-full max-w-xl">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="mt-3 h-7 w-64 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
            </div>

            <div className="flex gap-2">
              <SkeletonBlock className="h-10 w-24" />
              <SkeletonBlock className="h-10 w-28" />
              <SkeletonBlock className="h-10 w-24" />
            </div>
          </div>

          <SkeletonBlock className="mt-6 h-96 w-full rounded-2xl" />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-between">
            <SkeletonBlock className="h-4 w-52" />
            <SkeletonBlock className="h-4 w-72 max-w-full" />
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
            <div className="w-full max-w-2xl">
              <SkeletonBlock className="h-4 w-36" />
              <SkeletonBlock className="mt-3 h-7 w-72 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
            </div>

            <SkeletonBlock className="h-10 w-32" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonBlock
                key={index}
                className="h-28 w-full rounded-2xl"
              />
            ))}
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <SkeletonBlock className="h-64 w-full rounded-2xl" />
            <SkeletonBlock className="h-64 w-full rounded-2xl" />
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="w-full max-w-2xl">
              <SkeletonBlock className="h-4 w-32" />
              <SkeletonBlock className="mt-3 h-7 w-80 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
            </div>

            <div className="flex gap-3">
              <SkeletonBlock className="h-12 w-52" />
              <SkeletonBlock className="h-12 w-32" />
            </div>
          </div>

          <SkeletonBlock className="mt-5 h-20 w-full" />
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="mt-3 h-7 w-64" />

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <SkeletonBlock
                key={index}
                className="h-40 w-full rounded-2xl"
              />
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}