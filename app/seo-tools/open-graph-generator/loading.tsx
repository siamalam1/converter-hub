type SkeletonBlockProps = {
  className?: string;
};

type SkeletonCardProps = {
  children?: React.ReactNode;
  className?: string;
};

function SkeletonBlock({
  className = "",
}: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-gray-200 ${className}`}
    />
  );
}

function SkeletonCard({
  children,
  className = "",
}: SkeletonCardProps) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeadingSkeleton() {
  return (
    <>
      <SkeletonBlock className="h-3 w-32" />
      <SkeletonBlock className="mt-3 h-7 w-72 max-w-full" />
      <SkeletonBlock className="mt-3 h-4 w-full max-w-3xl" />
      <SkeletonBlock className="mt-2 h-4 w-4/5 max-w-2xl" />
    </>
  );
}

export default function OpenGraphGeneratorLoading() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-label="Loading Open Graph Generator"
      className="bg-gray-50"
    >
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <SkeletonBlock className="h-5 w-80 max-w-full" />
        </div>
      </section>

      <section className="border-b border-blue-100 bg-linear-to-br from-blue-50 via-white to-cyan-50">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-4xl text-center">
            <SkeletonBlock className="mx-auto h-20 w-20 rounded-3xl" />

            <SkeletonBlock className="mx-auto mt-6 h-4 w-56" />

            <SkeletonBlock className="mx-auto mt-4 h-12 w-full max-w-3xl" />

            <SkeletonBlock className="mx-auto mt-4 h-6 w-full max-w-2xl" />

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {Array.from({
                length: 4,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-10 w-40 rounded-full"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-50">
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
          <SkeletonCard>
            <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
              <div className="flex-1">
                <SectionHeadingSkeleton />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <SkeletonBlock className="h-11 w-36" />
                <SkeletonBlock className="h-11 w-36" />
              </div>
            </div>

            <SkeletonBlock className="mt-6 h-20 w-full rounded-2xl" />
          </SkeletonCard>

          <SkeletonCard>
            <SectionHeadingSkeleton />

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({
                length: 7,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-72 w-full rounded-2xl"
                />
              ))}
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <SectionHeadingSkeleton />

            <div className="mt-6 space-y-6">
              <SkeletonBlock className="h-24 w-full" />
              <SkeletonBlock className="h-40 w-full" />

              <div className="grid gap-6 lg:grid-cols-2">
                <SkeletonBlock className="h-24 w-full" />
                <SkeletonBlock className="h-24 w-full" />
              </div>

              <SkeletonBlock className="h-32 w-full" />
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <SectionHeadingSkeleton />

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="space-y-6">
                <SkeletonBlock className="h-24 w-full" />
                <SkeletonBlock className="h-24 w-full" />

                <div className="grid gap-5 sm:grid-cols-3">
                  <SkeletonBlock className="h-24 w-full" />
                  <SkeletonBlock className="h-24 w-full" />
                  <SkeletonBlock className="h-24 w-full" />
                </div>

                <SkeletonBlock className="h-36 w-full" />
              </div>

              <SkeletonBlock className="h-96 w-full rounded-2xl" />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <SkeletonBlock className="h-32 w-full rounded-2xl" />
              <SkeletonBlock className="h-32 w-full rounded-2xl" />
              <SkeletonBlock className="h-32 w-full rounded-2xl" />
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <SectionHeadingSkeleton />

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <SkeletonBlock className="h-24 w-full" />
              <SkeletonBlock className="h-24 w-full" />
            </div>

            <SkeletonBlock className="mt-7 h-64 w-full rounded-2xl" />

            <div className="mt-7 grid gap-6 lg:grid-cols-2">
              <SkeletonBlock className="h-24 w-full" />
              <SkeletonBlock className="h-24 w-full" />
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <SectionHeadingSkeleton />

            <SkeletonBlock className="mt-6 h-96 w-full rounded-2xl" />

            <div className="mt-6 grid gap-5 lg:grid-cols-3">
              <SkeletonBlock className="h-24 w-full" />
              <SkeletonBlock className="h-24 w-full" />
              <SkeletonBlock className="h-24 w-full" />
            </div>
          </SkeletonCard>

          <SkeletonCard className="overflow-hidden p-0">
            <div className="p-5 sm:p-6">
              <SectionHeadingSkeleton />
            </div>

            <div className="grid xl:grid-cols-2">
              <SkeletonBlock className="h-128 w-full rounded-none" />
              <SkeletonBlock className="h-128 w-full rounded-none bg-gray-300" />
            </div>

            <div className="grid grid-cols-2 gap-px bg-gray-200 sm:grid-cols-4">
              {Array.from({
                length: 4,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-24 rounded-none bg-white"
                />
              ))}
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex-1">
                <SectionHeadingSkeleton />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <SkeletonBlock className="h-12 w-52" />
                <SkeletonBlock className="h-12 w-52" />
              </div>
            </div>
          </SkeletonCard>

          <SkeletonCard className="overflow-hidden p-0">
            <div className="p-5 sm:p-6">
              <SectionHeadingSkeleton />

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Array.from({
                  length: 4,
                }).map((_, index) => (
                  <SkeletonBlock
                    key={index}
                    className="h-24 w-full rounded-2xl"
                  />
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-gray-200 p-5 sm:p-6">
              {Array.from({
                length: 5,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-40 w-full rounded-2xl"
                />
              ))}
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <SectionHeadingSkeleton />

            <SkeletonBlock className="mt-6 h-40 w-full rounded-2xl" />

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({
                length: 4,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-24 w-full rounded-2xl"
                />
              ))}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({
                length: 12,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-32 w-full rounded-2xl"
                />
              ))}
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <SectionHeadingSkeleton />

            <SkeletonBlock className="mt-6 h-128 w-full rounded-2xl" />

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({
                length: 4,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-24 w-full"
                />
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({
                length: 4,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-12 w-full"
                />
              ))}
            </div>
          </SkeletonCard>
        </div>
      </section>

      <span className="sr-only">
        Loading Open Graph Generator…
      </span>
    </main>
  );
}