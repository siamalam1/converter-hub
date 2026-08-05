"use client";

import Link from "next/link";
import { useState } from "react";

import { toolSegments } from "@/data/tool-segments";

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Toggle navigation menu"
        aria-expanded={isOpen}
        onClick={() =>
          setIsOpen((current) => !current)
        }
        className="rounded-xl border border-slate-200 p-2.5 text-slate-700 transition hover:bg-slate-100"
      >
        <span
          aria-hidden="true"
          className="block w-6 text-xl leading-none"
        >
          {isOpen ? "×" : "☰"}
        </span>
      </button>

      {isOpen ? (
        <div className="absolute inset-x-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 bg-white p-4 shadow-xl">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto grid max-w-3xl gap-3"
          >
            {toolSegments.map((segment) => (
              <details
                key={segment.slug}
                className="rounded-2xl border border-slate-200 bg-slate-50"
              >
                <summary className="cursor-pointer list-none px-4 py-3 font-bold text-slate-900">
                  <span className="flex items-center justify-between">
                    {segment.name}
                    <span
                      aria-hidden="true"
                      className="text-slate-400"
                    >
                      +
                    </span>
                  </span>
                </summary>
                <div className="grid gap-1 border-t border-slate-200 bg-white p-2">
                  {segment.tools.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      onClick={() =>
                        setIsOpen(false)
                      }
                      className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {tool.title}
                    </Link>
                  ))}
                  <Link
                    href={segment.href}
                    onClick={() =>
                      setIsOpen(false)
                    }
                    className="mt-1 rounded-xl bg-slate-950 px-3 py-2.5 text-center text-sm font-bold text-white"
                  >
                    View all
                  </Link>
                </div>
              </details>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
