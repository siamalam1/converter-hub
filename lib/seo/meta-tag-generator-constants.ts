import type {
  MetaRobotsFollowOption,
  MetaRobotsImagePreviewOption,
  MetaRobotsIndexOption,
  MetaRobotsSnippetOption,
  MetaRobotsVideoPreviewOption,
  MetaTagCharacterLimit,
  MetaTagFormData,
  MetaTagPreset,
  MetaTagSelectOption,
} from "@/lib/seo/meta-tag-generator-types";

export const META_TAG_TITLE_LIMITS:
  MetaTagCharacterLimit = {
    minimum: 1,
    recommendedMinimum: 30,
    recommendedMaximum: 60,
    maximum: 70,
  };

export const META_TAG_DESCRIPTION_LIMITS:
  MetaTagCharacterLimit = {
    minimum: 1,
    recommendedMinimum: 120,
    recommendedMaximum: 160,
    maximum: 200,
  };

export const META_TAG_AUTHOR_MAX_LENGTH =
  100;

export const META_TAG_KEYWORDS_MAX_LENGTH =
  500;

export const META_TAG_APPLICATION_NAME_MAX_LENGTH =
  100;

export const META_TAG_GENERATOR_MAX_LENGTH =
  100;

export const META_TAG_MAX_KEYWORD_COUNT =
  20;

export const META_TAG_DEFAULT_DOWNLOAD_FILENAME =
  "generated-meta-tags.html";

export const META_TAG_RESULT_PLACEHOLDER =
  "<!-- Generated meta tags will appear here -->";

export const DEFAULT_META_ROBOTS_OPTIONS = {
  index:
    "index",

  follow:
    "follow",

  archive:
    true,

  imageIndex:
    true,

  snippet:
    "max-snippet:-1",

  imagePreview:
    "max-image-preview:large",

  videoPreview:
    "max-video-preview:-1",

  translate:
    true,
} as const;

export const DEFAULT_META_TAG_FORM_DATA:
  MetaTagFormData = {
    title:
      "",

    description:
      "",

    keywords:
      "",

    author:
      "",

    canonicalUrl:
      "",

    language:
      "en",

    charset:
      "UTF-8",

    viewport:
      "width=device-width, initial-scale=1",

    themeColor:
      "#ffffff",

    applicationName:
      "",

    generator:
      "AM Converter Tools Meta Tag Generator",

    referrerPolicy:
      "strict-origin-when-cross-origin",

    robots: {
      ...DEFAULT_META_ROBOTS_OPTIONS,
    },
  };

export const META_TAG_CHARSET_OPTIONS:
  MetaTagSelectOption[] = [
    {
      value:
        "UTF-8",

      label:
        "UTF-8",

      description:
        "Recommended for modern websites and multilingual content.",
    },
    {
      value:
        "ISO-8859-1",

      label:
        "ISO-8859-1",

      description:
        "Legacy Western European character encoding.",
    },
    {
      value:
        "windows-1252",

      label:
        "Windows-1252",

      description:
        "Legacy Windows character encoding for Western languages.",
    },
  ];

export const META_TAG_LANGUAGE_OPTIONS:
  MetaTagSelectOption[] = [
    {
      value:
        "en",

      label:
        "English",
    },
    {
      value:
        "bn",

      label:
        "Bengali",
    },
    {
      value:
        "es",

      label:
        "Spanish",
    },
    {
      value:
        "fr",

      label:
        "French",
    },
    {
      value:
        "de",

      label:
        "German",
    },
    {
      value:
        "it",

      label:
        "Italian",
    },
    {
      value:
        "pt",

      label:
        "Portuguese",
    },
    {
      value:
        "hi",

      label:
        "Hindi",
    },
    {
      value:
        "ar",

      label:
        "Arabic",
    },
    {
      value:
        "ja",

      label:
        "Japanese",
    },
    {
      value:
        "ko",

      label:
        "Korean",
    },
    {
      value:
        "zh",

      label:
        "Chinese",
    },
  ];

export const META_TAG_VIEWPORT_OPTIONS:
  MetaTagSelectOption[] = [
    {
      value:
        "width=device-width, initial-scale=1",

      label:
        "Responsive default",

      description:
        "Recommended viewport configuration for responsive websites.",
    },
    {
      value:
        "width=device-width, initial-scale=1, maximum-scale=1",

      label:
        "Maximum scale 1",

      description:
        "Prevents zooming beyond the initial scale.",
    },
    {
      value:
        "width=device-width, initial-scale=1, viewport-fit=cover",

      label:
        "Full-screen safe area",

      description:
        "Useful for devices with display cutouts and safe-area insets.",
    },
  ];

export const META_TAG_REFERRER_POLICY_OPTIONS:
  MetaTagSelectOption[] = [
    {
      value:
        "strict-origin-when-cross-origin",

      label:
        "Strict origin when cross-origin",

      description:
        "Modern browser default with balanced privacy and analytics support.",
    },
    {
      value:
        "no-referrer",

      label:
        "No referrer",

      description:
        "Do not send referrer information.",
    },
    {
      value:
        "no-referrer-when-downgrade",

      label:
        "No referrer when downgrade",

      description:
        "Send referrer unless navigating from HTTPS to HTTP.",
    },
    {
      value:
        "origin",

      label:
        "Origin only",

      description:
        "Send only the website origin.",
    },
    {
      value:
        "origin-when-cross-origin",

      label:
        "Origin when cross-origin",

      description:
        "Send the full URL internally and only origin externally.",
    },
    {
      value:
        "same-origin",

      label:
        "Same origin",

      description:
        "Send referrer information only for same-origin requests.",
    },
    {
      value:
        "strict-origin",

      label:
        "Strict origin",

      description:
        "Send only the origin and block HTTPS-to-HTTP referrer data.",
    },
    {
      value:
        "unsafe-url",

      label:
        "Unsafe URL",

      description:
        "Send the complete URL. This may expose sensitive path information.",
    },
  ];

export const META_TAG_ROBOTS_INDEX_OPTIONS:
  MetaTagSelectOption<MetaRobotsIndexOption>[] =
    [
      {
        value:
          "index",

        label:
          "Index",

        description:
          "Allow search engines to index this page.",
      },
      {
        value:
          "noindex",

        label:
          "Noindex",

        description:
          "Ask search engines not to index this page.",
      },
    ];

export const META_TAG_ROBOTS_FOLLOW_OPTIONS:
  MetaTagSelectOption<MetaRobotsFollowOption>[] =
    [
      {
        value:
          "follow",

        label:
          "Follow",

        description:
          "Allow search engines to follow links on the page.",
      },
      {
        value:
          "nofollow",

        label:
          "Nofollow",

        description:
          "Ask search engines not to follow links on the page.",
      },
    ];

export const META_TAG_ROBOTS_SNIPPET_OPTIONS:
  MetaTagSelectOption<MetaRobotsSnippetOption>[] =
    [
      {
        value:
          "max-snippet:-1",

        label:
          "Unlimited snippet",

        description:
          "Allow search engines to choose an appropriate text snippet length.",
      },
      {
        value:
          "nosnippet",

        label:
          "No snippet",

        description:
          "Prevent search engines from displaying a text snippet.",
      },
    ];

export const META_TAG_ROBOTS_IMAGE_PREVIEW_OPTIONS:
  MetaTagSelectOption<MetaRobotsImagePreviewOption>[] =
    [
      {
        value:
          "max-image-preview:large",

        label:
          "Large image preview",

        description:
          "Allow large image previews in search results.",
      },
      {
        value:
          "max-image-preview:standard",

        label:
          "Standard image preview",

        description:
          "Allow standard-sized image previews.",
      },
      {
        value:
          "max-image-preview:none",

        label:
          "No image preview",

        description:
          "Prevent image previews in search results.",
      },
    ];

export const META_TAG_ROBOTS_VIDEO_PREVIEW_OPTIONS:
  MetaTagSelectOption<MetaRobotsVideoPreviewOption>[] =
    [
      {
        value:
          "max-video-preview:-1",

        label:
          "Unlimited video preview",

        description:
          "Allow search engines to determine the video-preview length.",
      },
      {
        value:
          "max-video-preview:0",

        label:
          "No video preview",

        description:
          "Prevent animated or video previews in search results.",
      },
    ];

export const META_TAG_PRESETS:
  MetaTagPreset[] = [
    {
      id:
        "blog-article",

      name:
        "Blog article",

      icon:
        "✍️",

      description:
        "A search-friendly setup for educational posts, tutorials and long-form articles.",

      values: {
        title:
          "Complete Guide to Your Topic | Brand Name",

        description:
          "Learn everything you need to know about this topic with practical tips, clear examples and actionable guidance.",

        keywords:
          "topic guide, practical tips, tutorial, helpful resources",

        author:
          "Author Name",

        language:
          "en",

        robots: {
          index:
            "index",

          follow:
            "follow",

          imagePreview:
            "max-image-preview:large",
        },
      },
    },
    {
      id:
        "business-website",

      name:
        "Business website",

      icon:
        "🏢",

      description:
        "A professional setup for company homepages, services and corporate websites.",

      values: {
        title:
          "Trusted Business Services | Company Name",

        description:
          "Discover reliable professional services designed to help customers achieve better results. Contact our team today.",

        keywords:
          "business services, professional company, trusted solutions, customer support",

        applicationName:
          "Company Name",

        language:
          "en",

        robots: {
          index:
            "index",

          follow:
            "follow",
        },
      },
    },
    {
      id:
        "ecommerce-product",

      name:
        "E-commerce product",

      icon:
        "🛍️",

      description:
        "A product-focused setup for online shops, product details and commercial pages.",

      values: {
        title:
          "Product Name – Features, Price and Availability",

        description:
          "Shop Product Name with detailed features, competitive pricing, secure checkout and reliable delivery options.",

        keywords:
          "product name, buy online, product price, product features, online shop",

        applicationName:
          "Store Name",

        language:
          "en",

        robots: {
          index:
            "index",

          follow:
            "follow",

          imagePreview:
            "max-image-preview:large",
        },
      },
    },
    {
      id:
        "portfolio",

      name:
        "Portfolio",

      icon:
        "🎨",

      description:
        "A personal-brand setup for designers, developers, photographers and freelancers.",

      values: {
        title:
          "Your Name – Designer and Developer Portfolio",

        description:
          "Explore selected projects, skills and professional experience from Your Name. Available for freelance and collaborative work.",

        keywords:
          "portfolio, designer, developer, freelance work, creative projects",

        author:
          "Your Name",

        applicationName:
          "Your Name Portfolio",

        language:
          "en",

        robots: {
          index:
            "index",

          follow:
            "follow",
        },
      },
    },
    {
      id:
        "landing-page",

      name:
        "Landing page",

      icon:
        "🚀",

      description:
        "A conversion-focused setup for campaigns, products, apps and lead-generation pages.",

      values: {
        title:
          "Achieve Better Results with Product Name",

        description:
          "Discover how Product Name helps you save time, simplify your workflow and reach your goals. Start today.",

        keywords:
          "product name, online solution, workflow tool, get started, business growth",

        applicationName:
          "Product Name",

        language:
          "en",

        robots: {
          index:
            "index",

          follow:
            "follow",
        },
      },
    },
    {
      id:
        "news-article",

      name:
        "News article",

      icon:
        "📰",

      description:
        "A concise setup for current events, reports, announcements and newsroom content.",

      values: {
        title:
          "Breaking News Headline | Publication Name",

        description:
          "Read the latest verified updates, context and key details about this developing story from Publication Name.",

        keywords:
          "breaking news, latest update, current events, news report",

        author:
          "Reporter Name",

        applicationName:
          "Publication Name",

        language:
          "en",

        robots: {
          index:
            "index",

          follow:
            "follow",

          imagePreview:
            "max-image-preview:large",
        },
      },
    },
    {
      id:
        "local-business",

      name:
        "Local business",

      icon:
        "📍",

      description:
        "A location-focused setup for shops, restaurants, agencies and local service providers.",

      values: {
        title:
          "Trusted Local Service in Your City | Business Name",

        description:
          "Looking for reliable local service in Your City? Contact Business Name for professional help, transparent pricing and friendly support.",

        keywords:
          "local service, business name, your city, nearby company, professional service",

        applicationName:
          "Business Name",

        language:
          "en",

        robots: {
          index:
            "index",

          follow:
            "follow",
        },
      },
    },
  ];

export const META_TAG_SAMPLE_FORM_DATA:
  MetaTagFormData = {
    title:
      "Free Online Meta Tag Generator | AM Converter Tools",

    description:
      "Generate optimized HTML meta tags, review title and description length, preview Google results and copy production-ready code.",

    keywords:
      "meta tag generator, SEO meta tags, HTML metadata, search preview, canonical URL",

    author:
      "AM Converter Tools",

    canonicalUrl:
      "https://example.com/seo-tools/meta-tag-generator",

    language:
      "en",

    charset:
      "UTF-8",

    viewport:
      "width=device-width, initial-scale=1",

    themeColor:
      "#2563eb",

    applicationName:
      "AM Converter Tools",

    generator:
      "AM Converter Tools Meta Tag Generator",

    referrerPolicy:
      "strict-origin-when-cross-origin",

    robots: {
      ...DEFAULT_META_ROBOTS_OPTIONS,
    },
  };
