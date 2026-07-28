import Link from "next/link";

export default function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-gray-200 bg-gray-900 text-white"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
        <div>
          <h3 className="text-2xl font-bold text-blue-400">
            ConverterHub
          </h3>

          <p className="mt-2 text-gray-400">
            Fast, secure and modern file conversion platform.
          </p>
        </div>

        <nav className="flex gap-6 text-gray-300">
          <Link href="/">Home</Link>
          <Link href="#features">Features</Link>
          <Link href="#about">About</Link>
          <Link href="#contact">Contact</Link>
        </nav>
      </div>

      <div className="border-t border-gray-800 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} ConverterHub. All rights reserved.
      </div>
    </footer>
  );
}