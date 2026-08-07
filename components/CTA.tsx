import Link from "next/link";

export default function CTA() {
  return (
    <section className="bg-blue-600 py-20 text-white">
      <div className="mx-auto max-w-5xl px-6 text-center">
        <h2 className="text-4xl font-black tracking-tight md:text-5xl">
          One upload. One clear workflow.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-blue-100">
          Start from the universal converter or build a protected API request
          for your application—without changing the underlying tool URLs.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/converter/file-converter"
            className="rounded-xl bg-white px-7 py-3.5 font-bold text-blue-700 hover:bg-blue-50"
          >
            Convert a file
          </Link>
          <Link
            href="/developers/api"
            className="rounded-xl border border-white/30 px-7 py-3.5 font-bold text-white hover:bg-white/10"
          >
            Explore AM Converter Tools
          </Link>
        </div>
      </div>
    </section>
  );
}
