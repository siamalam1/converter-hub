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

export default function WordCounterLoading() {
  return (
    <main
      aria-busy="true"
      aria-labelledby="word-counter-loading-heading"
      className="bg-gray-50"
    >
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <SkeletonBlock className="mx-auto h-5 w-36" />

            <SkeletonBlock className="mx-auto mt-5 h-12 w-full max-w-2xl sm:h-14" />

            <SkeletonBlock className="mx-auto mt-5 h-5 w-full max-w-xl" />

            <SkeletonBlock className="mx-auto mt-2 h-5 w-4/5 max-w-lg" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <h1
          id="word-counter-loading-heading"
          className="sr-only"
        >
          Loading Word Counter
        </h1>

        <p
          role="status"
          aria-live="polite"
          className="sr-only"
        >
          The Word Counter tool is loading.
        </p>

        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <SkeletonBlock className="h-6 w-52" />
            <SkeletonBlock className="mt-3 h-4 w-full max-w-xl" />

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {Array.from({
                length: 3,
              }).map((_, index) => (
                <div
                  key={index}
                  className="min-h-32 rounded-2xl border border-gray-200 bg-gray-50 p-4"
                >
                  <SkeletonBlock className="h-11 w-11" />
                  <SkeletonBlock className="mt-4 h-4 w-28" />
                  <SkeletonBlock className="mt-3 h-3 w-full" />
                  <SkeletonBlock className="mt-2 h-3 w-4/5" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="w-full max-w-md">
                <SkeletonBlock className="h-4 w-24" />
                <SkeletonBlock className="mt-3 h-6 w-48" />
                <SkeletonBlock className="mt-3 h-4 w-full" />
              </div>

              <div className="flex gap-2">
                <SkeletonBlock className="h-10 w-24" />
                <SkeletonBlock className="h-10 w-28" />
                <SkeletonBlock className="h-10 w-20" />
              </div>
            </div>

            <SkeletonBlock className="mt-6 h-96 w-full rounded-2xl" />

            <div className="mt-4 flex justify-between gap-4">
              <SkeletonBlock className="h-4 w-36" />
              <SkeletonBlock className="h-4 w-28" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <SkeletonBlock className="h-6 w-36" />
            <SkeletonBlock className="mt-3 h-4 w-full max-w-lg" />

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({
                length: 6,
              }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                >
                  <SkeletonBlock className="h-4 w-32" />
                  <SkeletonBlock className="mt-4 h-10 w-24" />
                  <SkeletonBlock className="mt-4 h-3 w-full" />
                  <SkeletonBlock className="mt-2 h-3 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}