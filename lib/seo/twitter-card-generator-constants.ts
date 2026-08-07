import type {
  TwitterCardFormData,
  TwitterCardOption,
  TwitterCardPreset,
  TwitterCardType,
} from "./twitter-card-generator-types";

export const TWITTER_CARD_TITLE_MAX_LENGTH =
  200;

export const TWITTER_CARD_TITLE_RECOMMENDED_MIN_LENGTH =
  30;

export const TWITTER_CARD_TITLE_RECOMMENDED_MAX_LENGTH =
  70;

export const TWITTER_CARD_DESCRIPTION_MAX_LENGTH =
  300;

export const TWITTER_CARD_DESCRIPTION_RECOMMENDED_MIN_LENGTH =
  70;

export const TWITTER_CARD_DESCRIPTION_RECOMMENDED_MAX_LENGTH =
  200;

export const TWITTER_CARD_IMAGE_ALT_MAX_LENGTH =
  420;

export const TWITTER_CARD_USERNAME_MAX_LENGTH =
  15;

export const TWITTER_CARD_MAX_URL_LENGTH =
  2_048;

export const TWITTER_CARD_APP_NAME_MAX_LENGTH =
  100;

export const TWITTER_CARD_APP_ID_MAX_LENGTH =
  255;

export const TWITTER_CARD_APP_URL_MAX_LENGTH =
  2_048;

export const TWITTER_CARD_PLAYER_MIN_WIDTH =
  200;

export const TWITTER_CARD_PLAYER_MIN_HEIGHT =
  200;

export const TWITTER_CARD_PLAYER_MAX_WIDTH =
  4_096;

export const TWITTER_CARD_PLAYER_MAX_HEIGHT =
  4_096;

export const TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_WIDTH =
  800;

export const TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_HEIGHT =
  800;

export const TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH =
  1_200;

export const TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT =
  628;

export const TWITTER_CARD_RECOMMENDED_PLAYER_WIDTH =
  1_280;

export const TWITTER_CARD_RECOMMENDED_PLAYER_HEIGHT =
  720;

export const TWITTER_CARD_DOWNLOAD_FILENAME =
  "twitter-card-meta-tags.html";

export const TWITTER_CARD_TYPE_OPTIONS: readonly TwitterCardOption<TwitterCardType>[] =
  [
    {
      value:
        "summary",

      label:
        "Summary",

      description:
        "A compact card with a small square thumbnail, title and description.",
    },
    {
      value:
        "summary_large_image",

      label:
        "Summary with large image",

      description:
        "A wide visual card designed for prominent landscape images.",
    },
    {
      value:
        "app",

      label:
        "App",

      description:
        "A mobile application card with iPhone, iPad and Google Play details.",
    },
    {
      value:
        "player",

      label:
        "Player",

      description:
        "An embedded audio or video player card with secure player metadata.",
    },
  ];

export const TWITTER_CARD_IMAGE_TYPE_OPTIONS =
  [
    {
      value:
        "image/jpeg",

      label:
        "JPEG",
    },
    {
      value:
        "image/png",

      label:
        "PNG",
    },
    {
      value:
        "image/webp",

      label:
        "WebP",
    },
    {
      value:
        "image/gif",

      label:
        "GIF",
    },
  ] as const;

export const TWITTER_CARD_PLAYER_STREAM_TYPE_OPTIONS =
  [
    {
      value:
        "video/mp4",

      label:
        "MP4 video",
    },
    {
      value:
        "video/webm",

      label:
        "WebM video",
    },
    {
      value:
        "application/x-mpegURL",

      label:
        "HLS stream",
    },
    {
      value:
        "audio/mpeg",

      label:
        "MP3 audio",
    },
    {
      value:
        "audio/mp4",

      label:
        "M4A audio",
    },
    {
      value:
        "audio/ogg",

      label:
        "Ogg audio",
    },
  ] as const;

export const TWITTER_CARD_COUNTRY_OPTIONS =
  [
    {
      value:
        "",

      label:
        "No country restriction",
    },
    {
      value:
        "US",

      label:
        "United States",
    },
    {
      value:
        "GB",

      label:
        "United Kingdom",
    },
    {
      value:
        "CA",

      label:
        "Canada",
    },
    {
      value:
        "AU",

      label:
        "Australia",
    },
    {
      value:
        "DE",

      label:
        "Germany",
    },
    {
      value:
        "FR",

      label:
        "France",
    },
    {
      value:
        "IT",

      label:
        "Italy",
    },
    {
      value:
        "ES",

      label:
        "Spain",
    },
    {
      value:
        "NL",

      label:
        "Netherlands",
    },
    {
      value:
        "PL",

      label:
        "Poland",
    },
    {
      value:
        "LT",

      label:
        "Lithuania",
    },
    {
      value:
        "BD",

      label:
        "Bangladesh",
    },
    {
      value:
        "IN",

      label:
        "India",
    },
    {
      value:
        "JP",

      label:
        "Japan",
    },
    {
      value:
        "KR",

      label:
        "South Korea",
    },
    {
      value:
        "SG",

      label:
        "Singapore",
    },
    {
      value:
        "BR",

      label:
        "Brazil",
    },
    {
      value:
        "MX",

      label:
        "Mexico",
    },
  ] as const;

export const TWITTER_CARD_SCORE_THRESHOLDS =
  {
    excellent:
      90,

    good:
      75,

    needsImprovement:
      50,
  } as const;

export function createDefaultTwitterCardFormData(): TwitterCardFormData {
  return {
    basic: {
      cardType:
        "summary_large_image",

      siteUsername:
        "",

      creatorUsername:
        "",

      title:
        "",

      description:
        "",
    },

    image: {
      url:
        "",

      alt:
        "",

      width:
        String(
          TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH,
        ),

      height:
        String(
          TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT,
        ),
    },

    app: {
      country:
        "",

      iphone: {
        name:
          "",

        id:
          "",

        url:
          "",
      },

      ipad: {
        name:
          "",

        id:
          "",

        url:
          "",
      },

      googlePlay: {
        name:
          "",

        id:
          "",

        url:
          "",
      },
    },

    player: {
      url:
        "",

      width:
        String(
          TWITTER_CARD_RECOMMENDED_PLAYER_WIDTH,
        ),

      height:
        String(
          TWITTER_CARD_RECOMMENDED_PLAYER_HEIGHT,
        ),

      streamUrl:
        "",

      streamContentType:
        "",
    },
  };
}

export const TWITTER_CARD_DEFAULT_FORM_DATA =
  createDefaultTwitterCardFormData();

export const TWITTER_CARD_SAMPLE_FORM_DATA: TwitterCardFormData =
  {
    basic: {
      cardType:
        "summary_large_image",

      siteUsername:
        "@amconvertertools",

      creatorUsername:
        "@amconvertertools",

      title:
        "Create Better Social Previews with Twitter Cards",

      description:
        "Learn how to generate clean Twitter Card metadata for articles, products, applications and embedded media previews.",

    },

    image: {
      url:
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085",

      alt:
        "Laptop displaying source code on a desk",

      width:
        "1200",

      height:
        "628",
    },

    app: {
      country:
        "US",

      iphone: {
        name:
          "AM Converter Tools",

        id:
          "123456789",

        url:
          "amconvertertools://tools/twitter-card-generator",
      },

      ipad: {
        name:
          "AM Converter Tools",

        id:
          "123456789",

        url:
          "amconvertertools://tools/twitter-card-generator",
      },

      googlePlay: {
        name:
          "AM Converter Tools",

        id:
          "com.amconvertertools.app",

        url:
          "amconvertertools://tools/twitter-card-generator",
      },
    },

    player: {
      url:
        "https://example.com/player/twitter-card-guide",

      width:
        "1280",

      height:
        "720",

      streamUrl:
        "https://example.com/media/twitter-card-guide.mp4",

      streamContentType:
        "video/mp4",
    },
  };

export const TWITTER_CARD_PRESETS: readonly TwitterCardPreset[] =
  [
    {
      id:
        "standard-summary",

      name:
        "Standard Summary",

      description:
        "Create a compact sharing card with a square thumbnail, title and description.",

      icon:
        "📝",

      values: {
        basic: {
          cardType:
            "summary",

          siteUsername:
            "@amconvertertools",

          creatorUsername:
            "",

          title:
            "A Useful Guide for Your Audience",

          description:
            "A concise summary explaining what readers will discover when they open this page.",
        },

        image: {
          url:
            "https://images.unsplash.com/photo-1455390582262-044cdead277a",

          alt:
            "Notebook and writing tools on a desk",

          width:
            "800",

          height:
            "800",
        },

        app: {
          country:
            "",

          iphone: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          ipad: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          googlePlay: {
            name:
              "",

            id:
              "",

            url:
              "",
          },
        },

        player: {
          url:
            "",

          width:
            "1280",

          height:
            "720",

          streamUrl:
            "",

          streamContentType:
            "",
        },
      },
    },

    {
      id:
        "large-image-article",

      name:
        "Large Image Article",

      description:
        "Create an editorial card with a prominent landscape image and author information.",

      icon:
        "📰",

      values: {
        basic: {
          cardType:
            "summary_large_image",

          siteUsername:
            "@amconvertertools",

          creatorUsername:
            "@editor",

          title:
            "Complete Guide to Creating Better Twitter Cards",

          description:
            "Learn how to write better titles, descriptions and image metadata for rich social-sharing previews.",
        },

        image: {
          url:
            "https://images.unsplash.com/photo-1499750310107-5fef28a66643",

          alt:
            "Workspace with laptop, notebook and coffee",

          width:
            "1200",

          height:
            "628",
        },

        app: {
          country:
            "",

          iphone: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          ipad: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          googlePlay: {
            name:
              "",

            id:
              "",

            url:
              "",
          },
        },

        player: {
          url:
            "",

          width:
            "1280",

          height:
            "720",

          streamUrl:
            "",

          streamContentType:
            "",
        },
      },
    },

    {
      id:
        "product-promotion",

      name:
        "Product Promotion",

      description:
        "Promote a product using a large image, benefit-focused title and concise description.",

      icon:
        "🛍️",

      warning:
        "Twitter Card metadata does not provide a dedicated product-card type. This preset uses summary_large_image.",

      values: {
        basic: {
          cardType:
            "summary_large_image",

          siteUsername:
            "@example_store",

          creatorUsername:
            "",

          title:
            "Introducing the New Everyday Productivity Toolkit",

          description:
            "Discover a practical toolkit designed to simplify everyday tasks and improve your digital workflow.",
        },

        image: {
          url:
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30",

          alt:
            "Modern wristwatch displayed on a clean surface",

          width:
            "1200",

          height:
            "628",
        },

        app: {
          country:
            "",

          iphone: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          ipad: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          googlePlay: {
            name:
              "",

            id:
              "",

            url:
              "",
          },
        },

        player: {
          url:
            "",

          width:
            "1280",

          height:
            "720",

          streamUrl:
            "",

          streamContentType:
            "",
        },
      },
    },

    {
      id:
        "mobile-app",

      name:
        "Mobile App",

      description:
        "Generate platform-specific application metadata for iPhone, iPad and Google Play.",

      icon:
        "📱",

      values: {
        basic: {
          cardType:
            "app",

          siteUsername:
            "@amconvertertools",

          creatorUsername:
            "",

          title:
            "AM Converter Tools Mobile App",

          description:
            "Access practical file, image, text and SEO utilities from your mobile device.",
        },

        image: {
          url:
            "",

          alt:
            "",

          width:
            "800",

          height:
            "800",
        },

        app: {
          country:
            "US",

          iphone: {
            name:
              "AM Converter Tools",

            id:
              "123456789",

            url:
              "amconvertertools://home",
          },

          ipad: {
            name:
              "AM Converter Tools",

            id:
              "123456789",

            url:
              "amconvertertools://home",
          },

          googlePlay: {
            name:
              "AM Converter Tools",

            id:
              "com.amconvertertools.app",

            url:
              "amconvertertools://home",
          },
        },

        player: {
          url:
            "",

          width:
            "1280",

          height:
            "720",

          streamUrl:
            "",

          streamContentType:
            "",
        },
      },
    },

    {
      id:
        "video-player",

      name:
        "Video Player",

      description:
        "Create a secure embedded video-player card with landscape media dimensions.",

      icon:
        "🎬",

      values: {
        basic: {
          cardType:
            "player",

          siteUsername:
            "@amconvertertools",

          creatorUsername:
            "@video_creator",

          title:
            "Watch the Complete Twitter Card Tutorial",

          description:
            "A practical video walkthrough covering card types, metadata validation and social-preview testing.",
        },

        image: {
          url:
            "https://images.unsplash.com/photo-1485846234645-a62644f84728",

          alt:
            "Film production clapperboard",

          width:
            "1200",

          height:
            "628",
        },

        app: {
          country:
            "",

          iphone: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          ipad: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          googlePlay: {
            name:
              "",

            id:
              "",

            url:
              "",
          },
        },

        player: {
          url:
            "https://example.com/player/twitter-card-tutorial",

          width:
            "1280",

          height:
            "720",

          streamUrl:
            "https://example.com/media/twitter-card-tutorial.mp4",

          streamContentType:
            "video/mp4",
        },
      },
    },

    {
      id:
        "podcast-player",

      name:
        "Podcast Player",

      description:
        "Create an audio-player card for a podcast episode or other hosted audio content.",

      icon:
        "🎧",

      values: {
        basic: {
          cardType:
            "player",

          siteUsername:
            "@example_podcast",

          creatorUsername:
            "@podcast_host",

          title:
            "How Better Metadata Improves Social Sharing",

          description:
            "Listen to a practical discussion about titles, descriptions, images and social-preview metadata.",
        },

        image: {
          url:
            "https://images.unsplash.com/photo-1478737270239-2f02b77fc618",

          alt:
            "Studio microphone prepared for podcast recording",

          width:
            "1200",

          height:
            "628",
        },

        app: {
          country:
            "",

          iphone: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          ipad: {
            name:
              "",

            id:
              "",

            url:
              "",
          },

          googlePlay: {
            name:
              "",

            id:
              "",

            url:
              "",
          },
        },

        player: {
          url:
            "https://example.com/player/metadata-podcast",

          width:
            "1280",

          height:
            "720",

          streamUrl:
            "https://example.com/audio/metadata-podcast.mp3",

          streamContentType:
            "audio/mpeg",
        },
      },
    },

    {
      id:
        "custom-starter",

      name:
        "Custom Starter",

      description:
        "Begin with a mostly empty summary card and configure every value manually.",

      icon:
        "⚙️",

      values:
        createDefaultTwitterCardFormData(),
    },
  ];

export function getTwitterCardPresetById(
  presetId: string,
): TwitterCardPreset | null {
  return (
    TWITTER_CARD_PRESETS.find(
      (preset) =>
        preset.id ===
        presetId,
    ) ??
    null
  );
}
