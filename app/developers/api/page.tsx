import Link from "next/link";

import ApiExplorer from "@/components/developers/ApiExplorer";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "ConverterHub API Tester",
  description:
    "Choose a conversion pair and generate cURL, JavaScript, or Python code for the ConverterHub API.",
  path: "/developers/api",
});

export default function ApiExplorerPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
        <Link
          href="/developers"
          className="text-sm font-bold text-blue-700"
        >
          ← API overview
        </Link>
        <h1 className="mt-7 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
          ConverterHub API Tester
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
          Select a real catalog input and an engine-supported output. The
          generated examples use your deployment URL and private API key.
        </p>

        <div className="mt-10">
          <ApiExplorer />
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Create", "POST /api/file-converter/jobs"],
            ["Poll", "GET /api/file-converter/jobs/{token}"],
            ["Download", "GET /api/file-converter/download/{token}"],
          ].map(([label, endpoint]) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <p className="text-sm font-black text-blue-700">
                {label}
              </p>
              <code className="mt-2 block break-all text-sm text-slate-700">
                {endpoint}
              </code>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
