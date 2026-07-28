export default function TwitterCardGeneratorLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading Twitter Card Generator"
      className="bg-gray-50"
    >
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="h-5 w-64 animate-pulse rounded-full bg-gray-200" />
        </div>
      </section>

      <section className="py-10 sm:py-14 lg:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="sr-only">
            Loading Twitter Card Generator...
          </span>

          <div className="animate-pulse rounded-3xl border border-gray-200 bg-white p-6 shadow-sm lg:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="w-full max-w-3xl">
                <div className="h-3 w-24 rounded-full bg-blue-100" />

                <div className="mt-4 h-10 w-full max-w-lg rounded-xl bg-gray-200" />

                <div className="mt-4 h-4 w-full rounded-full bg-gray-100" />

                <div className="mt-2 h-4 w-4/5 rounded-full bg-gray-100" />
              </div>

              <div className="flex gap-3">
                <div className="h-10 w-28 rounded-full bg-gray-200" />
                <div className="h-10 w-24 rounded-xl bg-gray-200" />
              </div>
            </div>
          </div>

          <div className="mt-8 animate-pulse rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="h-3 w-28 rounded-full bg-blue-100" />
            <div className="mt-4 h-7 w-72 max-w-full rounded-lg bg-gray-200" />
            <div className="mt-3 h-4 w-full max-w-xl rounded-full bg-gray-100" />

            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({
                length: 6,
              }).map((_, index) => (
                <div
                  key={index}
                  className="h-40 rounded-2xl border border-gray-200 bg-gray-50"
                />
              ))}
            </div>
          </div>

          <div className="mt-8 grid animate-pulse items-start gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
            <div className="space-y-8">
              {Array.from({
                length: 3,
              }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="h-3 w-28 rounded-full bg-blue-100" />
                  <div className="mt-4 h-7 w-64 max-w-full rounded-lg bg-gray-200" />
                  <div className="mt-3 h-4 w-full rounded-full bg-gray-100" />

                  <div className="mt-6 space-y-5">
                    <div>
                      <div className="h-4 w-32 rounded-full bg-gray-200" />
                      <div className="mt-2 h-12 w-full rounded-xl bg-gray-100" />
                    </div>

                    <div>
                      <div className="h-4 w-40 rounded-full bg-gray-200" />
                      <div className="mt-2 h-24 w-full rounded-xl bg-gray-100" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="h-3 w-24 rounded-full bg-blue-100" />
              <div className="mt-4 h-7 w-48 rounded-lg bg-gray-200" />

              <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200">
                <div className="aspect-[1.91/1] w-full bg-gray-200" />

                <div className="space-y-3 p-5">
                  <div className="h-3 w-24 rounded-full bg-gray-100" />
                  <div className="h-6 w-4/5 rounded-lg bg-gray-200" />
                  <div className="h-4 w-full rounded-full bg-gray-100" />
                  <div className="h-4 w-3/4 rounded-full bg-gray-100" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}