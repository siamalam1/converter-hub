import Link from "next/link";
import DesktopNav from "./DesktopNav";
import MobileNav from "./MobileNav";
import ThemeToggle from "@/components/theme/ThemeToggle";
import AccountMenu from "./AccountMenu";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 text-xl font-black tracking-tight text-slate-950 sm:text-2xl"
        >
          AM Converter <span className="text-blue-600">Tools</span>
        </Link>

        <DesktopNav />

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <AccountMenu />

          <Link
            href="/converter/file-converter"
            className="hidden rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 xl:inline-flex"
          >
            Start converting
          </Link>

          <MobileNav />
        </div>
      </div>
    </header>
  );
}
