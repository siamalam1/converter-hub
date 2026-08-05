import Link from "next/link";

import type { FileConverterFormat } from "@/lib/file-converter/types";
import { isCatalogOnlyInput } from "@/data/file-converter-support";

type FormatGridProps = {
  categorySlug: string;
  formats: readonly FileConverterFormat[];
};

export default function FormatGrid({
  categorySlug,
  formats,
}: FormatGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
      {formats.map((format) => {
        const catalogOnly =
          isCatalogOnlyInput(
            categorySlug,
            format.extension,
          );

        return (
          <Link
            key={format.extension}
            href={`/converter/file-converter/${categorySlug}/${format.extension}`}
            title={
              catalogOnly
                ? "Catalogued format; the installed self-hosted engine cannot read this input yet."
                : undefined
            }
            className={`relative rounded-xl border bg-white px-3 py-4 text-center font-mono text-sm font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              catalogOnly
                ? "border-amber-200 text-slate-600 hover:border-amber-400"
                : "border-slate-200 text-slate-800 hover:border-blue-400 hover:text-blue-700"
            }`}
          >
            {format.label}
            {catalogOnly ? (
              <span className="mt-1 block font-sans text-[9px] font-black uppercase tracking-wide text-amber-700">
                Engine limited
              </span>
            ) : null}
          </Link>
        );
      })}
    </div>
  );
}
