import type {
  TwitterCardFormData,
  TwitterCardGenerationError,
  TwitterCardGenerationResponse,
} from "./twitter-card-generator-types";

import {
  createTwitterCardStatistics,
  createTwitterCardValidationIssues,
  escapeTwitterCardHtmlAttribute,
  hasTwitterCardBlockingErrors,
  normalizeTwitterCardFormData,
} from "./twitter-card-generator-utils";

function createTwitterMetaTag(
  name: string,
  content: string,
): string {
  return `<meta name="${escapeTwitterCardHtmlAttribute(
    name,
  )}" content="${escapeTwitterCardHtmlAttribute(
    content,
  )}" />`;
}

function pushTwitterMetaTag(
  tags: string[],
  name: string,
  content: string,
): void {
  if (!content) {
    return;
  }

  tags.push(
    createTwitterMetaTag(
      name,
      content,
    ),
  );
}

function createCoreTwitterCardTags(
  formData: TwitterCardFormData,
): string[] {
  const tags: string[] =
    [];

  pushTwitterMetaTag(
    tags,
    "twitter:card",
    formData.basic.cardType,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:site",
    formData.basic.siteUsername,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:creator",
    formData.basic
      .creatorUsername,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:title",
    formData.basic.title,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:description",
    formData.basic.description,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:image",
    formData.image.url,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:image:alt",
    formData.image.alt,
  );

  return tags;
}

function createAppPlatformTags(
  platform:
    | "iphone"
    | "ipad"
    | "googleplay",
  platformData: {
    name: string;
    id: string;
    url: string;
  },
): string[] {
  const tags: string[] =
    [];

  pushTwitterMetaTag(
    tags,
    `twitter:app:name:${platform}`,
    platformData.name,
  );

  pushTwitterMetaTag(
    tags,
    `twitter:app:id:${platform}`,
    platformData.id,
  );

  pushTwitterMetaTag(
    tags,
    `twitter:app:url:${platform}`,
    platformData.url,
  );

  return tags;
}

function createAppTwitterCardTags(
  formData: TwitterCardFormData,
): string[] {
  if (
    formData.basic.cardType !==
    "app"
  ) {
    return [];
  }

  const tags: string[] =
    [];

  pushTwitterMetaTag(
    tags,
    "twitter:app:country",
    formData.app.country,
  );

  tags.push(
    ...createAppPlatformTags(
      "iphone",
      formData.app.iphone,
    ),

    ...createAppPlatformTags(
      "ipad",
      formData.app.ipad,
    ),

    ...createAppPlatformTags(
      "googleplay",
      formData.app.googlePlay,
    ),
  );

  return tags;
}

function createPlayerTwitterCardTags(
  formData: TwitterCardFormData,
): string[] {
  if (
    formData.basic.cardType !==
    "player"
  ) {
    return [];
  }

  const tags: string[] =
    [];

  pushTwitterMetaTag(
    tags,
    "twitter:player",
    formData.player.url,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:player:width",
    formData.player.width,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:player:height",
    formData.player.height,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:player:stream",
    formData.player.streamUrl,
  );

  pushTwitterMetaTag(
    tags,
    "twitter:player:stream:content_type",
    formData.player
      .streamContentType,
  );

  return tags;
}

function createGeneratedTwitterCardHtml(
  formData: TwitterCardFormData,
): string {
  const tags = [
    ...createCoreTwitterCardTags(
      formData,
    ),

    ...createAppTwitterCardTags(
      formData,
    ),

    ...createPlayerTwitterCardTags(
      formData,
    ),
  ];

  return tags.join("\n");
}

export function generateTwitterCardMetadata(
  formData: TwitterCardFormData,
): TwitterCardGenerationResponse {
  try {
    const normalizedFormData =
      normalizeTwitterCardFormData(
        formData,
      );

    const validationIssues =
      createTwitterCardValidationIssues(
        normalizedFormData,
      );

    if (
      hasTwitterCardBlockingErrors(
        validationIssues,
      )
    ) {
      return {
        success:
          false,

        error: {
          code:
            "VALIDATION_ERROR",

          message:
            "Twitter Card metadata could not be generated.",

          details:
            "Correct every blocking validation error and try again.",
        },

        validationIssues,
      };
    }

    const generatedHtml =
      createGeneratedTwitterCardHtml(
        normalizedFormData,
      );

    const statistics =
      createTwitterCardStatistics(
        normalizedFormData,
        generatedHtml,
        validationIssues,
      );

    return {
      success:
        true,

      result: {
        normalizedFormData,
        generatedHtml,
        validationIssues,
        statistics,
      },
    };
  } catch (error) {
    return {
      success:
        false,

      error:
        getTwitterCardGenerationError(
          error,
        ),

      validationIssues:
        [],
    };
  }
}

export function createTwitterCardPreview(
  formData: TwitterCardFormData,
): string {
  const normalizedFormData =
    normalizeTwitterCardFormData(
      formData,
    );

  const previewFormData: TwitterCardFormData =
    {
      ...normalizedFormData,

      basic: {
        ...normalizedFormData.basic,

        title:
          normalizedFormData.basic
            .title ||
          "Your Twitter Card title",

        description:
          normalizedFormData.basic
            .description ||
          "Your Twitter Card description will appear here when you add page metadata.",
      },
    };

  return createGeneratedTwitterCardHtml(
    previewFormData,
  );
}

export function getTwitterCardGenerationError(
  error: unknown,
): TwitterCardGenerationError {
  if (
    error instanceof Error
  ) {
    return {
      code:
        "GENERATION_ERROR",

      message:
        "An unexpected Twitter Card generation error occurred.",

      details:
        error.message ||
        "No additional error information was provided.",
    };
  }

  if (
    typeof error ===
    "string"
  ) {
    return {
      code:
        "GENERATION_ERROR",

      message:
        "An unexpected Twitter Card generation error occurred.",

      details:
        error,
    };
  }

  return {
    code:
      "UNKNOWN_ERROR",

    message:
      "An unknown Twitter Card generation error occurred.",

    details:
      "The error did not provide a readable message.",
  };
}