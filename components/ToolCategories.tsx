import Link from "next/link";

type Category = {
  emoji: string;
  title: string;
  description: string;
  href: string;
  tools: string[];
};

const categories: Category[] = [
  {
    emoji: "🖼️",
    title: "Image Tools",
    description:
      "Optimize, resize, convert and enhance your images in seconds.",
    href: "/image-tools",
    tools: [
      "Image Compressor",
      "Image Resizer",
      "Image Cropper",
      "Image Converter",
      "Image to PDF",
    ],
  },
  {
    emoji: "📄",
    title: "PDF Tools",
    description:
      "Complete PDF toolkit for everyday productivity.",
    href: "/pdf-tools",
    tools: [
      "PDF Merge",
      "PDF Split",
      "Compress PDF",
      "PDF to Word",
      "Word to PDF",
      "PDF to JPG",
      "PDF to PowerPoint",
    ],
  },
  {
    emoji: "📱",
    title: "QR Tools",
    description:
      "Generate QR codes and barcodes instantly.",
    href: "/qr-tools",
    tools: [
      "QR Code Generator",
      "Barcode Generator",
    ],
  },
  {
    emoji: "🔄",
    title: "Converter",
    description:
      "Convert units and currencies quickly.",
    href: "/converter",
    tools: [
      "Unit Converter",
      "Currency Converter",
    ],
  },
  {
    emoji: "📝",
    title: "Text Tools",
    description:
      "Useful tools for developers, writers and creators.",
    href: "/text-tools",
    tools: [
      "Password Generator",
      "Text Case Converter",
      "Word Counter",
      "Character Counter",
      "Remove Duplicate Lines",
      "JSON Formatter",
      "XML Formatter",
    ],
  },
  {
    emoji: "🚀",
    title: "SEO Tools",
    description:
      "Generate SEO resources for modern websites.",
    href: "/seo-tools",
    tools: [
      "Meta Tag Generator",
      "Robots.txt Generator",
      "Sitemap Generator",
      "Open Graph Generator",
      "Twitter Card Generator",
      "Slug Generator",
    ],
  },
];

export default function ToolCategories() {
  return (
    <section
      id="tool-categories"
      className="bg-gray-50 py-24"
    >
      <div className="mx-auto max-w-7xl px-6">

        <div className="mx-auto mb-16 max-w-3xl text-center">

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            All-in-One Toolkit
          </span>

          <h2 className="mt-6 text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
            Tool Categories
          </h2>

          <p className="mt-6 text-lg leading-8 text-gray-600">
            Everything you need to convert, optimize, generate and manage files
            and content in one modern platform.
          </p>

        </div>

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">

          {categories.map((category) => (
            <article
              key={category.title}
              className="group flex flex-col rounded-3xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
            > 
<div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-3xl shadow-lg">
                {category.emoji}
              </div>

              <h3 className="mt-6 text-2xl font-bold text-gray-900">
                {category.title}
              </h3>

              <p className="mt-3 text-gray-600 leading-7">
                {category.description}
              </p>

              <ul className="mt-8 space-y-3 flex-1">
                {category.tools.map((tool) => (
                  <li
                    key={tool}
                    className="flex items-center gap-3 text-gray-700"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                      ✓
                    </span>

                    <span>{tool}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={category.href}
                className="mt-8 inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-blue-700 hover:shadow-lg"
              >
                Explore Tools
                <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </article>
          ))} 
</div>
      </div>
    </section>
  );
} 