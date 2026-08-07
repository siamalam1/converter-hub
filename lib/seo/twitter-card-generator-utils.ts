import {
  TWITTER_CARD_APP_ID_MAX_LENGTH,
  TWITTER_CARD_APP_NAME_MAX_LENGTH,
  TWITTER_CARD_APP_URL_MAX_LENGTH,
  TWITTER_CARD_DESCRIPTION_MAX_LENGTH,
  TWITTER_CARD_DESCRIPTION_RECOMMENDED_MAX_LENGTH,
  TWITTER_CARD_DESCRIPTION_RECOMMENDED_MIN_LENGTH,
  TWITTER_CARD_IMAGE_ALT_MAX_LENGTH,
  TWITTER_CARD_MAX_URL_LENGTH,
  TWITTER_CARD_PLAYER_MAX_HEIGHT,
  TWITTER_CARD_PLAYER_MAX_WIDTH,
  TWITTER_CARD_PLAYER_MIN_HEIGHT,
  TWITTER_CARD_PLAYER_MIN_WIDTH,
  TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT,
  TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH,
  TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_HEIGHT,
  TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_WIDTH,
  TWITTER_CARD_SCORE_THRESHOLDS,
  TWITTER_CARD_TITLE_MAX_LENGTH,
  TWITTER_CARD_TITLE_RECOMMENDED_MAX_LENGTH,
  TWITTER_CARD_TITLE_RECOMMENDED_MIN_LENGTH,
  TWITTER_CARD_USERNAME_MAX_LENGTH,
} from "./twitter-card-generator-constants";

import type {
  TwitterCardConfigurationGrade,
  TwitterCardFormData,
  TwitterCardImageAnalysis,
  TwitterCardStatistics,
  TwitterCardValidationIssue,
  TwitterCardValidationSeverity,
} from "./twitter-card-generator-types";

export function normalizeTwitterCardWhitespace(
  value: string,
): string {
  return value
    .replace(/\s+/gu, " ")
    .trim();
}

export function normalizeTwitterCardMultilineText(
  value: string,
): string {
  return value
    .replace(/\r\n?/gu, "\n")
    .split("\n")
    .map((line) =>
      normalizeTwitterCardWhitespace(
        line,
      ),
    )
    .filter(Boolean)
    .join("\n");
}

export function normalizeTwitterUsername(
  value: string,
): string {
  const normalizedValue =
    normalizeTwitterCardWhitespace(
      value,
    );

  if (!normalizedValue) {
    return "";
  }

  const usernameWithoutAt =
    normalizedValue.replace(
      /^@+/u,
      "",
    );

  return `@${usernameWithoutAt}`;
}

export function isValidTwitterUsername(
  value: string,
): boolean {
  const normalizedUsername =
    normalizeTwitterUsername(
      value,
    );

  if (!normalizedUsername) {
    return true;
  }

  const usernameWithoutAt =
    normalizedUsername.slice(1);

  return (
    usernameWithoutAt.length >= 1 &&
    usernameWithoutAt.length <=
      TWITTER_CARD_USERNAME_MAX_LENGTH &&
    /^[A-Za-z0-9_]+$/u.test(
      usernameWithoutAt,
    )
  );
}

export function normalizeTwitterCardUrl(
  value: string,
): string {
  return value.trim();
}

export function isValidTwitterCardUrl(
  value: string,
): boolean {
  const normalizedUrl =
    normalizeTwitterCardUrl(
      value,
    );

  if (!normalizedUrl) {
    return true;
  }

  if (
    normalizedUrl.length >
    TWITTER_CARD_MAX_URL_LENGTH
  ) {
    return false;
  }

  try {
    const parsedUrl =
      new URL(normalizedUrl);

    return (
      parsedUrl.protocol ===
        "http:" ||
      parsedUrl.protocol ===
        "https:"
    );
  } catch {
    return false;
  }
}

export function isValidSecureTwitterCardUrl(
  value: string,
): boolean {
  const normalizedUrl =
    normalizeTwitterCardUrl(
      value,
    );

  if (!normalizedUrl) {
    return true;
  }

  try {
    const parsedUrl =
      new URL(normalizedUrl);

    return (
      parsedUrl.protocol ===
      "https:"
    );
  } catch {
    return false;
  }
}

export function isValidAppDeepLink(
  value: string,
): boolean {
  const normalizedValue =
    normalizeTwitterCardWhitespace(
      value,
    );

  if (!normalizedValue) {
    return true;
  }

  if (
    normalizedValue.length >
    TWITTER_CARD_APP_URL_MAX_LENGTH
  ) {
    return false;
  }

  return /^[A-Za-z][A-Za-z0-9+.-]*:\/\/\S+$/u.test(
    normalizedValue,
  );
}

export function isValidAppleAppId(
  value: string,
): boolean {
  const normalizedValue =
    normalizeTwitterCardWhitespace(
      value,
    );

  if (!normalizedValue) {
    return true;
  }

  return (
    normalizedValue.length <=
      TWITTER_CARD_APP_ID_MAX_LENGTH &&
    /^\d+$/u.test(
      normalizedValue,
    )
  );
}

export function isValidGooglePlayPackageId(
  value: string,
): boolean {
  const normalizedValue =
    normalizeTwitterCardWhitespace(
      value,
    );

  if (!normalizedValue) {
    return true;
  }

  return (
    normalizedValue.length <=
      TWITTER_CARD_APP_ID_MAX_LENGTH &&
    /^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+$/u.test(
      normalizedValue,
    )
  );
}

export function isValidCountryCode(
  value: string,
): boolean {
  const normalizedValue =
    normalizeTwitterCardWhitespace(
      value,
    ).toUpperCase();

  if (!normalizedValue) {
    return true;
  }

  return /^[A-Z]{2}$/u.test(
    normalizedValue,
  );
}

export function isValidPlayerStreamContentType(
  value: string,
): boolean {
  const normalizedValue =
    normalizeTwitterCardWhitespace(
      value,
    );

  if (!normalizedValue) {
    return true;
  }

  return /^(?:audio|video|application)\/[A-Za-z0-9.+-]+$/u.test(
    normalizedValue,
  );
}

export function parseTwitterCardDimension(
  value: string,
): number | null {
  const normalizedValue =
    normalizeTwitterCardWhitespace(
      value,
    );

  if (!normalizedValue) {
    return null;
  }

  if (
    !/^\d+$/u.test(
      normalizedValue,
    )
  ) {
    return null;
  }

  const parsedValue =
    Number(normalizedValue);

  if (
    !Number.isSafeInteger(
      parsedValue,
    ) ||
    parsedValue <= 0
  ) {
    return null;
  }

  return parsedValue;
}

export function calculateTwitterCardAspectRatio(
  width: number | null,
  height: number | null,
): number | null {
  if (
    width === null ||
    height === null ||
    height <= 0
  ) {
    return null;
  }

  return width / height;
}

export function formatTwitterCardAspectRatio(
  aspectRatio: number | null,
): string {
  if (aspectRatio === null) {
    return "Not available";
  }

  if (
    Math.abs(
      aspectRatio - 1,
    ) <= 0.03
  ) {
    return "1:1";
  }

  if (
    Math.abs(
      aspectRatio - 1.91,
    ) <= 0.08
  ) {
    return "1.91:1";
  }

  if (
    Math.abs(
      aspectRatio -
        16 / 9,
    ) <= 0.06
  ) {
    return "16:9";
  }

  if (
    Math.abs(
      aspectRatio -
        4 / 3,
    ) <= 0.05
  ) {
    return "4:3";
  }

  return `${aspectRatio.toFixed(
    2,
  )}:1`;
}

export function analyzeTwitterCardImage(
  formData: TwitterCardFormData,
): TwitterCardImageAnalysis {
  const width =
    parseTwitterCardDimension(
      formData.image.width,
    );

  const height =
    parseTwitterCardDimension(
      formData.image.height,
    );

  const aspectRatio =
    calculateTwitterCardAspectRatio(
      width,
      height,
    );

  const isSummaryCard =
    formData.basic.cardType ===
    "summary";

  const isLargeImageCard =
    formData.basic.cardType ===
      "summary_large_image" ||
    formData.basic.cardType ===
      "player";

  const isSummaryCardRecommended =
    width !== null &&
    height !== null &&
    width >=
      TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_WIDTH &&
    height >=
      TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_HEIGHT &&
    aspectRatio !== null &&
    Math.abs(
      aspectRatio - 1,
    ) <= 0.1;

  const recommendedLargeRatio =
    TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH /
    TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT;

  const isWideCardRecommended =
    width !== null &&
    height !== null &&
    width >=
      TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH &&
    height >=
      TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT &&
    aspectRatio !== null &&
    Math.abs(
      aspectRatio -
        recommendedLargeRatio,
    ) <= 0.15;

  const isBelowRecommendedSize =
    width !== null &&
    height !== null &&
    (isSummaryCard
      ? width <
          TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_WIDTH ||
        height <
          TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_HEIGHT
      : isLargeImageCard
        ? width <
            TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH ||
          height <
            TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT
        : false);

  return {
    width,
    height,
    aspectRatio,
    aspectRatioLabel:
      formatTwitterCardAspectRatio(
        aspectRatio,
      ),
    isValidWidth:
      width !== null,
    isValidHeight:
      height !== null,
    isWideCardRecommended,
    isSummaryCardRecommended,
    isBelowRecommendedSize,
  };
}

export function escapeTwitterCardHtmlAttribute(
  value: string,
): string {
  return value
    .replace(/&/gu, "&amp;")
    .replace(/"/gu, "&quot;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/'/gu, "&#39;");
}

export function cloneTwitterCardFormData(
  formData: TwitterCardFormData,
): TwitterCardFormData {
  return {
    basic: {
      ...formData.basic,
    },

    image: {
      ...formData.image,
    },

    app: {
      country:
        formData.app.country,

      iphone: {
        ...formData.app.iphone,
      },

      ipad: {
        ...formData.app.ipad,
      },

      googlePlay: {
        ...formData.app.googlePlay,
      },
    },

    player: {
      ...formData.player,
    },
  };
}

export function normalizeTwitterCardFormData(
  formData: TwitterCardFormData,
): TwitterCardFormData {
  return {
    basic: {
      cardType:
        formData.basic.cardType,

      siteUsername:
        normalizeTwitterUsername(
          formData.basic
            .siteUsername,
        ),

      creatorUsername:
        normalizeTwitterUsername(
          formData.basic
            .creatorUsername,
        ),

      title:
        normalizeTwitterCardWhitespace(
          formData.basic.title,
        ),

      description:
        normalizeTwitterCardWhitespace(
          formData.basic
            .description,
        ),
    },

    image: {
      url:
        normalizeTwitterCardUrl(
          formData.image.url,
        ),

      alt:
        normalizeTwitterCardWhitespace(
          formData.image.alt,
        ),

      width:
        normalizeTwitterCardWhitespace(
          formData.image.width,
        ),

      height:
        normalizeTwitterCardWhitespace(
          formData.image.height,
        ),
    },

    app: {
      country:
        normalizeTwitterCardWhitespace(
          formData.app.country,
        ).toUpperCase(),

      iphone: {
        name:
          normalizeTwitterCardWhitespace(
            formData.app.iphone
              .name,
          ),

        id:
          normalizeTwitterCardWhitespace(
            formData.app.iphone.id,
          ),

        url:
          normalizeTwitterCardWhitespace(
            formData.app.iphone
              .url,
          ),
      },

      ipad: {
        name:
          normalizeTwitterCardWhitespace(
            formData.app.ipad.name,
          ),

        id:
          normalizeTwitterCardWhitespace(
            formData.app.ipad.id,
          ),

        url:
          normalizeTwitterCardWhitespace(
            formData.app.ipad.url,
          ),
      },

      googlePlay: {
        name:
          normalizeTwitterCardWhitespace(
            formData.app
              .googlePlay.name,
          ),

        id:
          normalizeTwitterCardWhitespace(
            formData.app
              .googlePlay.id,
          ),

        url:
          normalizeTwitterCardWhitespace(
            formData.app
              .googlePlay.url,
          ),
      },
    },

    player: {
      url:
        normalizeTwitterCardUrl(
          formData.player.url,
        ),

      width:
        normalizeTwitterCardWhitespace(
          formData.player.width,
        ),

      height:
        normalizeTwitterCardWhitespace(
          formData.player.height,
        ),

      streamUrl:
        normalizeTwitterCardUrl(
          formData.player
            .streamUrl,
        ),

      streamContentType:
        normalizeTwitterCardWhitespace(
          formData.player
            .streamContentType,
        ),
    },
  };
}

function createValidationIssue(
  issue: TwitterCardValidationIssue,
): TwitterCardValidationIssue {
  return issue;
}

function validateRequiredCoreFields(
  formData: TwitterCardFormData,
): TwitterCardValidationIssue[] {
  const issues: TwitterCardValidationIssue[] =
    [];

  if (
    !formData.basic.cardType
  ) {
    issues.push(
      createValidationIssue({
        id:
          "card-type-required",

        severity:
          "error",

        field:
          "cardType",

        title:
          "Card type is missing",

        message:
          "Select a supported Twitter Card type before generating metadata.",

        suggestion:
          "Choose Summary, Summary with large image, App or Player.",
      }),
    );
  }

  if (
    !formData.basic.title
  ) {
    issues.push(
      createValidationIssue({
        id:
          "title-required",

        severity:
          "error",

        field:
          "title",

        title:
          "Twitter Card title is missing",

        message:
          "A title is required to describe the shared page.",

        suggestion:
          "Add a concise page-specific title.",
      }),
    );
  }

  if (
    !formData.basic.description
  ) {
    issues.push(
      createValidationIssue({
        id:
          "description-required",

        severity:
          "error",

        field:
          "description",

        title:
          "Twitter Card description is missing",

        message:
          "A description is required to summarize the shared page.",

        suggestion:
          "Write a useful description that complements the title.",
      }),
    );
  }

  return issues;
}

function validateBasicFields(
  formData: TwitterCardFormData,
): TwitterCardValidationIssue[] {
  const issues: TwitterCardValidationIssue[] =
    [];

  const {
    siteUsername,
    creatorUsername,
    title,
    description,
  } = formData.basic;

  if (
    siteUsername &&
    !isValidTwitterUsername(
      siteUsername,
    )
  ) {
    issues.push({
      id:
        "site-username-invalid",

      severity:
        "error",

      field:
        "siteUsername",

      title:
        "Site username is invalid",

      message:
        `The site username must contain 1–${TWITTER_CARD_USERNAME_MAX_LENGTH} letters, numbers or underscores.`,

      suggestion:
        "Use a value such as @amconvertertools.",
    });
  } else if (siteUsername) {
    issues.push({
      id:
        "site-username-valid",

      severity:
        "success",

      field:
        "siteUsername",

      title:
        "Site username is valid",

      message:
        "The site account username uses a supported format.",
    });
  } else {
    issues.push({
      id:
        "site-username-missing",

      severity:
        "info",

      field:
        "siteUsername",

      title:
        "Site username is optional",

      message:
        "No twitter:site account will be generated.",

      suggestion:
        "Add the website or publisher account when one is available.",
    });
  }

  if (
    creatorUsername &&
    !isValidTwitterUsername(
      creatorUsername,
    )
  ) {
    issues.push({
      id:
        "creator-username-invalid",

      severity:
        "error",

      field:
        "creatorUsername",

      title:
        "Creator username is invalid",

      message:
        `The creator username must contain 1–${TWITTER_CARD_USERNAME_MAX_LENGTH} letters, numbers or underscores.`,

      suggestion:
        "Use a value such as @author_name.",
    });
  } else if (creatorUsername) {
    issues.push({
      id:
        "creator-username-valid",

      severity:
        "success",

      field:
        "creatorUsername",

      title:
        "Creator username is valid",

      message:
        "The content creator username uses a supported format.",
    });
  }

  if (title) {
    if (
      title.length >
      TWITTER_CARD_TITLE_MAX_LENGTH
    ) {
      issues.push({
        id:
          "title-too-long-error",

        severity:
          "error",

        field:
          "title",

        title:
          "Twitter Card title is too long",

        message:
          `The title contains ${title.length.toLocaleString()} characters, exceeding the ${TWITTER_CARD_TITLE_MAX_LENGTH.toLocaleString()}-character Tool limit.`,

        suggestion:
          "Shorten the title before generating metadata.",
      });
    } else if (
      title.length <
      TWITTER_CARD_TITLE_RECOMMENDED_MIN_LENGTH
    ) {
      issues.push({
        id:
          "title-too-short-warning",

        severity:
          "warning",

        field:
          "title",

        title:
          "Twitter Card title may be too short",

        message:
          `The title contains ${title.length.toLocaleString()} characters.`,

        suggestion:
          `Consider using approximately ${TWITTER_CARD_TITLE_RECOMMENDED_MIN_LENGTH}–${TWITTER_CARD_TITLE_RECOMMENDED_MAX_LENGTH} characters.`,
      });
    } else if (
      title.length >
      TWITTER_CARD_TITLE_RECOMMENDED_MAX_LENGTH
    ) {
      issues.push({
        id:
          "title-long-warning",

        severity:
          "warning",

        field:
          "title",

        title:
          "Twitter Card title may be truncated",

        message:
          `The title contains ${title.length.toLocaleString()} characters.`,

        suggestion:
          `Consider keeping the title at approximately ${TWITTER_CARD_TITLE_RECOMMENDED_MAX_LENGTH} characters or fewer.`,
      });
    } else {
      issues.push({
        id:
          "title-length-success",

        severity:
          "success",

        field:
          "title",

        title:
          "Twitter Card title length is strong",

        message:
          "The title is within the recommended range used by this Tool.",
      });
    }
  }

  if (description) {
    if (
      description.length >
      TWITTER_CARD_DESCRIPTION_MAX_LENGTH
    ) {
      issues.push({
        id:
          "description-too-long-error",

        severity:
          "error",

        field:
          "description",

        title:
          "Twitter Card description is too long",

        message:
          `The description contains ${description.length.toLocaleString()} characters, exceeding the ${TWITTER_CARD_DESCRIPTION_MAX_LENGTH.toLocaleString()}-character Tool limit.`,

        suggestion:
          "Shorten the description before generating metadata.",
      });
    } else if (
      description.length <
      TWITTER_CARD_DESCRIPTION_RECOMMENDED_MIN_LENGTH
    ) {
      issues.push({
        id:
          "description-short-warning",

        severity:
          "warning",

        field:
          "description",

        title:
          "Twitter Card description may be too short",

        message:
          `The description contains ${description.length.toLocaleString()} characters.`,

        suggestion:
          `Consider writing approximately ${TWITTER_CARD_DESCRIPTION_RECOMMENDED_MIN_LENGTH}–${TWITTER_CARD_DESCRIPTION_RECOMMENDED_MAX_LENGTH} characters.`,
      });
    } else if (
      description.length >
      TWITTER_CARD_DESCRIPTION_RECOMMENDED_MAX_LENGTH
    ) {
      issues.push({
        id:
          "description-long-warning",

        severity:
          "warning",

        field:
          "description",

        title:
          "Twitter Card description may be truncated",

        message:
          `The description contains ${description.length.toLocaleString()} characters.`,

        suggestion:
          `Consider keeping the description at approximately ${TWITTER_CARD_DESCRIPTION_RECOMMENDED_MAX_LENGTH} characters or fewer.`,
      });
    } else {
      issues.push({
        id:
          "description-length-success",

        severity:
          "success",

        field:
          "description",

        title:
          "Twitter Card description length is strong",

        message:
          "The description is within the recommended range used by this Tool.",
      });
    }
  }

  return issues;
}

function validateImageFields(
  formData: TwitterCardFormData,
): TwitterCardValidationIssue[] {
  const issues: TwitterCardValidationIssue[] =
    [];

  const imageAnalysis =
    analyzeTwitterCardImage(
      formData,
    );

  const imageUrl =
    formData.image.url;

  const imageAlt =
    formData.image.alt;

  const shouldRecommendImage =
    formData.basic.cardType ===
      "summary" ||
    formData.basic.cardType ===
      "summary_large_image" ||
    formData.basic.cardType ===
      "player";

  if (!imageUrl) {
    issues.push({
      id:
        "image-missing",

      severity:
        shouldRecommendImage
          ? "warning"
          : "info",

      field:
        "imageUrl",

      title:
        "Twitter Card image is missing",

      message:
        "No twitter:image property will be generated.",

      suggestion:
        shouldRecommendImage
          ? "Add a publicly accessible HTTPS image URL for a richer social preview."
          : "An image is optional for the selected card type.",
    });
  } else if (
    !isValidTwitterCardUrl(
      imageUrl,
    )
  ) {
    issues.push({
      id:
        "image-url-invalid",

      severity:
        "error",

      field:
        "imageUrl",

      title:
        "Twitter Card image URL is invalid",

      message:
        "The image URL must be a complete HTTP or HTTPS URL.",

      suggestion:
        "Use a public URL such as https://example.com/social-card.jpg.",
    });
  } else {
    issues.push({
      id:
        "image-url-valid",

      severity:
        "success",

      field:
        "imageUrl",

      title:
        "Twitter Card image URL is valid",

      message:
        "The image property uses a complete HTTP or HTTPS URL.",
    });

    if (
      !isValidSecureTwitterCardUrl(
        imageUrl,
      )
    ) {
      issues.push({
        id:
          "image-url-not-secure",

        severity:
          "warning",

        field:
          "imageUrl",

        title:
          "Twitter Card image URL is not HTTPS",

        message:
          "The image URL uses HTTP rather than HTTPS.",

        suggestion:
          "Use an HTTPS image URL to improve compatibility and security.",
      });
    }
  }

  if (
    imageAlt.length >
    TWITTER_CARD_IMAGE_ALT_MAX_LENGTH
  ) {
    issues.push({
      id:
        "image-alt-too-long",

      severity:
        "error",

      field:
        "imageAlt",

      title:
        "Image alternative text is too long",

      message:
        `The image alternative text exceeds the ${TWITTER_CARD_IMAGE_ALT_MAX_LENGTH.toLocaleString()}-character Tool limit.`,

      suggestion:
        "Shorten the image description while preserving its meaning.",
    });
  } else if (
    imageUrl &&
    !imageAlt
  ) {
    issues.push({
      id:
        "image-alt-missing",

      severity:
        "warning",

      field:
        "imageAlt",

      title:
        "Image alternative text is missing",

      message:
        "The generated image property will not include twitter:image:alt.",

      suggestion:
        "Add a concise description of the meaningful image content.",
    });
  } else if (
    imageUrl &&
    imageAlt
  ) {
    issues.push({
      id:
        "image-alt-success",

      severity:
        "success",

      field:
        "imageAlt",

      title:
        "Image alternative text is available",

      message:
        "The social image includes accessible descriptive text.",
    });
  }

  if (
    formData.image.width &&
    !imageAnalysis.isValidWidth
  ) {
    issues.push({
      id:
        "image-width-invalid",

      severity:
        "error",

      field:
        "imageWidth",

      title:
        "Image width is invalid",

      message:
        "Image width must be a positive whole number.",

      suggestion:
        "Enter a value such as 1200.",
    });
  }

  if (
    formData.image.height &&
    !imageAnalysis.isValidHeight
  ) {
    issues.push({
      id:
        "image-height-invalid",

      severity:
        "error",

      field:
        "imageHeight",

      title:
        "Image height is invalid",

      message:
        "Image height must be a positive whole number.",

      suggestion:
        "Enter a value such as 628.",
    });
  }

  if (
    imageAnalysis.width !==
      null &&
    imageAnalysis.height !==
      null
  ) {
    if (
      imageAnalysis.isBelowRecommendedSize
    ) {
      issues.push({
        id:
          "image-size-below-recommended",

        severity:
          "warning",

        field:
          "imageWidth",

        title:
          "Image dimensions are below the recommendation",

        message:
          `The declared image size is ${imageAnalysis.width.toLocaleString()} × ${imageAnalysis.height.toLocaleString()} pixels.`,

        suggestion:
          formData.basic.cardType ===
          "summary"
            ? `Consider approximately ${TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_WIDTH} × ${TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_HEIGHT} pixels.`
            : `Consider approximately ${TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH} × ${TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT} pixels.`,
      });
    }

    if (
      formData.basic.cardType ===
        "summary" &&
      !imageAnalysis.isSummaryCardRecommended
    ) {
      issues.push({
        id:
          "summary-image-ratio-warning",

        severity:
          "info",

        field:
          "imageWidth",

        title:
          "Summary image is not close to a square ratio",

        message:
          `The declared aspect ratio is ${imageAnalysis.aspectRatioLabel}.`,

        suggestion:
          "A square image is generally a clearer fit for a compact Summary Card.",
      });
    }

    if (
      formData.basic.cardType ===
        "summary_large_image" &&
      !imageAnalysis.isWideCardRecommended
    ) {
      issues.push({
        id:
          "large-image-ratio-warning",

        severity:
          "info",

        field:
          "imageWidth",

        title:
          "Large-card image ratio differs from the recommendation",

        message:
          `The declared aspect ratio is ${imageAnalysis.aspectRatioLabel}.`,

        suggestion:
          `A landscape image close to ${TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH} × ${TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT} pixels is recommended.`,
      });
    }
  }

  return issues;
}

function countCompletedAppPlatformFields(
  name: string,
  id: string,
  url: string,
): number {
  return [
    name,
    id,
    url,
  ].filter(Boolean).length;
}

function validateAppPlatform(
  platformLabel: string,
  fieldPrefix:
    | "iphone"
    | "ipad"
    | "googlePlay",
  name: string,
  id: string,
  url: string,
): TwitterCardValidationIssue[] {
  const issues: TwitterCardValidationIssue[] =
    [];

  const completedFieldCount =
    countCompletedAppPlatformFields(
      name,
      id,
      url,
    );

  const nameField =
    fieldPrefix === "iphone"
      ? "iphoneName"
      : fieldPrefix === "ipad"
        ? "ipadName"
        : "googlePlayName";

  const idField =
    fieldPrefix === "iphone"
      ? "iphoneId"
      : fieldPrefix === "ipad"
        ? "ipadId"
        : "googlePlayId";

  const urlField =
    fieldPrefix === "iphone"
      ? "iphoneUrl"
      : fieldPrefix === "ipad"
        ? "ipadUrl"
        : "googlePlayUrl";

  if (
    completedFieldCount === 0
  ) {
    return issues;
  }

  if (!name) {
    issues.push({
      id:
        `${fieldPrefix}-name-required`,

      severity:
        "error",

      field:
        nameField,

      title:
        `${platformLabel} app name is missing`,

      message:
        `The ${platformLabel} app group contains other values but no app name.`,

      suggestion:
        `Add the ${platformLabel} application name or clear the incomplete platform group.`,
    });
  } else if (
    name.length >
    TWITTER_CARD_APP_NAME_MAX_LENGTH
  ) {
    issues.push({
      id:
        `${fieldPrefix}-name-too-long`,

      severity:
        "error",

      field:
        nameField,

      title:
        `${platformLabel} app name is too long`,

      message:
        `The app name exceeds ${TWITTER_CARD_APP_NAME_MAX_LENGTH.toLocaleString()} characters.`,

      suggestion:
        "Use a shorter application name.",
    });
  }

  if (!id) {
    issues.push({
      id:
        `${fieldPrefix}-id-required`,

      severity:
        "error",

      field:
        idField,

      title:
        `${platformLabel} app ID is missing`,

      message:
        `The ${platformLabel} app group requires an application identifier.`,

      suggestion:
        `Add the official ${platformLabel} application identifier.`,
    });
  } else if (
    fieldPrefix ===
      "googlePlay" &&
    !isValidGooglePlayPackageId(
      id,
    )
  ) {
    issues.push({
      id:
        "google-play-id-invalid",

      severity:
        "error",

      field:
        "googlePlayId",

      title:
        "Google Play package ID is invalid",

      message:
        "The package ID must use a dot-separated application identifier.",

      suggestion:
        "Use a value such as com.example.app.",
    });
  } else if (
    fieldPrefix !==
      "googlePlay" &&
    !isValidAppleAppId(
      id,
    )
  ) {
    issues.push({
      id:
        `${fieldPrefix}-id-invalid`,

      severity:
        "error",

      field:
        idField,

      title:
        `${platformLabel} app ID is invalid`,

      message:
        "Apple application IDs must contain digits only.",

      suggestion:
        "Use the numeric App Store identifier.",
    });
  }

  if (
    url &&
    !isValidAppDeepLink(
      url,
    )
  ) {
    issues.push({
      id:
        `${fieldPrefix}-url-invalid`,

      severity:
        "error",

      field:
        urlField,

      title:
        `${platformLabel} app URL is invalid`,

      message:
        "The app URL must use a valid custom URI scheme.",

      suggestion:
        "Use a value such as exampleapp://page.",
    });
  }

  return issues;
}

function validateAppFields(
  formData: TwitterCardFormData,
): TwitterCardValidationIssue[] {
  if (
    formData.basic.cardType !==
    "app"
  ) {
    return [];
  }

  const issues: TwitterCardValidationIssue[] =
    [];

  const {
    country,
    iphone,
    ipad,
    googlePlay,
  } = formData.app;

  const iphoneFieldCount =
    countCompletedAppPlatformFields(
      iphone.name,
      iphone.id,
      iphone.url,
    );

  const ipadFieldCount =
    countCompletedAppPlatformFields(
      ipad.name,
      ipad.id,
      ipad.url,
    );

  const googlePlayFieldCount =
    countCompletedAppPlatformFields(
      googlePlay.name,
      googlePlay.id,
      googlePlay.url,
    );

  const totalAppFieldCount =
    iphoneFieldCount +
    ipadFieldCount +
    googlePlayFieldCount;

  if (
    totalAppFieldCount === 0
  ) {
    issues.push({
      id:
        "app-metadata-missing",

      severity:
        "error",

      field:
        "general",

      title:
        "App Card metadata is missing",

      message:
        "At least one complete mobile application platform group is required.",

      suggestion:
        "Add iPhone, iPad or Google Play app details.",
    });
  }

  if (
    country &&
    !isValidCountryCode(
      country,
    )
  ) {
    issues.push({
      id:
        "app-country-invalid",

      severity:
        "error",

      field:
        "appCountry",

      title:
        "App country code is invalid",

      message:
        "The app country must use a two-letter country code.",

      suggestion:
        "Use a value such as US, GB, LT or BD.",
    });
  }

  issues.push(
    ...validateAppPlatform(
      "iPhone",
      "iphone",
      iphone.name,
      iphone.id,
      iphone.url,
    ),

    ...validateAppPlatform(
      "iPad",
      "ipad",
      ipad.name,
      ipad.id,
      ipad.url,
    ),

    ...validateAppPlatform(
      "Google Play",
      "googlePlay",
      googlePlay.name,
      googlePlay.id,
      googlePlay.url,
    ),
  );

  if (
    totalAppFieldCount > 0 &&
    !issues.some(
      (issue) =>
        issue.severity ===
        "error",
    )
  ) {
    issues.push({
      id:
        "app-metadata-valid",

      severity:
        "success",

      field:
        "general",

      title:
        "App Card metadata is valid",

      message:
        "The active application metadata passed the Tool validation checks.",
    });
  }

  return issues;
}

function validatePlayerFields(
  formData: TwitterCardFormData,
): TwitterCardValidationIssue[] {
  if (
    formData.basic.cardType !==
    "player"
  ) {
    return [];
  }

  const issues: TwitterCardValidationIssue[] =
    [];

  const {
    url,
    width,
    height,
    streamUrl,
    streamContentType,
  } = formData.player;

  const parsedWidth =
    parseTwitterCardDimension(
      width,
    );

  const parsedHeight =
    parseTwitterCardDimension(
      height,
    );

  if (!url) {
    issues.push({
      id:
        "player-url-required",

      severity:
        "error",

      field:
        "playerUrl",

      title:
        "Player URL is missing",

      message:
        "A Player Card requires an embeddable player URL.",

      suggestion:
        "Add a public HTTPS iframe player URL.",
    });
  } else if (
    !isValidTwitterCardUrl(
      url,
    )
  ) {
    issues.push({
      id:
        "player-url-invalid",

      severity:
        "error",

      field:
        "playerUrl",

      title:
        "Player URL is invalid",

      message:
        "The player URL must be a complete HTTP or HTTPS URL.",

      suggestion:
        "Use a complete public player URL.",
    });
  } else if (
    !isValidSecureTwitterCardUrl(
      url,
    )
  ) {
    issues.push({
      id:
        "player-url-not-secure",

      severity:
        "error",

      field:
        "playerUrl",

      title:
        "Player URL must use HTTPS",

      message:
        "The current player URL uses an insecure protocol.",

      suggestion:
        "Use an HTTPS URL for the embedded player.",
    });
  }

  if (!width) {
    issues.push({
      id:
        "player-width-required",

      severity:
        "error",

      field:
        "playerWidth",

      title:
        "Player width is missing",

      message:
        "A Player Card requires a declared player width.",

      suggestion:
        "Enter the embedded player width in pixels.",
    });
  } else if (
    parsedWidth === null ||
    parsedWidth <
      TWITTER_CARD_PLAYER_MIN_WIDTH ||
    parsedWidth >
      TWITTER_CARD_PLAYER_MAX_WIDTH
  ) {
    issues.push({
      id:
        "player-width-invalid",

      severity:
        "error",

      field:
        "playerWidth",

      title:
        "Player width is invalid",

      message:
        `Player width must be a whole number between ${TWITTER_CARD_PLAYER_MIN_WIDTH.toLocaleString()} and ${TWITTER_CARD_PLAYER_MAX_WIDTH.toLocaleString()} pixels.`,

      suggestion:
        "Use a value such as 1280.",
    });
  }

  if (!height) {
    issues.push({
      id:
        "player-height-required",

      severity:
        "error",

      field:
        "playerHeight",

      title:
        "Player height is missing",

      message:
        "A Player Card requires a declared player height.",

      suggestion:
        "Enter the embedded player height in pixels.",
    });
  } else if (
    parsedHeight === null ||
    parsedHeight <
      TWITTER_CARD_PLAYER_MIN_HEIGHT ||
    parsedHeight >
      TWITTER_CARD_PLAYER_MAX_HEIGHT
  ) {
    issues.push({
      id:
        "player-height-invalid",

      severity:
        "error",

      field:
        "playerHeight",

      title:
        "Player height is invalid",

      message:
        `Player height must be a whole number between ${TWITTER_CARD_PLAYER_MIN_HEIGHT.toLocaleString()} and ${TWITTER_CARD_PLAYER_MAX_HEIGHT.toLocaleString()} pixels.`,

      suggestion:
        "Use a value such as 720.",
    });
  }

  if (
    streamUrl &&
    !isValidTwitterCardUrl(
      streamUrl,
    )
  ) {
    issues.push({
      id:
        "player-stream-url-invalid",

      severity:
        "error",

      field:
        "playerStreamUrl",

      title:
        "Player stream URL is invalid",

      message:
        "The stream URL must be a complete HTTP or HTTPS URL.",

      suggestion:
        "Use a complete public media-stream URL.",
    });
  }

  if (
    streamUrl &&
    !streamContentType
  ) {
    issues.push({
      id:
        "player-stream-type-required",

      severity:
        "error",

      field:
        "playerStreamContentType",

      title:
        "Player stream content type is missing",

      message:
        "A stream MIME type is required when a stream URL is provided.",

      suggestion:
        "Select a value such as video/mp4 or audio/mpeg.",
    });
  }

  if (
    streamContentType &&
    !streamUrl
  ) {
    issues.push({
      id:
        "player-stream-url-required",

      severity:
        "error",

      field:
        "playerStreamUrl",

      title:
        "Player stream URL is missing",

      message:
        "A stream URL is required when a stream content type is provided.",

      suggestion:
        "Add the public stream URL or clear the MIME type.",
    });
  }

  if (
    streamContentType &&
    !isValidPlayerStreamContentType(
      streamContentType,
    )
  ) {
    issues.push({
      id:
        "player-stream-type-invalid",

      severity:
        "error",

      field:
        "playerStreamContentType",

      title:
        "Player stream content type is invalid",

      message:
        "The stream content type must use a valid MIME-type format.",

      suggestion:
        "Use a value such as video/mp4 or audio/mpeg.",
    });
  }

  if (
    !issues.some(
      (issue) =>
        issue.severity ===
        "error",
    )
  ) {
    issues.push({
      id:
        "player-metadata-valid",

      severity:
        "success",

      field:
        "general",

      title:
        "Player Card metadata is valid",

      message:
        "The player URL and dimensions passed the Tool validation checks.",
    });
  }

  return issues;
}

export function createTwitterCardValidationIssues(
  formData: TwitterCardFormData,
): TwitterCardValidationIssue[] {
  const normalizedFormData =
    normalizeTwitterCardFormData(
      formData,
    );

  return [
    ...validateRequiredCoreFields(
      normalizedFormData,
    ),

    ...validateBasicFields(
      normalizedFormData,
    ),

    ...validateImageFields(
      normalizedFormData,
    ),

    ...validateAppFields(
      normalizedFormData,
    ),

    ...validatePlayerFields(
      normalizedFormData,
    ),
  ];
}

export function hasTwitterCardBlockingErrors(
  issues: TwitterCardValidationIssue[],
): boolean {
  return issues.some(
    (issue) =>
      issue.severity ===
      "error",
  );
}

export function countTwitterCardIssuesBySeverity(
  issues: TwitterCardValidationIssue[],
  severity: TwitterCardValidationSeverity,
): number {
  return issues.filter(
    (issue) =>
      issue.severity ===
      severity,
  ).length;
}

export function countTwitterCardLines(
  value: string,
): number {
  if (!value) {
    return 0;
  }

  return value.split(
    /\r?\n/u,
  ).length;
}

export function countTwitterCardTags(
  value: string,
): number {
  if (!value) {
    return 0;
  }

  return (
    value.match(
      /<meta\b/gu,
    )?.length ?? 0
  );
}

export function getTwitterCardHostname(
  value: string,
): string {
  const normalizedUrl =
    normalizeTwitterCardUrl(
      value,
    );

  if (!normalizedUrl) {
    return "";
  }

  try {
    return new URL(
      normalizedUrl,
    ).hostname.replace(
      /^www\./u,
      "",
    );
  } catch {
    return "";
  }
}

export function countTwitterCardAppFields(
  formData: TwitterCardFormData,
): number {
  if (
    formData.basic.cardType !==
    "app"
  ) {
    return 0;
  }

  const values = [
    formData.app.country,
    formData.app.iphone.name,
    formData.app.iphone.id,
    formData.app.iphone.url,
    formData.app.ipad.name,
    formData.app.ipad.id,
    formData.app.ipad.url,
    formData.app.googlePlay.name,
    formData.app.googlePlay.id,
    formData.app.googlePlay.url,
  ];

  return values.filter(Boolean).length;
}

export function countTwitterCardPlayerFields(
  formData: TwitterCardFormData,
): number {
  if (
    formData.basic.cardType !==
    "player"
  ) {
    return 0;
  }

  const values = [
    formData.player.url,
    formData.player.width,
    formData.player.height,
    formData.player.streamUrl,
    formData.player
      .streamContentType,
  ];

  return values.filter(Boolean).length;
}

export function calculateTwitterCardConfigurationScore(
  formData: TwitterCardFormData,
  issues: TwitterCardValidationIssue[],
): number {
  let score = 100;

  const errorCount =
    countTwitterCardIssuesBySeverity(
      issues,
      "error",
    );

  const warningCount =
    countTwitterCardIssuesBySeverity(
      issues,
      "warning",
    );

  const infoCount =
    countTwitterCardIssuesBySeverity(
      issues,
      "info",
    );

  score -= errorCount * 25;
  score -= warningCount * 7;
  score -= infoCount * 2;

  if (
    !formData.basic.siteUsername
  ) {
    score -= 3;
  }

  if (
    !formData.basic.creatorUsername
  ) {
    score -= 2;
  }

  if (
    !formData.image.url &&
    formData.basic.cardType !==
      "app"
  ) {
    score -= 8;
  }

  if (
    formData.image.url &&
    !formData.image.alt
  ) {
    score -= 5;
  }

  return Math.max(
    0,
    Math.min(
      100,
      score,
    ),
  );
}

export function getTwitterCardConfigurationGrade(
  score: number,
): TwitterCardConfigurationGrade {
  if (
    score >=
    TWITTER_CARD_SCORE_THRESHOLDS.excellent
  ) {
    return "excellent";
  }

  if (
    score >=
    TWITTER_CARD_SCORE_THRESHOLDS.good
  ) {
    return "good";
  }

  if (
    score >=
    TWITTER_CARD_SCORE_THRESHOLDS.needsImprovement
  ) {
    return "needs-improvement";
  }

  return "poor";
}

export function createTwitterCardStatistics(
  formData: TwitterCardFormData,
  generatedHtml: string,
  validationIssues: TwitterCardValidationIssue[],
): TwitterCardStatistics {
  const imageAnalysis =
    analyzeTwitterCardImage(
      formData,
    );

  const configurationScore =
    calculateTwitterCardConfigurationScore(
      formData,
      validationIssues,
    );

  return {
    generatedTagCount:
      countTwitterCardTags(
        generatedHtml,
      ),

    generatedLineCount:
      countTwitterCardLines(
        generatedHtml,
      ),

    generatedCharacterCount:
      generatedHtml.length,

    titleLength:
      formData.basic.title.length,

    descriptionLength:
      formData.basic
        .description.length,

    imageAltLength:
      formData.image.alt.length,

    imageWidth:
      imageAnalysis.width,

    imageHeight:
      imageAnalysis.height,

    imageAspectRatio:
      imageAnalysis.aspectRatio,

    imageAspectRatioLabel:
      imageAnalysis.aspectRatioLabel,

    appFieldCount:
      countTwitterCardAppFields(
        formData,
      ),

    playerFieldCount:
      countTwitterCardPlayerFields(
        formData,
      ),

    errorCount:
      countTwitterCardIssuesBySeverity(
        validationIssues,
        "error",
      ),

    warningCount:
      countTwitterCardIssuesBySeverity(
        validationIssues,
        "warning",
      ),

    successCount:
      countTwitterCardIssuesBySeverity(
        validationIssues,
        "success",
      ),

    infoCount:
      countTwitterCardIssuesBySeverity(
        validationIssues,
        "info",
      ),

    configurationScore,

    configurationGrade:
      getTwitterCardConfigurationGrade(
        configurationScore,
      ),
  };
}
