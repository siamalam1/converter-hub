import type {
  SitemapChangeFrequency,
  SitemapFormData,
  SitemapGlobalSettings,
  SitemapPreset,
  SitemapSortMode,
  SitemapUrlEntry,
} from "./sitemap-generator-types";

export const SITEMAP_XML_NAMESPACE =
  "http://www.sitemaps.org/schemas/sitemap/0.9";

export const SITEMAP_DOWNLOAD_FILENAME =
  "sitemap.xml";

export const SITEMAP_MAX_URL_ENTRIES =
  5_000;

export const SITEMAP_MAX_BULK_IMPORT_ENTRIES =
  5_000;

export const SITEMAP_MAX_URL_LENGTH =
  2_048;

export const SITEMAP_MAX_NOTE_LENGTH =
  300;

export const SITEMAP_MAX_BULK_INPUT_LENGTH =
  1_000_000;

export const SITEMAP_MIN_PRIORITY =
  0;

export const SITEMAP_MAX_PRIORITY =
  1;

export const SITEMAP_DEFAULT_PRIORITY =
  "0.8";

export const SITEMAP_HOMEPAGE_PRIORITY =
  "1.0";

export const SITEMAP_XML_DECLARATION =
  '<?xml version="1.0" encoding="UTF-8"?>';

export const SITEMAP_CHANGE_FREQUENCY_OPTIONS: ReadonlyArray<{
  value: SitemapChangeFrequency;
  label: string;
  description: string;
}> = [
  {
    value: "",
    label: "Use default",
    description:
      "Use the default change frequency selected in global settings.",
  },
  {
    value: "always",
    label: "Always",
    description:
      "The page may change every time it is accessed.",
  },
  {
    value: "hourly",
    label: "Hourly",
    description:
      "The page may change several times per day.",
  },
  {
    value: "daily",
    label: "Daily",
    description:
      "The page is expected to change most days.",
  },
  {
    value: "weekly",
    label: "Weekly",
    description:
      "The page is expected to change approximately once per week.",
  },
  {
    value: "monthly",
    label: "Monthly",
    description:
      "The page is expected to change approximately once per month.",
  },
  {
    value: "yearly",
    label: "Yearly",
    description:
      "The page changes rarely.",
  },
  {
    value: "never",
    label: "Never",
    description:
      "The archived page is not expected to change.",
  },
];

export const SITEMAP_DEFAULT_CHANGE_FREQUENCY_OPTIONS: ReadonlyArray<{
  value: SitemapChangeFrequency;
  label: string;
}> = [
  {
    value: "",
    label: "No default",
  },
  {
    value: "always",
    label: "Always",
  },
  {
    value: "hourly",
    label: "Hourly",
  },
  {
    value: "daily",
    label: "Daily",
  },
  {
    value: "weekly",
    label: "Weekly",
  },
  {
    value: "monthly",
    label: "Monthly",
  },
  {
    value: "yearly",
    label: "Yearly",
  },
  {
    value: "never",
    label: "Never",
  },
];

export const SITEMAP_PRIORITY_OPTIONS: ReadonlyArray<{
  value: string;
  label: string;
  description: string;
}> = [
  {
    value: "",
    label: "Use default",
    description:
      "Use the default priority selected in global settings.",
  },
  {
    value: "1.0",
    label: "1.0 — Highest",
    description:
      "Usually suitable for the homepage or the most important canonical page.",
  },
  {
    value: "0.9",
    label: "0.9 — Very high",
    description:
      "Suitable for highly important landing pages.",
  },
  {
    value: "0.8",
    label: "0.8 — High",
    description:
      "A common priority for important website sections.",
  },
  {
    value: "0.7",
    label: "0.7 — Above average",
    description:
      "Suitable for useful secondary pages.",
  },
  {
    value: "0.6",
    label: "0.6 — Medium-high",
    description:
      "Suitable for regular content pages.",
  },
  {
    value: "0.5",
    label: "0.5 — Normal",
    description:
      "The protocol default for ordinary pages.",
  },
  {
    value: "0.4",
    label: "0.4 — Medium-low",
    description:
      "Suitable for pages with lower relative importance.",
  },
  {
    value: "0.3",
    label: "0.3 — Low",
    description:
      "Suitable for less important or supporting pages.",
  },
  {
    value: "0.2",
    label: "0.2 — Very low",
    description:
      "Suitable for rarely visited utility pages.",
  },
  {
    value: "0.1",
    label: "0.1 — Minimal",
    description:
      "Suitable for pages with very low relative importance.",
  },
  {
    value: "0.0",
    label: "0.0 — Lowest",
    description:
      "The lowest relative priority.",
  },
];

export const SITEMAP_DEFAULT_PRIORITY_OPTIONS: ReadonlyArray<{
  value: string;
  label: string;
}> = [
  {
    value: "",
    label: "No default",
  },
  {
    value: "1.0",
    label: "1.0",
  },
  {
    value: "0.9",
    label: "0.9",
  },
  {
    value: "0.8",
    label: "0.8",
  },
  {
    value: "0.7",
    label: "0.7",
  },
  {
    value: "0.6",
    label: "0.6",
  },
  {
    value: "0.5",
    label: "0.5",
  },
  {
    value: "0.4",
    label: "0.4",
  },
  {
    value: "0.3",
    label: "0.3",
  },
  {
    value: "0.2",
    label: "0.2",
  },
  {
    value: "0.1",
    label: "0.1",
  },
  {
    value: "0.0",
    label: "0.0",
  },
];

export const SITEMAP_SORT_OPTIONS: ReadonlyArray<{
  value: SitemapSortMode;
  label: string;
  description: string;
}> = [
  {
    value: "none",
    label: "Keep current order",
    description:
      "Preserve the order in which URL entries were entered.",
  },
  {
    value: "alphabetical",
    label: "Alphabetical URL order",
    description:
      "Sort normalized URLs alphabetically.",
  },
  {
    value: "host",
    label: "Group by host",
    description:
      "Sort entries by hostname and then by URL.",
  },
  {
    value: "priority",
    label: "Highest priority first",
    description:
      "Sort entries by effective priority from highest to lowest.",
  },
];

export const DEFAULT_SITEMAP_GLOBAL_SETTINGS: SitemapGlobalSettings =
  {
    includeLastModified: true,
    includeChangeFrequency: true,
    includePriority: true,
    defaultLastModified: "",
    defaultChangeFrequency: "weekly",
    defaultPriority:
      SITEMAP_DEFAULT_PRIORITY,
    normalizeUrls: true,
    removeHashFragments: true,
    removeTrailingSlash: false,
    sortMode: "none",
  };

export function createDefaultSitemapUrlEntry(
  id = "sitemap-url-1",
): SitemapUrlEntry {
  return {
    id,
    url: "",
    lastModified: "",
    changeFrequency: "",
    priority: "",
    note: "",
  };
}

export const DEFAULT_SITEMAP_FORM_DATA: SitemapFormData =
  {
    urlEntries: [
      createDefaultSitemapUrlEntry(),
    ],
    globalSettings: {
      ...DEFAULT_SITEMAP_GLOBAL_SETTINGS,
    },
    bulkInput: "",
  };

export const SITEMAP_SAMPLE_FORM_DATA: SitemapFormData =
  {
    urlEntries: [
      {
        id: "sample-homepage",
        url: "https://example.com/",
        lastModified: "2026-07-25",
        changeFrequency: "weekly",
        priority: "1.0",
        note: "Homepage",
      },
      {
        id: "sample-about",
        url: "https://example.com/about",
        lastModified: "2026-07-20",
        changeFrequency: "monthly",
        priority: "0.8",
        note: "About page",
      },
      {
        id: "sample-services",
        url: "https://example.com/services",
        lastModified: "2026-07-22",
        changeFrequency: "weekly",
        priority: "0.8",
        note: "Services overview",
      },
      {
        id: "sample-blog",
        url: "https://example.com/blog",
        lastModified: "2026-07-24",
        changeFrequency: "daily",
        priority: "0.7",
        note: "Blog archive",
      },
      {
        id: "sample-contact",
        url: "https://example.com/contact",
        lastModified: "2026-07-18",
        changeFrequency: "monthly",
        priority: "0.6",
        note: "Contact page",
      },
    ],
    globalSettings: {
      includeLastModified: true,
      includeChangeFrequency: true,
      includePriority: true,
      defaultLastModified: "",
      defaultChangeFrequency: "weekly",
      defaultPriority:
        SITEMAP_DEFAULT_PRIORITY,
      normalizeUrls: true,
      removeHashFragments: true,
      removeTrailingSlash: false,
      sortMode: "none",
    },
    bulkInput: "",
  };

export const SITEMAP_PRESETS: ReadonlyArray<SitemapPreset> =
  [
    {
      id: "small-business",
      name: "Small business website",
      icon: "🏢",
      description:
        "A starter Sitemap for a homepage, about page, services, contact page and blog.",
      values: {
        urlEntries: [
          {
            id: "small-business-home",
            url: "https://example.com/",
            lastModified: "",
            changeFrequency: "weekly",
            priority: "1.0",
            note: "Homepage",
          },
          {
            id: "small-business-about",
            url: "https://example.com/about",
            lastModified: "",
            changeFrequency: "monthly",
            priority: "0.8",
            note: "About page",
          },
          {
            id: "small-business-services",
            url: "https://example.com/services",
            lastModified: "",
            changeFrequency: "weekly",
            priority: "0.8",
            note: "Services page",
          },
          {
            id: "small-business-blog",
            url: "https://example.com/blog",
            lastModified: "",
            changeFrequency: "weekly",
            priority: "0.7",
            note: "Blog archive",
          },
          {
            id: "small-business-contact",
            url: "https://example.com/contact",
            lastModified: "",
            changeFrequency: "monthly",
            priority: "0.6",
            note: "Contact page",
          },
        ],
        globalSettings: {
          ...DEFAULT_SITEMAP_GLOBAL_SETTINGS,
        },
        bulkInput: "",
      },
    },
    {
      id: "blog",
      name: "Blog website",
      icon: "✍️",
      description:
        "A Sitemap starter for a blog homepage, archive, categories, author page and example article.",
      values: {
        urlEntries: [
          {
            id: "blog-home",
            url: "https://example.com/",
            lastModified: "",
            changeFrequency: "daily",
            priority: "1.0",
            note: "Blog homepage",
          },
          {
            id: "blog-archive",
            url: "https://example.com/blog",
            lastModified: "",
            changeFrequency: "daily",
            priority: "0.9",
            note: "Blog archive",
          },
          {
            id: "blog-categories",
            url: "https://example.com/categories",
            lastModified: "",
            changeFrequency: "weekly",
            priority: "0.7",
            note: "Category archive",
          },
          {
            id: "blog-author",
            url: "https://example.com/author/editor",
            lastModified: "",
            changeFrequency: "weekly",
            priority: "0.6",
            note: "Author archive",
          },
          {
            id: "blog-post",
            url: "https://example.com/blog/example-article",
            lastModified: "",
            changeFrequency: "monthly",
            priority: "0.8",
            note: "Example blog post",
          },
        ],
        globalSettings: {
          ...DEFAULT_SITEMAP_GLOBAL_SETTINGS,
          defaultChangeFrequency: "weekly",
          defaultPriority: "0.7",
        },
        bulkInput: "",
      },
    },
    {
      id: "ecommerce",
      name: "E-commerce website",
      icon: "🛒",
      description:
        "A Sitemap starter for products, categories, collections and important store pages.",
      values: {
        urlEntries: [
          {
            id: "ecommerce-home",
            url: "https://example.com/",
            lastModified: "",
            changeFrequency: "daily",
            priority: "1.0",
            note: "Store homepage",
          },
          {
            id: "ecommerce-products",
            url: "https://example.com/products",
            lastModified: "",
            changeFrequency: "daily",
            priority: "0.9",
            note: "Products archive",
          },
          {
            id: "ecommerce-product",
            url: "https://example.com/products/example-product",
            lastModified: "",
            changeFrequency: "daily",
            priority: "0.8",
            note: "Example product",
          },
          {
            id: "ecommerce-category",
            url: "https://example.com/category/example-category",
            lastModified: "",
            changeFrequency: "weekly",
            priority: "0.8",
            note: "Example category",
          },
          {
            id: "ecommerce-collection",
            url: "https://example.com/collections/featured",
            lastModified: "",
            changeFrequency: "weekly",
            priority: "0.7",
            note: "Featured collection",
          },
          {
            id: "ecommerce-contact",
            url: "https://example.com/contact",
            lastModified: "",
            changeFrequency: "monthly",
            priority: "0.5",
            note: "Contact page",
          },
        ],
        globalSettings: {
          ...DEFAULT_SITEMAP_GLOBAL_SETTINGS,
          defaultChangeFrequency: "daily",
          defaultPriority: "0.8",
        },
        bulkInput: "",
      },
    },
    {
      id: "portfolio",
      name: "Portfolio website",
      icon: "🎨",
      description:
        "A compact Sitemap for a creative portfolio, projects, about page and contact page.",
      values: {
        urlEntries: [
          {
            id: "portfolio-home",
            url: "https://example.com/",
            lastModified: "",
            changeFrequency: "monthly",
            priority: "1.0",
            note: "Portfolio homepage",
          },
          {
            id: "portfolio-projects",
            url: "https://example.com/projects",
            lastModified: "",
            changeFrequency: "weekly",
            priority: "0.9",
            note: "Projects archive",
          },
          {
            id: "portfolio-project",
            url: "https://example.com/projects/example-project",
            lastModified: "",
            changeFrequency: "monthly",
            priority: "0.8",
            note: "Example project",
          },
          {
            id: "portfolio-about",
            url: "https://example.com/about",
            lastModified: "",
            changeFrequency: "yearly",
            priority: "0.7",
            note: "About page",
          },
          {
            id: "portfolio-contact",
            url: "https://example.com/contact",
            lastModified: "",
            changeFrequency: "yearly",
            priority: "0.6",
            note: "Contact page",
          },
        ],
        globalSettings: {
          ...DEFAULT_SITEMAP_GLOBAL_SETTINGS,
          defaultChangeFrequency: "monthly",
          defaultPriority: "0.7",
        },
        bulkInput: "",
      },
    },
    {
      id: "news",
      name: "News website",
      icon: "📰",
      description:
        "A frequently updated Sitemap starter for a news homepage, sections and recent article pages.",
      warning:
        "Large publishing websites may need multiple Sitemap files and a Sitemap index.",
      values: {
        urlEntries: [
          {
            id: "news-home",
            url: "https://example.com/",
            lastModified: "",
            changeFrequency: "hourly",
            priority: "1.0",
            note: "News homepage",
          },
          {
            id: "news-latest",
            url: "https://example.com/latest",
            lastModified: "",
            changeFrequency: "hourly",
            priority: "0.9",
            note: "Latest news archive",
          },
          {
            id: "news-world",
            url: "https://example.com/world",
            lastModified: "",
            changeFrequency: "hourly",
            priority: "0.8",
            note: "World news section",
          },
          {
            id: "news-business",
            url: "https://example.com/business",
            lastModified: "",
            changeFrequency: "hourly",
            priority: "0.8",
            note: "Business section",
          },
          {
            id: "news-article",
            url: "https://example.com/news/example-story",
            lastModified: "",
            changeFrequency: "daily",
            priority: "0.8",
            note: "Example news article",
          },
        ],
        globalSettings: {
          ...DEFAULT_SITEMAP_GLOBAL_SETTINGS,
          defaultChangeFrequency: "hourly",
          defaultPriority: "0.8",
        },
        bulkInput: "",
      },
    },
    {
      id: "custom-starter",
      name: "Custom starter",
      icon: "⚙️",
      description:
        "Start with one empty URL entry and configure every option manually.",
      values: {
        urlEntries: [
          {
            id: "custom-starter-url",
            url: "",
            lastModified: "",
            changeFrequency: "",
            priority: "",
            note: "",
          },
        ],
        globalSettings: {
          ...DEFAULT_SITEMAP_GLOBAL_SETTINGS,
        },
        bulkInput: "",
      },
    },
  ];