import {
  TOOL_CATEGORY_COUNT,
  TOTAL_FORMAT_CONVERTER_COUNT,
  TOTAL_TOOL_COUNT,
} from "@/data/tool-counts";

export default function About() {
  return (
    <section
      id="about"
      className="bg-white py-20 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-700">
            A calmer tool platform
          </p>
          <h2 className="mt-5 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Broad capability, without a maze of changing pages.
          </h2>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            AM Converter Tools keeps existing tool URLs stable while action hubs,
            global search, and the universal converter make discovery fast.
          </p>
          <p className="mt-4 text-lg leading-8 text-slate-600">
            Browser tools stay focused. File conversions run through engines
            installed on this server, with temporary jobs and protected API
            access available for integrations.
          </p>
        </div>

        <div className="rounded-[2rem] bg-slate-950 p-8 text-white shadow-2xl sm:p-10">
          <h3 className="text-2xl font-black">
            One consistent directory
          </h3>
          <div className="mt-8 grid grid-cols-2 gap-5">
            {[
              [TOTAL_FORMAT_CONVERTER_COUNT, "Format inputs"],
              [TOTAL_TOOL_COUNT, "Focused tools"],
              [TOOL_CATEGORY_COUNT, "Action hubs"],
              ["1 hour", "Temporary jobs"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <p className="text-3xl font-black text-blue-300">
                  {value}
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-400">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
