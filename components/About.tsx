import {
  TOOL_CATEGORY_COUNT,
  TOTAL_TOOL_COUNT,
} from "@/data/tool-counts";

export default function About() {
  return (
    <section
      id="about"
      className="bg-white py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-600">
            About ConverterHub
          </span>

          <h2 className="mt-6 text-4xl font-bold text-gray-900">
            Practical Tools in One Place
          </h2>

          <p className="mt-6 text-lg leading-8 text-gray-600">
            ConverterHub brings together focused tools for images, PDFs,
            text, QR codes, SEO tasks, units, and currencies in a clean,
            modern interface.
          </p>

          <p className="mt-4 text-lg leading-8 text-gray-600">
            Many file operations run locally in your browser, and every tool
            can be used without creating an account.
          </p>
        </div>

        <div className="rounded-3xl bg-linear-to-br from-blue-600 to-indigo-700 p-10 text-white shadow-xl">
          <h3 className="text-3xl font-bold">
            Built for Clear, Everyday Tasks
          </h3>

          <p className="mt-6 leading-8 text-blue-100">
            The published feature set is described directly—without
            unverified usage, uptime, or support claims.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-6">
            <div>
              <h4 className="text-4xl font-bold">
                {TOTAL_TOOL_COUNT}
              </h4>
              <p className="mt-2 text-blue-100">
                Available Tools
              </p>
            </div>

            <div>
              <h4 className="text-4xl font-bold">
                {TOOL_CATEGORY_COUNT}
              </h4>
              <p className="mt-2 text-blue-100">
                Tool Categories
              </p>
            </div>

            <div>
              <h4 className="text-4xl font-bold">Local</h4>
              <p className="mt-2 text-blue-100">
                File Processing
              </p>
            </div>

            <div>
              <h4 className="text-4xl font-bold">No</h4>
              <p className="mt-2 text-blue-100">
                Account Required
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
