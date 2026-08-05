import Link from "next/link";

import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "ConverterHub API — Secure File Conversion",
  description:
    "Integrate self-hosted file conversion with API keys, asynchronous jobs, CORS controls, and temporary downloads.",
  path: "/developers",
});

const apiFeatures = [
  {
    title: "Protected API keys",
    text: "Only SHA-256 hashes are stored. Keys can be limited, disabled, revoked, and rotated independently.",
  },
  {
    title: "Asynchronous jobs",
    text: "Create a job, poll its status, then download the result without holding a long request open.",
  },
  {
    title: "Isolated ownership",
    text: "A job belongs to the key that created it; another key cannot poll or download that job.",
  },
  {
    title: "Per-key controls",
    text: "Configure allowed browser origins, request rates, upload size, and emergency disable state per integration.",
  },
] as const;

export default function DevelopersPage() {
  return (
    <main className="bg-slate-50">
      <section className="bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-blue-300">
            ConverterHub for developers
          </p>
          <h1 className="mt-5 max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
            Build conversion workflows on your own infrastructure.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
            Use the same local engines as the website through a protected,
            asynchronous API designed for controlled partner access.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/developers/api"
              className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-500"
            >
              Test ConverterHub API
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-5 md:grid-cols-2">
          {apiFeatures.map((feature) => (
            <article
              key={feature.title}
              className="rounded-3xl border border-slate-200 bg-white p-7"
            >
              <h2 className="text-xl font-black text-slate-950">
                {feature.title}
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                {feature.text}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-8">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-700">
            ConverterHub API flow
          </p>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              "POST a multipart file and conversion pair.",
              "Poll the protected job token until it finishes.",
              "Download the output before automatic expiry.",
            ].map((step, index) => (
              <li
                key={step}
                className="rounded-2xl bg-slate-50 p-5"
              >
                <span className="text-sm font-black text-blue-700">
                  0{index + 1}
                </span>
                <p className="mt-3 font-semibold leading-7 text-slate-800">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
