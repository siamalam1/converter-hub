"use client";

import Link from "next/link";
import { useState } from "react";

import { toolSegments } from "@/data/tool-segments";

const utilitySegments = toolSegments.filter((segment) => !["convert", "api"].includes(segment.slug));

export default function ToolCategories() {
  const [activeSlug, setActiveSlug] = useState(utilitySegments[0]?.slug ?? "");
  const activeSegment = utilitySegments.find((segment) => segment.slug === activeSlug) ?? utilitySegments[0];

  if (!activeSegment) return null;

  return (
    <section id="tool-categories" className="bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-400">More than file conversion</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">Use every utility from one simple launcher.</h2>
          <p className="mt-5 text-lg leading-8 text-slate-600">Choose an action, then open one consolidated workspace. Related operations stay together so the page never feels crowded.</p>
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2" role="tablist" aria-label="Utility groups">
          {utilitySegments.map((segment) => (
            <button key={segment.slug} type="button" role="tab" aria-selected={segment.slug === activeSegment.slug} onClick={() => setActiveSlug(segment.slug)} className={`min-w-fit flex-1 rounded-xl px-4 py-3 text-sm font-bold transition ${segment.slug === activeSegment.slug ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>
              {segment.name}
            </button>
          ))}
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-950/5 sm:p-8">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-400">{activeSegment.name}</p>
              <h3 className="mt-2 text-2xl font-black text-slate-950">{activeSegment.description}</h3>
            </div>
            <Link href={activeSegment.href} className="shrink-0 text-sm font-bold text-blue-400 hover:text-blue-300">View section →</Link>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {activeSegment.tools.map((tool) => (
              <Link key={tool.href} href={tool.href} className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-blue-500 hover:bg-blue-500/10">
                <span className="inline-flex min-w-12 items-center justify-center rounded-xl bg-slate-900 px-2 py-2 text-xs font-black text-blue-300">{tool.emoji}</span>
                <span>
                  <strong className="block text-base text-slate-950 group-hover:text-blue-400">{tool.title}</strong>
                  <span className="mt-1 block text-sm leading-6 text-slate-600">{tool.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
