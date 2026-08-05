import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-[1fr_auto]">
        <div>
          <h2 className="text-2xl font-black">
            Converter
            <span className="text-blue-400">
              Hub
            </span>
          </h2>
          <p className="mt-3 max-w-md leading-7 text-slate-400">
            One organized workspace for conversion, compression,
            generation, file organization, text, data, and API workflows.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm font-semibold text-slate-300 sm:grid-cols-3"
        >
          <Link href="/converter/file-converter">
            Convert
          </Link>
          <Link href="/compress">
            Compress
          </Link>
          <Link href="/organize">
            Organize
          </Link>
          <Link href="/generate">
            Generate
          </Link>
          <Link href="/text-tools">
            Text &amp; Data
          </Link>
          <Link href="/developers">
            API
          </Link>
        </nav>
      </div>

      <div className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} ConverterHub. All rights reserved.
      </div>
    </footer>
  );
}
