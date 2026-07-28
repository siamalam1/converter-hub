import type {
  ReactNode,
} from "react";

type SkeletonBlockProps = {
  className?: string;
};

type SkeletonCardProps = {
  className?: string;
  children?: ReactNode;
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
  className = "",
  children,
}: SkeletonCardProps) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}
    >
      <SkeletonBlock className="h-4 w-28" />

      <SkeletonBlock className="mt-3 h-7 w-72 max-w-full" />

      <SkeletonBlock className="mt-3 h-5 w-full max-w-3xl" />

      {children}
    </div>
  );
}

export default function MetaTagGeneratorLoading() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <SkeletonBlock className="h-5 w-72 max-w-full" />
        </div>
      </section>

      <section className="border-b border-blue-100 bg-linear-to-br from-blue-50 via-white to-cyan-50">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-4xl text-center">
            <SkeletonBlock className="mx-auto h-20 w-20 rounded-3xl" />

            <SkeletonBlock className="mx-auto mt-6 h-4 w-52" />

            <SkeletonBlock className="mx-auto mt-4 h-12 w-full max-w-3xl" />

            <SkeletonBlock className="mx-auto mt-4 h-6 w-full max-w-2xl" />

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <SkeletonBlock className="h-10 w-40 rounded-full" />

              <SkeletonBlock className="h-10 w-40 rounded-full" />

              <SkeletonBlock className="h-10 w-40 rounded-full" />

              <SkeletonBlock className="h-10 w-40 rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-50">
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="w-full max-w-3xl">
                <SkeletonBlock className="h-4 w-36" />

                <SkeletonBlock className="mt-3 h-7 w-80 max-w-full" />

                <SkeletonBlock className="mt-3 h-5 w-full" />
              </div>

              <div className="flex flex-wrap gap-2">
                <SkeletonBlock className="h-10 w-32" />

                <SkeletonBlock className="h-10 w-32" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <SkeletonBlock className="h-4 w-28" />

            <SkeletonBlock className="mt-3 h-7 w-72 max-w-full" />

            <SkeletonBlock className="mt-3 h-5 w-full max-w-3xl" />

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({
                length: 7,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-40 w-full rounded-2xl"
                />
              ))}
            </div>
          </div>

          <SkeletonCard>
            <div className="mt-6 grid gap-6">
              <SkeletonBlock className="h-24 w-full" />

              <SkeletonBlock className="h-40 w-full" />
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <SkeletonBlock className="h-32 w-full" />

              <SkeletonBlock className="h-32 w-full" />

              <SkeletonBlock className="h-28 w-full lg:col-span-2" />
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {Array.from({
                length: 7,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-32 w-full"
                />
              ))}
            </div>
          </SkeletonCard>

          <SkeletonCard>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {Array.from({
                length: 5,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-32 w-full"
                />
              ))}
            </div>

            <div className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              <SkeletonBlock className="h-28 w-full" />

              <SkeletonBlock className="h-28 w-full" />

              <SkeletonBlock className="h-28 w-full" />
            </div>
          </SkeletonCard>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="w-full max-w-3xl">
                <SkeletonBlock className="h-4 w-32" />

                <SkeletonBlock className="mt-3 h-7 w-80 max-w-full" />

                <SkeletonBlock className="mt-3 h-5 w-full" />
              </div>

              <div className="flex flex-wrap gap-2">
                <SkeletonBlock className="h-10 w-28" />

                <SkeletonBlock className="h-10 w-28" />
              </div>
            </div>

            <SkeletonBlock className="mx-auto mt-6 h-72 w-full max-w-3xl rounded-2xl" />

            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <SkeletonBlock className="h-24 w-full" />

              <SkeletonBlock className="h-24 w-full" />

              <SkeletonBlock className="h-24 w-full" />

              <SkeletonBlock className="h-24 w-full" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="w-full max-w-3xl">
                <SkeletonBlock className="h-4 w-36" />

                <SkeletonBlock className="mt-3 h-7 w-80 max-w-full" />

                <SkeletonBlock className="mt-3 h-5 w-full" />
              </div>

              <div className="flex flex-wrap gap-3">
                <SkeletonBlock className="h-12 w-40" />

                <SkeletonBlock className="h-12 w-44" />
              </div>
            </div>
          </div>

          <SkeletonCard>
            <SkeletonBlock className="mt-6 h-28 w-full" />

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {Array.from({
                length: 6,
              }).map((_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-40 w-full"
                />
              ))}
            </div>
          </SkeletonCard>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6">
            <SkeletonBlock className="h-4 w-28" />

            <SkeletonBlock className="mt-3 h-7 w-72 max-w-full" />

            <SkeletonBlock className="mt-3 h-5 w-full max-w-3xl" />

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
          </div>

          <SkeletonCard>
            <SkeletonBlock className="mt-6 h-128 w-full rounded-2xl" />

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <SkeletonBlock className="h-11 w-full" />

              <SkeletonBlock className="h-11 w-full" />

              <SkeletonBlock className="h-11 w-full" />

              <SkeletonBlock className="h-11 w-full" />
            </div>
          </SkeletonCard>
        </div>
      </section>
    </main>
  );
}