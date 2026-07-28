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

function SelectorSkeleton() {
  return (
    <div>
      <LoadingBlock className="h-4 w-28" />

      <div className="mt-2 flex min-h-16 items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
        <LoadingBlock className="h-11 w-11 shrink-0 rounded-full" />

        <div className="min-w-0 flex-1">
          <LoadingBlock className="h-4 w-20" />
          <LoadingBlock className="mt-2 h-3 w-36 max-w-full" />
        </div>

        <LoadingBlock className="h-5 w-5 shrink-0 rounded-full" />
      </div>
    </div>
  );
}

function ConversionPanelSkeleton() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <LoadingBlock className="h-6 w-44" />
      <LoadingBlock className="mt-3 h-4 w-96 max-w-full" />

      <div className="mt-6">
        <LoadingBlock className="h-4 w-16" />

        <div className="mt-2 flex min-h-14 overflow-hidden rounded-xl border border-gray-200">
          <LoadingBlock className="h-14 w-16 rounded-none" />

          <div className="flex flex-1 items-center px-4">
            <LoadingBlock className="h-5 w-40 max-w-full" />
          </div>

          <LoadingBlock className="h-14 w-20 rounded-none" />
        </div>

        <LoadingBlock className="mt-3 h-3 w-80 max-w-full" />
      </div>

      <div className="mt-6 grid items-end gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <SelectorSkeleton />

        <div className="flex justify-center lg:pb-2">
          <LoadingBlock className="h-12 w-12 rounded-full" />
        </div>

        <SelectorSkeleton />
      </div>

      <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <LoadingBlock className="h-4 w-36 bg-blue-200" />
            <LoadingBlock className="mt-3 h-10 w-72 max-w-full bg-blue-200" />
            <LoadingBlock className="mt-3 h-4 w-40 bg-blue-100" />
          </div>

          <LoadingBlock className="h-10 w-32 bg-blue-100" />
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
        <LoadingBlock className="h-3 w-full bg-gray-200" />
        <LoadingBlock className="mt-2 h-3 w-4/5 bg-gray-200" />
      </div>
    </section>
  );
}

function RateInformationSkeleton() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <LoadingBlock className="h-4 w-36" />
          <LoadingBlock className="mt-3 h-6 w-44" />
        </div>

        <LoadingBlock className="h-10 w-32" />
      </div>

      <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <LoadingBlock className="h-4 w-32 bg-blue-200" />
        <LoadingBlock className="mt-3 h-10 w-72 max-w-full bg-blue-200" />
        <LoadingBlock className="mt-4 h-9 w-32 rounded-full bg-blue-100" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-gray-200 bg-gray-50 p-4"
          >
            <LoadingBlock className="h-3 w-28" />
            <LoadingBlock className="mt-3 h-4 w-40 max-w-full" />
            <LoadingBlock className="mt-2 h-3 w-32 max-w-full" />
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <LoadingBlock className="h-3 w-full" />
        <LoadingBlock className="mt-2 h-3 w-3/4" />
      </div>
    </section>
  );
}

export default function CurrencyConverterLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading Currency Converter"
      className="bg-gray-50"
    >
      <span className="sr-only">
        Loading Currency Converter
      </span>

      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <LoadingBlock className="h-4 w-64 max-w-full" />

          <div className="mt-8 max-w-3xl">
            <LoadingBlock className="h-10 w-96 max-w-full sm:h-12" />

            <LoadingBlock className="mt-5 h-4 w-full" />
            <LoadingBlock className="mt-2 h-4 w-5/6" />

            <div className="mt-6 flex flex-wrap gap-3">
              <LoadingBlock className="h-9 w-32 rounded-full" />
              <LoadingBlock className="h-9 w-40 rounded-full" />
              <LoadingBlock className="h-9 w-36 rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="space-y-6">
          <ConversionPanelSkeleton />
          <RateInformationSkeleton />
        </div>
      </section>
    </main>
  );
}