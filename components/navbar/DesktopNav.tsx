"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { toolSegments } from "@/data/tool-segments";

export default function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-1 lg:flex"
    >
      {toolSegments.map((segment) => {
        const isActive =
          pathname === segment.href ||
          (segment.href !== "/" &&
            pathname.startsWith(
              `${segment.href}/`,
            )) ||
          segment.tools.some(
            (tool) =>
              pathname === tool.href ||
              pathname.startsWith(
                `${tool.href}/`,
              ),
          );

        return (
          <div
            key={segment.slug}
            className="group relative"
          >
            <Link
              href={segment.href}
              aria-current={
                isActive ? "page" : undefined
              }
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
              }`}
            >
              {segment.shortName}
              <span
                aria-hidden="true"
                className="text-[10px] text-slate-400"
              >
                ▼
              </span>
            </Link>

            <div className={`invisible absolute left-1/2 top-full z-50 -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 ${segment.slug === "convert" ? "w-[42rem]" : "w-80"}`}>
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/10">
                <div className="px-3 pb-3 pt-2">
                  <p className="font-bold text-slate-950">
                    {segment.name}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {segment.description}
                  </p>
                </div>

                <div className={segment.slug === "convert" ? "grid grid-cols-2 gap-1" : "space-y-1"}>
                  {segment.tools.map((tool) => (
                      <Link
                        key={tool.href}
                        href={tool.href}
                        className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                      >
                        {tool.title}
                        <span aria-hidden="true">
                          →
                        </span>
                      </Link>
                    ))}
                </div>

                <Link
                  href={segment.href}
                  className="mt-2 flex items-center justify-center rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  View all {segment.name}
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
