import Link from "next/link";
import DesktopNav from "./DesktopNav";
import MobileNav from "./MobileNav";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          className="text-2xl font-bold tracking-tight text-blue-600"
        >
          ConverterHub
        </Link>

        <DesktopNav />

        <div className="flex items-center gap-3">
          <Link
            href="/image-tools"
            className="hidden rounded-lg bg-blue-600 px-5 py-2 font-medium text-white transition hover:bg-blue-700 lg:inline-flex"
          >
            Get Started
          </Link>

          <MobileNav />
        </div>
      </div>
    </header>
  );
}