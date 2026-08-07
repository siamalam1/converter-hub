import Link from "next/link";

import type { ToolSegment } from "@/data/tool-segments";

type ActionHubPageProps = {
  segment: ToolSegment;
};

export default function ActionHubPage({
  segment,
}: ActionHubPageProps) {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-14 sm:py-20">
          <Link
            href="/"
            className="text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            ← All tools
          </Link>
          <p className="mt-8 text-sm font-black uppercase tracking-[0.2em] text-blue-700">
            AM Converter Tools workspace
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
            {segment.name} tools
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            {segment.description} Choose a tool once—its existing URL stays
            stable while this hub keeps discovery simple.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {segment.tools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl"
            >
              <span className="inline-flex min-w-12 items-center justify-center rounded-xl bg-blue-50 px-3 py-2 text-sm font-black text-blue-700">
                {tool.emoji}
              </span>
              <h2 className="mt-5 text-xl font-bold text-slate-950 group-hover:text-blue-700">
                {tool.title}
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                {tool.description}
              </p>
              <span className="mt-6 inline-flex font-bold text-blue-700">
                Open tool →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
