import Link from "next/link";

const navLinks = [
  { name: "Image Tools", href: "/image-tools" },
  { name: "PDF Tools", href: "/pdf-tools" },
  { name: "QR Tools", href: "/qr-tools" },
  { name: "Converter", href: "/converter" },
  { name: "Text Tools", href: "/text-tools" },
  { name: "SEO Tools", href: "/seo-tools" },
  { name: "About", href: "/#about" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-2xl font-bold tracking-tight text-blue-600"
        >
          ConverterHub
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-gray-700 transition hover:text-blue-600"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <Link
          href="/image-tools"
          className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white transition hover:bg-blue-700"
        >
          Get Started
        </Link>
      </div>
    </header>
  );
}