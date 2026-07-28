import type {
  RobotsTxtCommonUserAgent,
  RobotsTxtCrawlerGroup,
  RobotsTxtFormData,
  RobotsTxtGlobalSettings,
  RobotsTxtPreset,
  RobotsTxtRule,
  RobotsTxtSelectOption,
} from "@/lib/seo/robots-txt-generator-types";

export const ROBOTS_TXT_DOWNLOAD_FILENAME =
  "robots.txt";

export const ROBOTS_TXT_RESULT_PLACEHOLDER =
  "# Generated robots.txt content will appear here";

export const ROBOTS_TXT_MAX_CRAWLER_GROUPS =
  20;

export const ROBOTS_TXT_MAX_RULES_PER_GROUP =
  100;

export const ROBOTS_TXT_MAX_USER_AGENTS_PER_GROUP =
  20;

export const ROBOTS_TXT_MAX_SITEMAP_URLS =
  20;

export const ROBOTS_TXT_MAX_COMMENT_LENGTH =
  500;

export const ROBOTS_TXT_MAX_RULE_PATH_LENGTH =
  500;

export const ROBOTS_TXT_MAX_USER_AGENT_LENGTH =
  150;

export const ROBOTS_TXT_MAX_HOST_LENGTH =
  255;

export const ROBOTS_TXT_MAX_CRAWL_DELAY =
  86400;

export const ROBOTS_TXT_DEFAULT_HEADER_COMMENT =
  "Search crawler configuration";

export const ROBOTS_TXT_DEFAULT_FOOTER_COMMENT =
  "";

export const ROBOTS_TXT_RULE_TYPE_OPTIONS:
  RobotsTxtSelectOption[] = [
    {
      value:
        "allow",

      label:
        "Allow",

      description:
        "Permit crawling for the selected path.",
    },
    {
      value:
        "disallow",

      label:
        "Disallow",

      description:
        "Ask crawlers not to access the selected path.",
    },
  ];

export const ROBOTS_TXT_COMMON_USER_AGENTS:
  RobotsTxtCommonUserAgent[] = [
    {
      value:
        "*",

      label:
        "All crawlers",

      category:
        "general",

      description:
        "Apply the group to every crawler that does not have a more specific matching group.",
    },
    {
      value:
        "Googlebot",

      label:
        "Googlebot",

      category:
        "search",

      description:
        "Google's primary web-search crawler.",
    },
    {
      value:
        "Googlebot-Image",

      label:
        "Googlebot Image",

      category:
        "image",

      description:
        "Google's image-search crawler.",
    },
    {
      value:
        "Bingbot",

      label:
        "Bingbot",

      category:
        "search",

      description:
        "Microsoft Bing's main web crawler.",
    },
    {
      value:
        "DuckDuckBot",

      label:
        "DuckDuckBot",

      category:
        "search",

      description:
        "DuckDuckGo's web crawler.",
    },
    {
      value:
        "YandexBot",

      label:
        "YandexBot",

      category:
        "regional",

      description:
        "Yandex's general web crawler.",
    },
    {
      value:
        "Baiduspider",

      label:
        "Baiduspider",

      category:
        "regional",

      description:
        "Baidu's primary web crawler.",
    },
    {
      value:
        "GPTBot",

      label:
        "GPTBot",

      category:
        "ai",

      description:
        "OpenAI crawler used for supported model-related data collection workflows.",
    },
    {
      value:
        "ChatGPT-User",

      label:
        "ChatGPT-User",

      category:
        "ai",

      description:
        "Crawler identifier used for certain user-requested browsing operations.",
    },
    {
      value:
        "ClaudeBot",

      label:
        "ClaudeBot",

      category:
        "ai",

      description:
        "Anthropic's crawler identifier.",
    },
    {
      value:
        "PerplexityBot",

      label:
        "PerplexityBot",

      category:
        "ai",

      description:
        "Perplexity's crawler identifier.",
    },
    {
      value:
        "CCBot",

      label:
        "CCBot",

      category:
        "ai",

      description:
        "Common Crawl's web crawler.",
    },
  ];

export const ROBOTS_TXT_CRAWL_DELAY_OPTIONS:
  RobotsTxtSelectOption[] = [
    {
      value:
        "",

      label:
        "No crawl delay",

      description:
        "Do not include a Crawl-delay directive.",
    },
    {
      value:
        "1",

      label:
        "1 second",

      description:
        "Request approximately one second between crawler requests.",
    },
    {
      value:
        "5",

      label:
        "5 seconds",

      description:
        "Request approximately five seconds between crawler requests.",
    },
    {
      value:
        "10",

      label:
        "10 seconds",

      description:
        "Request approximately ten seconds between crawler requests.",
    },
    {
      value:
        "30",

      label:
        "30 seconds",

      description:
        "A restrictive delay that may significantly reduce crawling speed.",
    },
    {
      value:
        "60",

      label:
        "60 seconds",

      description:
        "A highly restrictive crawl delay.",
    },
  ];

export function createDefaultRobotsTxtRule(
  id = "rule-1",
): RobotsTxtRule {
  return {
    id,
    type:
      "disallow",
    path:
      "",
    comment:
      "",
  };
}

export function createDefaultRobotsTxtCrawlerGroup(
  id = "crawler-group-1",
): RobotsTxtCrawlerGroup {
  return {
    id,
    name:
      "Default crawler group",

    userAgents: [
      "*",
    ],

    rules: [
      createDefaultRobotsTxtRule(),
    ],

    crawlDelay:
      "",

    isExpanded:
      true,
  };
}

export const DEFAULT_ROBOTS_TXT_GLOBAL_SETTINGS:
  RobotsTxtGlobalSettings = {
    sitemapUrls: [
      "",
    ],

    host:
      "",

    headerComment:
      ROBOTS_TXT_DEFAULT_HEADER_COMMENT,

    footerComment:
      ROBOTS_TXT_DEFAULT_FOOTER_COMMENT,
  };

export const DEFAULT_ROBOTS_TXT_FORM_DATA:
  RobotsTxtFormData = {
    crawlerGroups: [
      createDefaultRobotsTxtCrawlerGroup(),
    ],

    globalSettings: {
      ...DEFAULT_ROBOTS_TXT_GLOBAL_SETTINGS,

      sitemapUrls: [
        ...DEFAULT_ROBOTS_TXT_GLOBAL_SETTINGS.sitemapUrls,
      ],
    },
  };

export const ROBOTS_TXT_SAMPLE_FORM_DATA:
  RobotsTxtFormData = {
    crawlerGroups: [
      {
        id:
          "sample-general",

        name:
          "General crawlers",

        userAgents: [
          "*",
        ],

        rules: [
          {
            id:
              "sample-rule-1",

            type:
              "allow",

            path:
              "/",

            comment:
              "Allow public website content.",
          },
          {
            id:
              "sample-rule-2",

            type:
              "disallow",

            path:
              "/admin/",

            comment:
              "Block private administration pages.",
          },
          {
            id:
              "sample-rule-3",

            type:
              "disallow",

            path:
              "/private/",

            comment:
              "Block private content.",
          },
        ],

        crawlDelay:
          "",

        isExpanded:
          true,
      },
      {
        id:
          "sample-ai",

        name:
          "AI crawler restrictions",

        userAgents: [
          "GPTBot",
          "ClaudeBot",
          "CCBot",
        ],

        rules: [
          {
            id:
              "sample-ai-rule-1",

            type:
              "disallow",

            path:
              "/",

            comment:
              "Block selected AI crawlers.",
          },
        ],

        crawlDelay:
          "",

        isExpanded:
          true,
      },
    ],

    globalSettings: {
      sitemapUrls: [
        "https://example.com/sitemap.xml",
      ],

      host:
        "example.com",

      headerComment:
        "Search crawler configuration",

      footerComment:
        "Review these directives before publishing.",
    },
  };

export const ROBOTS_TXT_PRESETS:
  RobotsTxtPreset[] = [
    {
      id:
        "allow-all",

      name:
        "Allow all crawlers",

      icon:
        "✅",

      description:
        "Allow all crawlers to access all public paths.",

      values: {
        crawlerGroups: [
          {
            id:
              "preset-allow-all",

            name:
              "All crawlers",

            userAgents: [
              "*",
            ],

            rules: [
              {
                id:
                  "preset-allow-all-rule",

                type:
                  "allow",

                path:
                  "/",

                comment:
                  "Allow crawling across the website.",
              },
            ],

            crawlDelay:
              "",

            isExpanded:
              true,
          },
        ],

        globalSettings: {
          sitemapUrls: [
            "",
          ],

          host:
            "",

          headerComment:
            "Allow all search crawlers",

          footerComment:
            "",
        },
      },
    },
    {
      id:
        "block-all",

      name:
        "Block all crawlers",

      icon:
        "⛔",

      description:
        "Disallow all crawlers from accessing the entire website.",

      warning:
        "This configuration can prevent compliant search engines from crawling the website.",

      values: {
        crawlerGroups: [
          {
            id:
              "preset-block-all",

            name:
              "Block every crawler",

            userAgents: [
              "*",
            ],

            rules: [
              {
                id:
                  "preset-block-all-rule",

                type:
                  "disallow",

                path:
                  "/",

                comment:
                  "Block all crawling.",
              },
            ],

            crawlDelay:
              "",

            isExpanded:
              true,
          },
        ],

        globalSettings: {
          sitemapUrls: [
            "",
          ],

          host:
            "",

          headerComment:
            "Block all search crawlers",

          footerComment:
            "",
        },
      },
    },
    {
      id:
        "wordpress",

      name:
        "WordPress website",

      icon:
        "📝",

      description:
        "A practical starter configuration for a public WordPress website.",

      values: {
        crawlerGroups: [
          {
            id:
              "preset-wordpress",

            name:
              "WordPress crawlers",

            userAgents: [
              "*",
            ],

            rules: [
              {
                id:
                  "preset-wordpress-rule-1",

                type:
                  "disallow",

                path:
                  "/wp-admin/",

                comment:
                  "Block WordPress administration pages.",
              },
              {
                id:
                  "preset-wordpress-rule-2",

                type:
                  "allow",

                path:
                  "/wp-admin/admin-ajax.php",

                comment:
                  "Allow the WordPress AJAX endpoint.",
              },
              {
                id:
                  "preset-wordpress-rule-3",

                type:
                  "disallow",

                path:
                  "/wp-login.php",

                comment:
                  "Block the WordPress login page.",
              },
            ],

            crawlDelay:
              "",

            isExpanded:
              true,
          },
        ],

        globalSettings: {
          sitemapUrls: [
            "https://example.com/sitemap_index.xml",
          ],

          host:
            "example.com",

          headerComment:
            "WordPress robots.txt configuration",

          footerComment:
            "",
        },
      },
    },
    {
      id:
        "ecommerce",

      name:
        "E-commerce website",

      icon:
        "🛍️",

      description:
        "Block cart, checkout, account and internal-search pages while allowing product content.",

      values: {
        crawlerGroups: [
          {
            id:
              "preset-ecommerce",

            name:
              "Store crawlers",

            userAgents: [
              "*",
            ],

            rules: [
              {
                id:
                  "preset-ecommerce-rule-1",

                type:
                  "allow",

                path:
                  "/products/",

                comment:
                  "Allow product pages.",
              },
              {
                id:
                  "preset-ecommerce-rule-2",

                type:
                  "disallow",

                path:
                  "/cart/",

                comment:
                  "Block shopping-cart pages.",
              },
              {
                id:
                  "preset-ecommerce-rule-3",

                type:
                  "disallow",

                path:
                  "/checkout/",

                comment:
                  "Block checkout pages.",
              },
              {
                id:
                  "preset-ecommerce-rule-4",

                type:
                  "disallow",

                path:
                  "/account/",

                comment:
                  "Block customer account pages.",
              },
              {
                id:
                  "preset-ecommerce-rule-5",

                type:
                  "disallow",

                path:
                  "/search?",

                comment:
                  "Block internal search-result URLs.",
              },
            ],

            crawlDelay:
              "",

            isExpanded:
              true,
          },
        ],

        globalSettings: {
          sitemapUrls: [
            "https://example.com/sitemap.xml",
          ],

          host:
            "example.com",

          headerComment:
            "E-commerce crawler configuration",

          footerComment:
            "",
        },
      },
    },
    {
      id:
        "staging",

      name:
        "Development or staging site",

      icon:
        "🧪",

      description:
        "Block all crawlers from a temporary development or staging environment.",

      warning:
        "robots.txt is not an access-control mechanism. Protect private staging environments with authentication.",

      values: {
        crawlerGroups: [
          {
            id:
              "preset-staging",

            name:
              "Staging restrictions",

            userAgents: [
              "*",
            ],

            rules: [
              {
                id:
                  "preset-staging-rule",

                type:
                  "disallow",

                path:
                  "/",

                comment:
                  "Block crawling on this non-production environment.",
              },
            ],

            crawlDelay:
              "",

            isExpanded:
              true,
          },
        ],

        globalSettings: {
          sitemapUrls: [
            "",
          ],

          host:
            "",

          headerComment:
            "Staging environment — do not crawl",

          footerComment:
            "Use authentication for genuine access protection.",
        },
      },
    },
    {
      id:
        "block-ai",

      name:
        "Block AI crawlers",

      icon:
        "🤖",

      description:
        "Allow general search crawlers while blocking selected AI-related crawlers.",

      values: {
        crawlerGroups: [
          {
            id:
              "preset-ai-general",

            name:
              "General search crawlers",

            userAgents: [
              "*",
            ],

            rules: [
              {
                id:
                  "preset-ai-general-rule",

                type:
                  "allow",

                path:
                  "/",

                comment:
                  "Allow general crawling.",
              },
            ],

            crawlDelay:
              "",

            isExpanded:
              true,
          },
          {
            id:
              "preset-ai-blocked",

            name:
              "Blocked AI crawlers",

            userAgents: [
              "GPTBot",
              "ClaudeBot",
              "PerplexityBot",
              "CCBot",
            ],

            rules: [
              {
                id:
                  "preset-ai-blocked-rule",

                type:
                  "disallow",

                path:
                  "/",

                comment:
                  "Block selected AI crawlers.",
              },
            ],

            crawlDelay:
              "",

            isExpanded:
              true,
          },
        ],

        globalSettings: {
          sitemapUrls: [
            "",
          ],

          host:
            "",

          headerComment:
            "General search access with selected AI crawler restrictions",

          footerComment:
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
        "🛠️",

      description:
        "Start with a simple editable crawler group and one empty rule.",

      values: {
        crawlerGroups: [
          {
            id:
              "preset-custom",

            name:
              "Custom crawler group",

            userAgents: [
              "*",
            ],

            rules: [
              {
                id:
                  "preset-custom-rule",

                type:
                  "disallow",

                path:
                  "",

                comment:
                  "",
              },
            ],

            crawlDelay:
              "",

            isExpanded:
              true,
          },
        ],

        globalSettings: {
          sitemapUrls: [
            "",
          ],

          host:
            "",

          headerComment:
            "Custom robots.txt configuration",

          footerComment:
            "",
        },
      },
    },
  ];