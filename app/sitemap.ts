import type { MetadataRoute } from "next";

import { fileConverterCategories } from "@/data/file-converter-catalog";
import { absoluteSiteUrl } from "@/lib/site-url";

const sitemapRoutes = [
  ["/", "weekly", 1],
  ["/compress", "monthly", 0.9],
  ["/organize", "monthly", 0.9],
  ["/generate", "monthly", 0.9],
  ["/text-tools", "monthly", 0.9],
  ["/developers", "monthly", 0.8],
  ["/developers/api", "monthly", 0.7],
  ["/converter/currency-converter", "weekly", 0.8],
  ["/converter/unit-converter", "monthly", 0.8],
  ["/image-tools/image-compressor", "monthly", 0.8],
  ["/image-tools/image-resizer", "monthly", 0.8],
  ["/pdf-tools/compress-pdf", "monthly", 0.8],
  ["/pdf-tools/pdf-merge", "monthly", 0.8],
  ["/qr-tools/qr-code-generator", "monthly", 0.8],
  ["/seo-tools/meta-tag-generator", "monthly", 0.8],
  ["/seo-tools/robots-txt-generator", "monthly", 0.8],
  ["/text-tools/json-formatter", "monthly", 0.8],
  ["/text-tools/password-generator", "monthly", 0.8],
  ["/text-tools/text-case-converter", "monthly", 0.8],
] as const;

const fileConverterRoutes = [
  { pathname: "/converter/file-converter", changeFrequency: "monthly" as const, priority: 0.9 },
  ...fileConverterCategories.flatMap((category) => [
    { pathname: `/converter/file-converter/${category.slug}`, changeFrequency: "monthly" as const, priority: 0.7 },
    ...category.formats.map((format) => ({ pathname: `/converter/file-converter/${category.slug}/${format.extension}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ]),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const primaryRoutes = sitemapRoutes.map(([pathname, changeFrequency, priority]) => ({
    url: absoluteSiteUrl(pathname),
    changeFrequency,
    priority,
  }));

  return [
    ...primaryRoutes,
    ...fileConverterRoutes.map(({ pathname, changeFrequency, priority }) => ({
      url: absoluteSiteUrl(pathname),
      changeFrequency,
      priority,
    })),
  ];
}
