import type { Metadata } from "next";

import UnitConverter from "@/components/unit-converter/UnitConverter";

export const metadata: Metadata = {
  alternates: {
    canonical: "/converter/unit-converter",
  },
  title: "Unit Converter — Convert Measurements Online",
  description:
    "Convert length, weight, temperature, area, volume, speed, time, and data storage units instantly with this free online unit converter.",
};

export default function UnitConverterPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Converter Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Unit Converter
          </h1>

          <p className="mx-auto mt-4 max-w-3xl text-base leading-7 text-gray-600 sm:text-lg">
            Convert values between common metric, imperial, temperature,
            time, speed, volume, area, and digital storage units.
            Calculations update instantly as you enter a value or change
            the selected units.
          </p>
        </div>
      </section>

      <UnitConverter />

      <section
        aria-labelledby="supported-conversions-heading"
        className="border-t border-gray-200 bg-gray-50"
      >
        <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2
              id="supported-conversions-heading"
              className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl"
            >
              Supported unit conversions
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600 sm:text-base">
              Choose from eight measurement categories containing
              commonly used metric, imperial, decimal, and binary units.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-2xl border border-gray-200 bg-white p-5">
              <span aria-hidden="true" className="text-2xl">
                📏
              </span>

              <h3 className="mt-3 font-semibold text-gray-900">
                Length and area
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Convert metric and imperial distances, land areas, and
                surface measurements.
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-5">
              <span aria-hidden="true" className="text-2xl">
                ⚖️
              </span>

              <h3 className="mt-3 font-semibold text-gray-900">
                Weight and volume
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Convert mass, liquid capacity, cooking measurements, and
                cubic volume units.
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-5">
              <span aria-hidden="true" className="text-2xl">
                🌡️
              </span>

              <h3 className="mt-3 font-semibold text-gray-900">
                Temperature and speed
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Convert Celsius, Fahrenheit, Kelvin, road speeds, and
                nautical speeds.
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-5">
              <span aria-hidden="true" className="text-2xl">
                💾
              </span>

              <h3 className="mt-3 font-semibold text-gray-900">
                Time and data
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Convert durations and decimal or binary digital storage
                measurements.
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
