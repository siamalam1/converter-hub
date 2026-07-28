import type {
  OpenGraphDeterminer,
  OpenGraphFormData,
  OpenGraphImageType,
  OpenGraphPreset,
  OpenGraphType,
} from "./open-graph-generator-types";

export const OPEN_GRAPH_DOWNLOAD_FILENAME =
  "open-graph-meta-tags.html";

export const OPEN_GRAPH_TITLE_MAX_LENGTH =
  200;

export const OPEN_GRAPH_TITLE_RECOMMENDED_MIN_LENGTH =
  40;

export const OPEN_GRAPH_TITLE_RECOMMENDED_MAX_LENGTH =
  60;

export const OPEN_GRAPH_DESCRIPTION_MAX_LENGTH =
  500;

export const OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MIN_LENGTH =
  110;

export const OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MAX_LENGTH =
  200;

export const OPEN_GRAPH_SITE_NAME_MAX_LENGTH =
  100;

export const OPEN_GRAPH_IMAGE_ALT_MAX_LENGTH =
  300;

export const OPEN_GRAPH_ARTICLE_SECTION_MAX_LENGTH =
  100;

export const OPEN_GRAPH_ARTICLE_TAG_MAX_LENGTH =
  100;

export const OPEN_GRAPH_PROFILE_NAME_MAX_LENGTH =
  100;

export const OPEN_GRAPH_PROFILE_USERNAME_MAX_LENGTH =
  100;

export const OPEN_GRAPH_MAX_ALTERNATE_LOCALES =
  20;

export const OPEN_GRAPH_MAX_ARTICLE_AUTHORS =
  20;

export const OPEN_GRAPH_MAX_ARTICLE_TAGS =
  50;

export const OPEN_GRAPH_MAX_URL_LENGTH =
  2_048;

export const OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH =
  1_200;

export const OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT =
  630;

export const OPEN_GRAPH_MIN_IMAGE_WIDTH =
  600;

export const OPEN_GRAPH_MIN_IMAGE_HEIGHT =
  315;

export const OPEN_GRAPH_RECOMMENDED_IMAGE_ASPECT_RATIO =
  OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH /
  OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT;

export const OPEN_GRAPH_TYPE_OPTIONS: ReadonlyArray<{
  value: OpenGraphType;
  label: string;
  description: string;
  group: string;
}> = [
  {
    value: "website",
    label: "Website",
    description:
      "A general website page, homepage, landing page or non-article resource.",
    group: "Common",
  },
  {
    value: "article",
    label: "Article",
    description:
      "A blog post, news story, editorial article or other published content.",
    group: "Common",
  },
  {
    value: "profile",
    label: "Profile",
    description:
      "A page describing an individual person or public profile.",
    group: "Common",
  },
  {
    value: "book",
    label: "Book",
    description:
      "A page representing a book or written publication.",
    group: "Publishing",
  },
  {
    value: "video.movie",
    label: "Video movie",
    description:
      "A page representing a movie or film.",
    group: "Video",
  },
  {
    value: "video.episode",
    label: "Video episode",
    description:
      "A page representing an episode of a television or video series.",
    group: "Video",
  },
  {
    value: "video.tv_show",
    label: "Video TV show",
    description:
      "A page representing a television show.",
    group: "Video",
  },
  {
    value: "video.other",
    label: "Other video",
    description:
      "A general video page that does not match another video type.",
    group: "Video",
  },
  {
    value: "music.song",
    label: "Music song",
    description:
      "A page representing an individual song.",
    group: "Music",
  },
  {
    value: "music.album",
    label: "Music album",
    description:
      "A page representing a music album.",
    group: "Music",
  },
  {
    value: "music.playlist",
    label: "Music playlist",
    description:
      "A page representing a playlist.",
    group: "Music",
  },
  {
    value: "music.radio_station",
    label: "Music radio station",
    description:
      "A page representing an online or broadcast radio station.",
    group: "Music",
  },
];

export const OPEN_GRAPH_IMAGE_TYPE_OPTIONS: ReadonlyArray<{
  value: OpenGraphImageType;
  label: string;
  extension: string;
}> = [
  {
    value: "",
    label: "Not specified",
    extension: "",
  },
  {
    value: "image/jpeg",
    label: "JPEG",
    extension: ".jpg / .jpeg",
  },
  {
    value: "image/png",
    label: "PNG",
    extension: ".png",
  },
  {
    value: "image/webp",
    label: "WebP",
    extension: ".webp",
  },
  {
    value: "image/gif",
    label: "GIF",
    extension: ".gif",
  },
  {
    value: "image/avif",
    label: "AVIF",
    extension: ".avif",
  },
];

export const OPEN_GRAPH_DETERMINER_OPTIONS: ReadonlyArray<{
  value: OpenGraphDeterminer;
  label: string;
  description: string;
}> = [
  {
    value: "",
    label: "Not specified",
    description:
      "Do not generate an og:determiner tag.",
  },
  {
    value: "auto",
    label: "Auto",
    description:
      "Allow the consuming platform to choose an appropriate determiner.",
  },
  {
    value: "a",
    label: "A",
    description:
      "Use the determiner “a” before the page title.",
  },
  {
    value: "an",
    label: "An",
    description:
      "Use the determiner “an” before the page title.",
  },
  {
    value: "the",
    label: "The",
    description:
      "Use the determiner “the” before the page title.",
  },
];

export const OPEN_GRAPH_LOCALE_OPTIONS: ReadonlyArray<{
  value: string;
  label: string;
}> = [
  {
    value: "",
    label: "Not specified",
  },
  {
    value: "en_US",
    label: "English — United States",
  },
  {
    value: "en_GB",
    label: "English — United Kingdom",
  },
  {
    value: "bn_BD",
    label: "Bengali — Bangladesh",
  },
  {
    value: "hi_IN",
    label: "Hindi — India",
  },
  {
    value: "es_ES",
    label: "Spanish — Spain",
  },
  {
    value: "fr_FR",
    label: "French — France",
  },
  {
    value: "de_DE",
    label: "German — Germany",
  },
  {
    value: "it_IT",
    label: "Italian — Italy",
  },
  {
    value: "pt_BR",
    label: "Portuguese — Brazil",
  },
  {
    value: "ja_JP",
    label: "Japanese — Japan",
  },
  {
    value: "ko_KR",
    label: "Korean — South Korea",
  },
  {
    value: "zh_CN",
    label: "Chinese — China",
  },
  {
    value: "ar_SA",
    label: "Arabic — Saudi Arabia",
  },
];

export function createDefaultOpenGraphFormData(): OpenGraphFormData {
  return {
    basic: {
      title: "",
      description: "",
      pageUrl: "",
      type: "website",
      siteName: "",
    },

    image: {
      url: "",
      secureUrl: "",
      type: "",
      width:
        OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH.toString(),
      height:
        OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT.toString(),
      alt: "",
    },

    advanced: {
      locale: "en_US",
      alternateLocales: [],
      determiner: "",
      audioUrl: "",
      videoUrl: "",
    },

    article: {
      publishedTime: "",
      modifiedTime: "",
      expirationTime: "",
      authorUrls: [],
      section: "",
      tags: [],
    },

    profile: {
      firstName: "",
      lastName: "",
      username: "",
      gender: "",
    },
  };
}

export const DEFAULT_OPEN_GRAPH_FORM_DATA: OpenGraphFormData =
  createDefaultOpenGraphFormData();

export const OPEN_GRAPH_SAMPLE_FORM_DATA: OpenGraphFormData =
  {
    basic: {
      title:
        "Complete Guide to Open Graph Metadata",
      description:
        "Learn how to create accurate Open Graph metadata for better website previews across social networks, messaging applications and content-sharing platforms.",
      pageUrl:
        "https://example.com/blog/open-graph-guide",
      type:
        "article",
      siteName:
        "Example Website",
    },

    image: {
      url:
        "https://example.com/images/open-graph-guide.jpg",
      secureUrl:
        "https://example.com/images/open-graph-guide.jpg",
      type:
        "image/jpeg",
      width:
        "1200",
      height:
        "630",
      alt:
        "Open Graph metadata guide displayed on a laptop screen",
    },

    advanced: {
      locale:
        "en_US",
      alternateLocales: [
        "en_GB",
        "bn_BD",
      ],
      determiner:
        "the",
      audioUrl:
        "",
      videoUrl:
        "",
    },

    article: {
      publishedTime:
        "2026-07-26T10:00",
      modifiedTime:
        "2026-07-26T12:30",
      expirationTime:
        "",
      authorUrls: [
        "https://example.com/authors/editor",
      ],
      section:
        "SEO",
      tags: [
        "Open Graph",
        "SEO",
        "Social Media",
      ],
    },

    profile: {
      firstName:
        "",
      lastName:
        "",
      username:
        "",
      gender:
        "",
    },
  };

export const OPEN_GRAPH_PRESETS: ReadonlyArray<OpenGraphPreset> =
  [
    {
      id:
        "standard-website",

      name:
        "Standard website",

      icon:
        "🌐",

      description:
        "A general Open Graph configuration for a homepage, service page or landing page.",

      values: {
        basic: {
          title:
            "Example Website — Helpful Online Services",
          description:
            "Discover useful online services, practical resources and helpful information from Example Website.",
          pageUrl:
            "https://example.com/",
          type:
            "website",
          siteName:
            "Example Website",
        },

        image: {
          url:
            "https://example.com/images/website-social-preview.jpg",
          secureUrl:
            "https://example.com/images/website-social-preview.jpg",
          type:
            "image/jpeg",
          width:
            "1200",
          height:
            "630",
          alt:
            "Example Website social sharing preview",
        },

        advanced: {
          locale:
            "en_US",
          alternateLocales:
            [],
          determiner:
            "",
          audioUrl:
            "",
          videoUrl:
            "",
        },

        article: {
          publishedTime:
            "",
          modifiedTime:
            "",
          expirationTime:
            "",
          authorUrls:
            [],
          section:
            "",
          tags:
            [],
        },

        profile: {
          firstName:
            "",
          lastName:
            "",
          username:
            "",
          gender:
            "",
        },
      },
    },
    {
      id:
        "blog-article",

      name:
        "Blog article",

      icon:
        "✍️",

      description:
        "A complete article configuration with publication dates, author, section and topic tags.",

      values: {
        basic: {
          title:
            "How to Create Better Social Media Previews",
          description:
            "A practical guide to writing Open Graph titles, descriptions and image metadata for clear and engaging social sharing previews.",
          pageUrl:
            "https://example.com/blog/social-media-previews",
          type:
            "article",
          siteName:
            "Example Blog",
        },

        image: {
          url:
            "https://example.com/images/social-preview-guide.jpg",
          secureUrl:
            "https://example.com/images/social-preview-guide.jpg",
          type:
            "image/jpeg",
          width:
            "1200",
          height:
            "630",
          alt:
            "Social media preview design guide",
        },

        advanced: {
          locale:
            "en_US",
          alternateLocales:
            [],
          determiner:
            "the",
          audioUrl:
            "",
          videoUrl:
            "",
        },

        article: {
          publishedTime:
            "2026-07-26T09:00",
          modifiedTime:
            "2026-07-26T11:00",
          expirationTime:
            "",
          authorUrls: [
            "https://example.com/authors/editor",
          ],
          section:
            "Digital Marketing",
          tags: [
            "Open Graph",
            "Social Media",
            "SEO",
          ],
        },

        profile: {
          firstName:
            "",
          lastName:
            "",
          username:
            "",
          gender:
            "",
        },
      },
    },
    {
      id:
        "ecommerce-product",

      name:
        "E-commerce product",

      icon:
        "🛒",

      description:
        "A product-sharing starter using a website-type card with a strong product title and image.",

      warning:
        "Product price and availability normally require additional product-specific metadata or structured data.",

      values: {
        basic: {
          title:
            "Premium Wireless Headphones — Example Store",
          description:
            "Explore premium wireless headphones with clear audio, comfortable ear cushions and long battery life.",
          pageUrl:
            "https://example.com/products/wireless-headphones",
          type:
            "website",
          siteName:
            "Example Store",
        },

        image: {
          url:
            "https://example.com/images/wireless-headphones.jpg",
          secureUrl:
            "https://example.com/images/wireless-headphones.jpg",
          type:
            "image/jpeg",
          width:
            "1200",
          height:
            "630",
          alt:
            "Premium wireless headphones",
        },

        advanced: {
          locale:
            "en_US",
          alternateLocales:
            [],
          determiner:
            "",
          audioUrl:
            "",
          videoUrl:
            "",
        },

        article: {
          publishedTime:
            "",
          modifiedTime:
            "",
          expirationTime:
            "",
          authorUrls:
            [],
          section:
            "",
          tags:
            [],
        },

        profile: {
          firstName:
            "",
          lastName:
            "",
          username:
            "",
          gender:
            "",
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
        "An article configuration for current news with publication time, section, author and topic tags.",

      values: {
        basic: {
          title:
            "Technology Industry Announces New Web Standards",
          description:
            "A detailed report on newly announced web standards and what developers, businesses and internet users should know.",
          pageUrl:
            "https://example.com/news/new-web-standards",
          type:
            "article",
          siteName:
            "Example News",
        },

        image: {
          url:
            "https://example.com/images/new-web-standards.jpg",
          secureUrl:
            "https://example.com/images/new-web-standards.jpg",
          type:
            "image/jpeg",
          width:
            "1200",
          height:
            "630",
          alt:
            "Technology industry web standards announcement",
        },

        advanced: {
          locale:
            "en_US",
          alternateLocales:
            [],
          determiner:
            "",
          audioUrl:
            "",
          videoUrl:
            "",
        },

        article: {
          publishedTime:
            "2026-07-26T08:00",
          modifiedTime:
            "2026-07-26T10:15",
          expirationTime:
            "",
          authorUrls: [
            "https://example.com/authors/news-editor",
          ],
          section:
            "Technology",
          tags: [
            "Technology",
            "Web Standards",
            "Internet",
          ],
        },

        profile: {
          firstName:
            "",
          lastName:
            "",
          username:
            "",
          gender:
            "",
        },
      },
    },
    {
      id:
        "profile-page",

      name:
        "Profile page",

      icon:
        "👤",

      description:
        "A profile-type Open Graph configuration for an author, professional or public personal page.",

      values: {
        basic: {
          title:
            "Alex Morgan — Web Designer and Developer",
          description:
            "View the professional profile, selected work and contact information of web designer and developer Alex Morgan.",
          pageUrl:
            "https://example.com/people/alex-morgan",
          type:
            "profile",
          siteName:
            "Example Portfolio",
        },

        image: {
          url:
            "https://example.com/images/alex-morgan-profile.jpg",
          secureUrl:
            "https://example.com/images/alex-morgan-profile.jpg",
          type:
            "image/jpeg",
          width:
            "1200",
          height:
            "630",
          alt:
            "Professional profile of Alex Morgan",
        },

        advanced: {
          locale:
            "en_US",
          alternateLocales:
            [],
          determiner:
            "",
          audioUrl:
            "",
          videoUrl:
            "",
        },

        article: {
          publishedTime:
            "",
          modifiedTime:
            "",
          expirationTime:
            "",
          authorUrls:
            [],
          section:
            "",
          tags:
            [],
        },

        profile: {
          firstName:
            "Alex",
          lastName:
            "Morgan",
          username:
            "alexmorgan",
          gender:
            "",
        },
      },
    },
    {
      id:
        "video-page",

      name:
        "Video page",

      icon:
        "🎬",

      description:
        "A video-focused configuration with a public video URL and social preview image.",

      warning:
        "The video URL must be publicly accessible and supported by the consuming platform.",

      values: {
        basic: {
          title:
            "Complete Website Optimization Tutorial",
          description:
            "Watch a step-by-step tutorial covering website performance, metadata, accessibility and search optimization.",
          pageUrl:
            "https://example.com/videos/website-optimization",
          type:
            "video.other",
          siteName:
            "Example Videos",
        },

        image: {
          url:
            "https://example.com/images/website-optimization-video.jpg",
          secureUrl:
            "https://example.com/images/website-optimization-video.jpg",
          type:
            "image/jpeg",
          width:
            "1200",
          height:
            "630",
          alt:
            "Website optimization tutorial video preview",
        },

        advanced: {
          locale:
            "en_US",
          alternateLocales:
            [],
          determiner:
            "",
          audioUrl:
            "",
          videoUrl:
            "https://example.com/videos/website-optimization.mp4",
        },

        article: {
          publishedTime:
            "",
          modifiedTime:
            "",
          expirationTime:
            "",
          authorUrls:
            [],
          section:
            "",
          tags:
            [],
        },

        profile: {
          firstName:
            "",
          lastName:
            "",
          username:
            "",
          gender:
            "",
        },
      },
    },
    {
      id:
        "custom-starter",

      name:
        "Custom starter",

      icon:
        "⚙️",

      description:
        "Start with empty metadata fields and configure every Open Graph property manually.",

      values:
        createDefaultOpenGraphFormData(),
    },
  ];