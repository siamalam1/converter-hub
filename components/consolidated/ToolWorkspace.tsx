"use client";

import type { ReactNode } from "react";
import { useState } from "react";

export type WorkspaceTab = {
  id: string;
  label: string;
  description: string;
  content: ReactNode;
};

type ToolWorkspaceProps = {
  label: string;
  title: string;
  description: string;
  tabs: WorkspaceTab[];
};

export default function ToolWorkspace({ label, title, description, tabs }: ToolWorkspaceProps) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const activeTab = tabs.find((tab) => tab.id === activeId) ?? tabs[0];

  if (!activeTab) return null;

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-800 bg-slate-950">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-300">{label}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300 sm:text-lg">{description}</p>
          <div className="mt-8 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={`${title} operations`}>
            {tabs.map((tab) => {
              const selected = tab.id === activeTab.id;
              return (
                <button key={tab.id} type="button" role="tab" aria-selected={selected} onClick={() => setActiveId(tab.id)} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${selected ? "bg-blue-500 text-white" : "border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white"}`}>
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-black text-slate-950">{activeTab.label}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{activeTab.description}</p>
        </div>
        <div role="tabpanel" aria-label={activeTab.label}>{activeTab.content}</div>
      </section>
    </main>
  );
}
