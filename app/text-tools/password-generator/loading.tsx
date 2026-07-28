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

function LengthControlSkeleton() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <LoadingBlock className="h-6 w-40" />
          <LoadingBlock className="mt-3 h-4 w-72 max-w-full" />
        </div>

        <LoadingBlock className="h-11 w-32" />
      </div>

      <LoadingBlock className="mt-8 h-2 w-full rounded-full" />

      <div className="mt-3 flex justify-between">
        <LoadingBlock className="h-3 w-6" />
        <LoadingBlock className="h-3 w-8" />
      </div>

      <LoadingBlock className="mt-7 h-4 w-28" />

      <div className="mt-3 flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map(
          (_, index) => (
            <LoadingBlock
              key={index}
              className="h-10 w-14 rounded-xl"
            />
          ),
        )}
      </div>

      <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <LoadingBlock className="h-4 w-32 bg-blue-200" />
        <LoadingBlock className="mt-2 h-4 w-72 max-w-full bg-blue-100" />
      </div>
    </section>
  );
}

function OptionsSkeleton() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <LoadingBlock className="h-6 w-40" />
          <LoadingBlock className="mt-3 h-4 w-full" />
          <LoadingBlock className="mt-2 h-4 w-4/5" />
        </div>

        <LoadingBlock className="h-16 w-36 rounded-xl" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }).map(
          (_, index) => (
            <div
              key={index}
              className="rounded-xl border border-gray-200 bg-gray-50 p-4"
            >
              <div className="flex gap-3">
                <LoadingBlock className="h-5 w-5 shrink-0 rounded" />

                <div className="min-w-0 flex-1">
                  <LoadingBlock className="h-4 w-36 max-w-full" />
                  <LoadingBlock className="mt-2 h-3 w-full" />
                  <LoadingBlock className="mt-2 h-3 w-4/5" />
                </div>
              </div>
            </div>
          ),
        )}
      </div>

      <div className="mt-6 border-t border-gray-200 pt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 flex-1">
            <LoadingBlock className="h-4 w-40" />
            <LoadingBlock className="mt-2 h-3 w-72 max-w-full" />
          </div>

          <LoadingBlock className="h-11 w-36 rounded-xl" />
        </div>
      </div>
    </section>
  );
}

function ResultSkeleton() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <LoadingBlock className="h-6 w-44" />
          <LoadingBlock className="mt-3 h-4 w-80 max-w-full" />
        </div>

        <div className="flex gap-2">
          <LoadingBlock className="h-10 w-20 rounded-xl" />
          <LoadingBlock className="h-10 w-24 rounded-xl" />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10">
        <LoadingBlock className="mx-auto h-12 w-12 rounded-full" />
        <LoadingBlock className="mx-auto mt-4 h-5 w-52 max-w-full" />
        <LoadingBlock className="mx-auto mt-3 h-4 w-96 max-w-full" />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <LoadingBlock className="h-4 w-40" />
        <LoadingBlock className="h-11 w-44 rounded-xl" />
      </div>
    </section>
  );
}

function StrengthSkeleton() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <LoadingBlock className="h-6 w-40" />
          <LoadingBlock className="mt-3 h-4 w-72 max-w-full" />
        </div>

        <LoadingBlock className="h-9 w-28 rounded-full" />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">
        <LoadingBlock className="h-4 w-28" />
        <LoadingBlock className="mt-3 h-10 w-32" />
        <LoadingBlock className="mt-5 h-3 w-full rounded-full" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map(
          (_, index) => (
            <div
              key={index}
              className="rounded-xl border border-gray-200 bg-gray-50 p-4"
            >
              <LoadingBlock className="h-3 w-24" />
              <LoadingBlock className="mt-3 h-6 w-32 max-w-full" />
              <LoadingBlock className="mt-2 h-3 w-full" />
            </div>
          ),
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
        <LoadingBlock className="h-4 w-32" />

        <div className="mt-5 space-y-5">
          {Array.from({ length: 5 }).map(
            (_, index) => (
              <div key={index}>
                <div className="flex justify-between">
                  <LoadingBlock className="h-4 w-32" />
                  <LoadingBlock className="h-4 w-12" />
                </div>

                <LoadingBlock className="mt-2 h-2 w-full rounded-full" />
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

export default function PasswordGeneratorLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading Password Generator"
      className="bg-gray-50"
    >
      <span className="sr-only">
        Loading Password Generator
      </span>

      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <LoadingBlock className="h-4 w-64 max-w-full" />

          <div className="mt-8 max-w-4xl">
            <LoadingBlock className="h-10 w-96 max-w-full sm:h-12" />

            <LoadingBlock className="mt-5 h-4 w-full" />
            <LoadingBlock className="mt-2 h-4 w-5/6" />

            <div className="mt-6 flex flex-wrap gap-3">
              <LoadingBlock className="h-9 w-40 rounded-full" />
              <LoadingBlock className="h-9 w-36 rounded-full" />
              <LoadingBlock className="h-9 w-44 rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="space-y-6">
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <LoadingBlock className="h-6 w-64 max-w-full bg-blue-200" />
                <LoadingBlock className="mt-3 h-4 w-full bg-blue-100" />
                <LoadingBlock className="mt-2 h-4 w-4/5 bg-blue-100" />
              </div>

              <LoadingBlock className="h-10 w-36 rounded-xl bg-blue-100" />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <LengthControlSkeleton />
            <OptionsSkeleton />
          </div>

          <ResultSkeleton />
          <StrengthSkeleton />
        </div>
      </section>
    </main>
  );
}