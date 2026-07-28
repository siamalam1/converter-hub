function LoadingBlock({
  className,
}: {
  className: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded bg-gray-200 ${className}`}
    />
  );
}

function TextPanelSkeleton({
  showActions = false,
}: {
  showActions?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <LoadingBlock className="h-6 w-40" />
          <LoadingBlock className="mt-3 h-4 w-72 max-w-full" />
        </div>

        {showActions && (
          <div className="flex flex-wrap gap-2">
            <LoadingBlock className="h-10 w-20 rounded-xl" />
            <LoadingBlock className="h-10 w-20 rounded-xl" />
            <LoadingBlock className="h-10 w-20 rounded-xl" />
          </div>
        )}
      </div>

      <LoadingBlock className="mt-6 h-72 w-full rounded-2xl" />

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <LoadingBlock className="h-4 w-36" />
        <LoadingBlock className="h-4 w-28" />
      </div>

      <LoadingBlock className="mt-5 h-20 w-full rounded-xl" />
    </section>
  );
}

function CaseActionsSkeleton() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <LoadingBlock className="h-6 w-52" />
          <LoadingBlock className="mt-3 h-4 w-80 max-w-full" />
        </div>

        <LoadingBlock className="h-20 w-64 max-w-full rounded-xl" />
      </div>

      <div className="mt-7 space-y-7">
        {Array.from({ length: 3 }).map(
          (_, groupIndex) => (
            <div key={groupIndex}>
              <LoadingBlock className="h-5 w-44" />
              <LoadingBlock className="mt-2 h-4 w-96 max-w-full" />

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({
                  length:
                    groupIndex === 0
                      ? 6
                      : groupIndex === 1
                        ? 1
                        : 6,
                }).map((_, index) => (
                  <div
                    key={index}
                    className="min-h-28 rounded-2xl border border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="flex justify-between gap-3">
                      <LoadingBlock className="h-4 w-28" />
                      <LoadingBlock className="h-5 w-5 rounded-full" />
                    </div>

                    <LoadingBlock className="mt-3 h-3 w-full" />
                    <LoadingBlock className="mt-2 h-3 w-4/5" />
                    <LoadingBlock className="mt-3 h-8 w-full rounded-lg" />
                  </div>
                ))}
              </div>
            </div>
          ),
        )}
      </div>

      <div className="mt-8 border-t border-gray-200 pt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <LoadingBlock className="h-4 w-32" />
            <LoadingBlock className="mt-2 h-4 w-72 max-w-full" />
          </div>

          <LoadingBlock className="h-12 w-48 rounded-xl" />
        </div>
      </div>
    </section>
  );
}

function StatisticsSkeleton() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <LoadingBlock className="h-6 w-40" />
          <LoadingBlock className="mt-3 h-4 w-80 max-w-full" />
        </div>

        <LoadingBlock className="h-8 w-24 rounded-full" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map(
          (_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
            >
              <div className="flex justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <LoadingBlock className="h-4 w-28" />
                  <LoadingBlock className="mt-3 h-8 w-20" />
                </div>

                <LoadingBlock className="h-10 w-10 rounded-xl" />
              </div>

              <LoadingBlock className="mt-4 h-3 w-full" />
              <LoadingBlock className="mt-2 h-3 w-4/5" />
            </div>
          ),
        )}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <LoadingBlock className="h-5 w-36" />
          <LoadingBlock className="mt-3 h-4 w-64 max-w-full" />

          <div className="mt-5 space-y-4">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex flex-1 items-center gap-3">
                    <LoadingBlock className="h-9 w-9 rounded-lg" />

                    <div className="flex-1">
                      <LoadingBlock className="h-4 w-28" />
                      <LoadingBlock className="mt-2 h-3 w-full" />
                    </div>
                  </div>

                  <LoadingBlock className="h-5 w-10" />
                </div>
              ),
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <LoadingBlock className="h-5 w-32 bg-blue-200" />
          <LoadingBlock className="mt-3 h-4 w-full bg-blue-100" />

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <LoadingBlock className="h-32 w-full rounded-xl bg-blue-100" />
            <LoadingBlock className="h-32 w-full rounded-xl bg-blue-100" />
          </div>

          <LoadingBlock className="mt-4 h-16 w-full rounded-xl bg-blue-100" />
        </div>
      </div>
    </section>
  );
}

export default function TextCaseConverterLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading Text Case Converter"
      className="bg-gray-50"
    >
      <span className="sr-only">
        Loading Text Case Converter
      </span>

      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <LoadingBlock className="h-4 w-72 max-w-full" />

          <div className="mt-8 max-w-4xl">
            <div className="flex flex-wrap gap-3">
              <LoadingBlock className="h-8 w-36 rounded-full" />
              <LoadingBlock className="h-8 w-32 rounded-full" />
            </div>

            <LoadingBlock className="mt-5 h-10 w-96 max-w-full sm:h-12" />

            <LoadingBlock className="mt-5 h-4 w-full" />
            <LoadingBlock className="mt-2 h-4 w-5/6" />

            <div className="mt-7 flex flex-wrap gap-3">
              <LoadingBlock className="h-9 w-40 rounded-full" />
              <LoadingBlock className="h-9 w-40 rounded-full" />
              <LoadingBlock className="h-9 w-36 rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="space-y-6">
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 flex-1">
                <LoadingBlock className="h-6 w-72 max-w-full bg-blue-200" />
                <LoadingBlock className="mt-4 h-4 w-full bg-blue-100" />
                <LoadingBlock className="mt-2 h-4 w-4/5 bg-blue-100" />
              </div>

              <LoadingBlock className="h-20 w-64 max-w-full rounded-xl bg-blue-100" />
            </div>
          </div>

          <div className="grid items-start gap-6 xl:grid-cols-2">
            <TextPanelSkeleton showActions />
            <TextPanelSkeleton showActions />
          </div>

          <CaseActionsSkeleton />
          <StatisticsSkeleton />

          <LoadingBlock className="h-52 w-full rounded-2xl" />
          <LoadingBlock className="h-32 w-full rounded-2xl" />
        </div>
      </section>
    </main>
  );
}