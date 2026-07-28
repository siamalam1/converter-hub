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

function CardSkeleton({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading JSON Formatter"
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      <div className="space-y-6">
        <section className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-cyan-50 px-5 py-10 shadow-sm sm:px-8 sm:py-14 lg:px-12">
          <div className="mx-auto max-w-4xl text-center">
            <SkeletonBlock className="mx-auto h-4 w-40" />

            <SkeletonBlock className="mx-auto mt-5 h-10 w-full max-w-2xl sm:h-12" />

            <SkeletonBlock className="mx-auto mt-4 h-5 w-full max-w-3xl" />

            <SkeletonBlock className="mx-auto mt-2 h-5 w-4/5 max-w-2xl" />

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <SkeletonBlock className="h-10 w-28" />
              <SkeletonBlock className="h-10 w-32" />
              <SkeletonBlock className="h-10 w-28" />
            </div>
          </div>
        </section>

        <CardSkeleton>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="w-full max-w-3xl">
              <SkeletonBlock className="h-3 w-28" />
              <SkeletonBlock className="mt-3 h-7 w-72 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
              <SkeletonBlock className="mt-2 h-4 w-4/5" />
            </div>

            <SkeletonBlock className="h-10 w-32" />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <SkeletonBlock className="h-28 w-full" />
            <SkeletonBlock className="h-28 w-full" />
          </div>
        </CardSkeleton>

        <CardSkeleton>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="w-full max-w-3xl">
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="mt-3 h-7 w-64 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
            </div>

            <div className="flex flex-wrap gap-2">
              <SkeletonBlock className="h-10 w-24" />
              <SkeletonBlock className="h-10 w-28" />
              <SkeletonBlock className="h-10 w-24" />
            </div>
          </div>

          <SkeletonBlock className="mt-6 h-[32rem] w-full rounded-2xl" />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SkeletonBlock className="h-4 w-72 max-w-full" />

            <div className="flex gap-3">
              <SkeletonBlock className="h-4 w-20" />
              <SkeletonBlock className="h-4 w-28" />
            </div>
          </div>
        </CardSkeleton>

        <CardSkeleton>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="w-full max-w-3xl">
              <SkeletonBlock className="h-3 w-28" />
              <SkeletonBlock className="mt-3 h-7 w-60 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
            </div>

            <SkeletonBlock className="h-10 w-36" />
          </div>

          <SkeletonBlock className="mt-7 h-5 w-32" />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <SkeletonBlock className="h-32 w-full" />
            <SkeletonBlock className="h-32 w-full" />
          </div>

          <SkeletonBlock className="mt-7 h-5 w-28" />

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <SkeletonBlock className="h-28 w-full" />
            <SkeletonBlock className="h-28 w-full" />
            <SkeletonBlock className="h-28 w-full" />
          </div>

          <SkeletonBlock className="mt-7 h-28 w-full" />
        </CardSkeleton>

        <CardSkeleton>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="w-full max-w-3xl">
              <SkeletonBlock className="h-3 w-28" />
              <SkeletonBlock className="mt-3 h-7 w-72 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
            </div>

            <SkeletonBlock className="h-12 w-40" />
          </div>
        </CardSkeleton>

        <CardSkeleton>
          <div className="flex items-start gap-4">
            <SkeletonBlock className="h-12 w-12 shrink-0 rounded-2xl" />

            <div className="w-full">
              <SkeletonBlock className="h-3 w-32" />
              <SkeletonBlock className="mt-3 h-7 w-64 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full max-w-3xl" />
            </div>
          </div>

          <SkeletonBlock className="mt-5 h-24 w-full" />
        </CardSkeleton>

        <CardSkeleton>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="w-full max-w-3xl">
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="mt-3 h-7 w-64 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
            </div>

            <div className="flex flex-wrap gap-2">
              <SkeletonBlock className="h-10 w-24" />
              <SkeletonBlock className="h-10 w-24" />
              <SkeletonBlock className="h-10 w-24" />
              <SkeletonBlock className="h-10 w-24" />
            </div>
          </div>

          <SkeletonBlock className="mt-6 h-[32rem] w-full rounded-2xl" />

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <SkeletonBlock className="h-12 w-full" />
            <SkeletonBlock className="h-12 w-full" />
          </div>
        </CardSkeleton>

        <CardSkeleton className="bg-gray-50">
          <SkeletonBlock className="h-3 w-28" />
          <SkeletonBlock className="mt-3 h-7 w-56 max-w-full" />
          <SkeletonBlock className="mt-3 h-4 w-full max-w-3xl" />

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({
              length: 10,
            }).map((_, index) => (
              <SkeletonBlock
                key={index}
                className="h-28 w-full bg-gray-200"
              />
            ))}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({
              length: 8,
            }).map((_, index) => (
              <SkeletonBlock
                key={index}
                className="h-28 w-full bg-gray-200"
              />
            ))}
          </div>
        </CardSkeleton>

        <CardSkeleton>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="w-full max-w-3xl">
              <SkeletonBlock className="h-3 w-32" />
              <SkeletonBlock className="mt-3 h-7 w-56 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
            </div>

            <div className="flex gap-2">
              <SkeletonBlock className="h-10 w-28" />
              <SkeletonBlock className="h-10 w-28" />
            </div>
          </div>

          <SkeletonBlock className="mt-6 h-11 w-full" />
          <SkeletonBlock className="mt-6 h-72 w-full rounded-2xl" />
        </CardSkeleton>

        <p className="sr-only">
          JSON Formatter is loading.
        </p>
      </div>
    </main>
  );
}