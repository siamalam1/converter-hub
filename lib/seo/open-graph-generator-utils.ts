import {
  OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MAX_LENGTH,
  OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MIN_LENGTH,
  OPEN_GRAPH_IMAGE_ALT_MAX_LENGTH,
  OPEN_GRAPH_MAX_ALTERNATE_LOCALES,
  OPEN_GRAPH_MAX_ARTICLE_AUTHORS,
  OPEN_GRAPH_MAX_ARTICLE_TAGS,
  OPEN_GRAPH_MAX_URL_LENGTH,
  OPEN_GRAPH_MIN_IMAGE_HEIGHT,
  OPEN_GRAPH_MIN_IMAGE_WIDTH,
  OPEN_GRAPH_RECOMMENDED_IMAGE_ASPECT_RATIO,
  OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT,
  OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH,
  OPEN_GRAPH_TITLE_RECOMMENDED_MAX_LENGTH,
  OPEN_GRAPH_TITLE_RECOMMENDED_MIN_LENGTH,
} from "./open-graph-generator-constants";

import type {
  OpenGraphConfigurationGrade,
  OpenGraphDuplicateValue,
  OpenGraphFormData,
  OpenGraphImageAnalysis,
  OpenGraphStatistics,
  OpenGraphValidationIssue,
  OpenGraphValidationSeverity,
} from "./open-graph-generator-types";

export function createOpenGraphUniqueId(
  prefix = "open-graph",
): string {
  const randomPart =
    Math.random()
      .toString(36)
      .slice(2, 10);

  const timestampPart =
    Date.now().toString(36);

  return `${prefix}-${timestampPart}-${randomPart}`;
}

export function trimOpenGraphValue(
  value: string,
): string {
  return value.trim();
}

export function normalizeOpenGraphWhitespace(
  value: string,
): string {
  return value
    .trim()
    .replace(/\s+/gu, " ");
}

export function normalizeOpenGraphUrl(
  value: string,
): string {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return "";
  }

  try {
    const parsedUrl =
      new URL(trimmedValue);

    if (
      parsedUrl.protocol !== "http:" &&
      parsedUrl.protocol !== "https:"
    ) {
      return trimmedValue;
    }

    parsedUrl.hostname =
      parsedUrl.hostname.toLowerCase();

    parsedUrl.hash =
      "";

    return parsedUrl.toString();
  } catch {
    return trimmedValue;
  }
}

export function isAbsoluteHttpUrl(
  value: string,
): boolean {
  const trimmedValue =
    value.trim();

  if (
    !trimmedValue ||
    trimmedValue.length >
      OPEN_GRAPH_MAX_URL_LENGTH
  ) {
    return false;
  }

  try {
    const parsedUrl =
      new URL(trimmedValue);

    return (
      parsedUrl.protocol === "http:" ||
      parsedUrl.protocol === "https:"
    );
  } catch {
    return false;
  }
}

export function getOpenGraphHostname(
  value: string,
): string {
  if (!isAbsoluteHttpUrl(value)) {
    return "";
  }

  try {
    return new URL(
      value,
    ).hostname.toLowerCase();
  } catch {
    return "";
  }
}

export function isValidOpenGraphLocale(
  value: string,
): boolean {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return true;
  }

  return /^[a-z]{2,3}_[A-Z]{2}$/u.test(
    trimmedValue,
  );
}

export function normalizeOpenGraphLocale(
  value: string,
): string {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return "";
  }

  const localeParts =
    trimmedValue
      .replace(/-/gu, "_")
      .split("_");

  if (localeParts.length !== 2) {
    return trimmedValue;
  }

  const [
    language,
    region,
  ] = localeParts;

  return `${language.toLowerCase()}_${region.toUpperCase()}`;
}

export function isValidOpenGraphDateTime(
  value: string,
): boolean {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return true;
  }

  const timestamp =
    Date.parse(trimmedValue);

  return !Number.isNaN(timestamp);
}

export function normalizeOpenGraphDateTime(
  value: string,
): string {
  const trimmedValue =
    value.trim();

  if (
    !trimmedValue ||
    !isValidOpenGraphDateTime(
      trimmedValue,
    )
  ) {
    return trimmedValue;
  }

  try {
    return new Date(
      trimmedValue,
    ).toISOString();
  } catch {
    return trimmedValue;
  }
}

export function parseOpenGraphDimension(
  value: string,
): number | null {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return null;
  }

  const numericValue =
    Number(trimmedValue);

  if (
    !Number.isFinite(
      numericValue,
    ) ||
    numericValue <= 0 ||
    !Number.isInteger(
      numericValue,
    )
  ) {
    return null;
  }

  return numericValue;
}

export function calculateOpenGraphAspectRatio(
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

export function formatOpenGraphAspectRatio(
  aspectRatio: number | null,
): string {
  if (
    aspectRatio === null ||
    !Number.isFinite(
      aspectRatio,
    )
  ) {
    return "Not available";
  }

  return `${aspectRatio.toFixed(2)}:1`;
}

export function analyzeOpenGraphImage(
  formData: OpenGraphFormData,
): OpenGraphImageAnalysis {
  const width =
    parseOpenGraphDimension(
      formData.image.width,
    );

  const height =
    parseOpenGraphDimension(
      formData.image.height,
    );

  const aspectRatio =
    calculateOpenGraphAspectRatio(
      width,
      height,
    );

  const ratioDifference =
    aspectRatio === null
      ? Number.POSITIVE_INFINITY
      : Math.abs(
          aspectRatio -
            OPEN_GRAPH_RECOMMENDED_IMAGE_ASPECT_RATIO,
        );

  return {
    width,
    height,
    aspectRatio,

    aspectRatioLabel:
      formatOpenGraphAspectRatio(
        aspectRatio,
      ),

    isRecommendedSize:
      width ===
        OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH &&
      height ===
        OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT,

    isBelowMinimumSize:
      width !== null &&
      height !== null &&
      (width <
        OPEN_GRAPH_MIN_IMAGE_WIDTH ||
        height <
          OPEN_GRAPH_MIN_IMAGE_HEIGHT),

    // A ratio within approximately 0.05 of 1.91
    // is considered close enough for the preview.
    ...(ratioDifference <= 0.05
      ? {}
      : {}),
  };
}

export function escapeOpenGraphHtmlAttribute(
  value: string,
): string {
  return value
    .replace(/&/gu, "&amp;")
    .replace(/"/gu, "&quot;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/'/gu, "&#39;");
}

export function countOpenGraphLines(
  value: string,
): number {
  if (!value) {
    return 0;
  }

  return value.split(
    /\r?\n/u,
  ).length;
}

export function cloneOpenGraphFormData(
  formData: OpenGraphFormData,
): OpenGraphFormData {
  return {
    basic: {
      ...formData.basic,
    },

    image: {
      ...formData.image,
    },

    advanced: {
      ...formData.advanced,

      alternateLocales: [
        ...formData.advanced
          .alternateLocales,
      ],
    },

    article: {
      ...formData.article,

      authorUrls: [
        ...formData.article
          .authorUrls,
      ],

      tags: [
        ...formData.article.tags,
      ],
    },

    profile: {
      ...formData.profile,
    },
  };
}

export function normalizeOpenGraphFormData(
  formData: OpenGraphFormData,
): OpenGraphFormData {
  return {
    basic: {
      title:
        normalizeOpenGraphWhitespace(
          formData.basic.title,
        ),

      description:
        normalizeOpenGraphWhitespace(
          formData.basic
            .description,
        ),

      pageUrl:
        normalizeOpenGraphUrl(
          formData.basic.pageUrl,
        ),

      type:
        formData.basic.type,

      siteName:
        normalizeOpenGraphWhitespace(
          formData.basic.siteName,
        ),
    },

    image: {
      url:
        normalizeOpenGraphUrl(
          formData.image.url,
        ),

      secureUrl:
        normalizeOpenGraphUrl(
          formData.image.secureUrl,
        ),

      type:
        formData.image.type,

      width:
        formData.image.width.trim(),

      height:
        formData.image.height.trim(),

      alt:
        normalizeOpenGraphWhitespace(
          formData.image.alt,
        ),
    },

    advanced: {
      locale:
        normalizeOpenGraphLocale(
          formData.advanced.locale,
        ),

      alternateLocales:
        formData.advanced
          .alternateLocales
          .map(
            normalizeOpenGraphLocale,
          )
          .filter(Boolean)
          .slice(
            0,
            OPEN_GRAPH_MAX_ALTERNATE_LOCALES,
          ),

      determiner:
        formData.advanced
          .determiner,

      audioUrl:
        normalizeOpenGraphUrl(
          formData.advanced.audioUrl,
        ),

      videoUrl:
        normalizeOpenGraphUrl(
          formData.advanced.videoUrl,
        ),
    },

    article: {
      publishedTime:
        normalizeOpenGraphDateTime(
          formData.article
            .publishedTime,
        ),

      modifiedTime:
        normalizeOpenGraphDateTime(
          formData.article
            .modifiedTime,
        ),

      expirationTime:
        normalizeOpenGraphDateTime(
          formData.article
            .expirationTime,
        ),

      authorUrls:
        formData.article
          .authorUrls
          .map(
            normalizeOpenGraphUrl,
          )
          .filter(Boolean)
          .slice(
            0,
            OPEN_GRAPH_MAX_ARTICLE_AUTHORS,
          ),

      section:
        normalizeOpenGraphWhitespace(
          formData.article.section,
        ),

      tags:
        formData.article.tags
          .map(
            normalizeOpenGraphWhitespace,
          )
          .filter(Boolean)
          .slice(
            0,
            OPEN_GRAPH_MAX_ARTICLE_TAGS,
          ),
    },

    profile: {
      firstName:
        normalizeOpenGraphWhitespace(
          formData.profile.firstName,
        ),

      lastName:
        normalizeOpenGraphWhitespace(
          formData.profile.lastName,
        ),

      username:
        normalizeOpenGraphWhitespace(
          formData.profile.username,
        ),

      gender:
        normalizeOpenGraphWhitespace(
          formData.profile.gender,
        ),
    },
  };
}

function createDuplicateEntries(
  values: string[],
  field:
    | "alternateLocale"
    | "authorUrl"
    | "articleTag",
  normalizeValue: (
    value: string,
  ) => string,
): OpenGraphDuplicateValue[] {
  const valueIndexes =
    new Map<
      string,
      number[]
    >();

  values.forEach(
    (
      value,
      index,
    ) => {
      const normalizedValue =
        normalizeValue(
          value,
        );

      if (!normalizedValue) {
        return;
      }

      const existingIndexes =
        valueIndexes.get(
          normalizedValue,
        ) ?? [];

      existingIndexes.push(
        index,
      );

      valueIndexes.set(
        normalizedValue,
        existingIndexes,
      );
    },
  );

  return Array.from(
    valueIndexes.entries(),
  )
    .filter(
      (
        [
          ,
          indexes,
        ],
      ) =>
        indexes.length > 1,
    )
    .map(
      (
        [
          normalizedValue,
          indexes,
        ],
      ) => ({
        id:
          createOpenGraphUniqueId(
            `duplicate-${field}`,
          ),

        field,
        normalizedValue,
        indexes,
      }),
    );
}

export function findOpenGraphDuplicateValues(
  formData: OpenGraphFormData,
): OpenGraphDuplicateValue[] {
  const duplicateLocales =
    createDuplicateEntries(
      formData.advanced
        .alternateLocales,
      "alternateLocale",
      (value) =>
        normalizeOpenGraphLocale(
          value,
        ).toLowerCase(),
    );

  const duplicateAuthors =
    createDuplicateEntries(
      formData.article.authorUrls,
      "authorUrl",
      (value) =>
        normalizeOpenGraphUrl(
          value,
        ).toLowerCase(),
    );

  const duplicateTags =
    createDuplicateEntries(
      formData.article.tags,
      "articleTag",
      (value) =>
        normalizeOpenGraphWhitespace(
          value,
        ).toLowerCase(),
    );

  return [
    ...duplicateLocales,
    ...duplicateAuthors,
    ...duplicateTags,
  ];
}

export function removeDuplicateOpenGraphValues(
  values: string[],
  normalizeValue: (
    value: string,
  ) => string,
): string[] {
  const seenValues =
    new Set<string>();

  return values.filter(
    (value) => {
      const normalizedValue =
        normalizeValue(
          value,
        );

      if (
        !normalizedValue ||
        seenValues.has(
          normalizedValue,
        )
      ) {
        return false;
      }

      seenValues.add(
        normalizedValue,
      );

      return true;
    },
  );
}

function createValidationIssue(
  severity: OpenGraphValidationSeverity,
  field: OpenGraphValidationIssue["field"],
  title: string,
  message: string,
  suggestion?: string,
  itemIndex?: number,
): OpenGraphValidationIssue {
  return {
    id:
      createOpenGraphUniqueId(
        `validation-${severity}`,
      ),

    severity,
    field,
    title,
    message,
    suggestion,
    itemIndex,
  };
}

export function createOpenGraphValidationIssues(
  formData: OpenGraphFormData,
): OpenGraphValidationIssue[] {
  const issues: OpenGraphValidationIssue[] =
    [];

  const normalizedFormData =
    normalizeOpenGraphFormData(
      formData,
    );

  const {
    basic,
    image,
    advanced,
    article,
    profile,
  } = normalizedFormData;

  if (!basic.title) {
    issues.push(
      createValidationIssue(
        "error",
        "title",
        "Open Graph title is missing",
        "The og:title property is required for a useful social sharing preview.",
        "Enter a clear and descriptive page title.",
      ),
    );
  } else {
    if (
      basic.title.length <
      OPEN_GRAPH_TITLE_RECOMMENDED_MIN_LENGTH
    ) {
      issues.push(
        createValidationIssue(
          "warning",
          "title",
          "Title may be too short",
          `The title contains ${basic.title.length.toLocaleString()} characters.`,
          `Consider using approximately ${OPEN_GRAPH_TITLE_RECOMMENDED_MIN_LENGTH}–${OPEN_GRAPH_TITLE_RECOMMENDED_MAX_LENGTH} characters.`,
        ),
      );
    }

    if (
      basic.title.length >
      OPEN_GRAPH_TITLE_RECOMMENDED_MAX_LENGTH
    ) {
      issues.push(
        createValidationIssue(
          "warning",
          "title",
          "Title may be truncated",
          `The title contains ${basic.title.length.toLocaleString()} characters.`,
          `Consider shortening it to approximately ${OPEN_GRAPH_TITLE_RECOMMENDED_MAX_LENGTH} characters or fewer.`,
        ),
      );
    }
  }

  if (!basic.description) {
    issues.push(
      createValidationIssue(
        "error",
        "description",
        "Open Graph description is missing",
        "The og:description property is required for a descriptive social preview.",
        "Enter a concise summary of the page content.",
      ),
    );
  } else {
    if (
      basic.description.length <
      OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MIN_LENGTH
    ) {
      issues.push(
        createValidationIssue(
          "warning",
          "description",
          "Description may be too short",
          `The description contains ${basic.description.length.toLocaleString()} characters.`,
          `Consider using approximately ${OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MIN_LENGTH}–${OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MAX_LENGTH} characters.`,
        ),
      );
    }

    if (
      basic.description.length >
      OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MAX_LENGTH
    ) {
      issues.push(
        createValidationIssue(
          "warning",
          "description",
          "Description may be truncated",
          `The description contains ${basic.description.length.toLocaleString()} characters.`,
          `Consider shortening it to approximately ${OPEN_GRAPH_DESCRIPTION_RECOMMENDED_MAX_LENGTH} characters or fewer.`,
        ),
      );
    }
  }

  if (!basic.pageUrl) {
    issues.push(
      createValidationIssue(
        "error",
        "pageUrl",
        "Canonical page URL is missing",
        "The og:url property requires the absolute URL of the shared page.",
        "Enter a complete HTTP or HTTPS URL.",
      ),
    );
  } else if (
    !isAbsoluteHttpUrl(
      basic.pageUrl,
    )
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "pageUrl",
        "Canonical page URL is invalid",
        "The page URL must be an absolute HTTP or HTTPS URL.",
        "Use a value such as https://example.com/page.",
      ),
    );
  }

  if (!basic.siteName) {
    issues.push(
      createValidationIssue(
        "warning",
        "siteName",
        "Website name is missing",
        "The preview can still be generated, but og:site_name helps identify the publisher.",
        "Enter the website, brand or publication name.",
      ),
    );
  }

  if (!image.url) {
    issues.push(
      createValidationIssue(
        "warning",
        "imageUrl",
        "Social preview image is missing",
        "A preview without og:image may be less visible or use an unpredictable platform-selected image.",
        "Add a publicly accessible absolute image URL.",
      ),
    );
  } else if (
    !isAbsoluteHttpUrl(
      image.url,
    )
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "imageUrl",
        "Image URL is invalid",
        "The og:image property must use an absolute HTTP or HTTPS URL.",
        "Use a public URL such as https://example.com/images/social-card.jpg.",
      ),
    );
  }

  if (
    image.secureUrl &&
    !isAbsoluteHttpUrl(
      image.secureUrl,
    )
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "secureImageUrl",
        "Secure image URL is invalid",
        "The og:image:secure_url property must use an absolute HTTP or HTTPS URL.",
        "Use a complete HTTPS image URL or leave the field empty.",
      ),
    );
  } else if (
    image.secureUrl &&
    !image.secureUrl.startsWith(
      "https://",
    )
  ) {
    issues.push(
      createValidationIssue(
        "warning",
        "secureImageUrl",
        "Secure image URL is not HTTPS",
        "The secure image property normally points to an HTTPS resource.",
        "Use an https:// URL for og:image:secure_url.",
      ),
    );
  }

  const imageAnalysis =
    analyzeOpenGraphImage(
      normalizedFormData,
    );

  if (
    image.width &&
    imageAnalysis.width === null
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "imageWidth",
        "Image width is invalid",
        "Image width must be a positive whole number.",
        "Use a value such as 1200.",
      ),
    );
  }

  if (
    image.height &&
    imageAnalysis.height === null
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "imageHeight",
        "Image height is invalid",
        "Image height must be a positive whole number.",
        "Use a value such as 630.",
      ),
    );
  }

  if (
    image.url &&
    (!image.width ||
      !image.height)
  ) {
    issues.push(
      createValidationIssue(
        "warning",
        "imageWidth",
        "Image dimensions are incomplete",
        "Both image width and height help platforms reserve the correct preview space.",
        `Use ${OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH} × ${OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT} pixels when appropriate.`,
      ),
    );
  }

  if (
    imageAnalysis.isBelowMinimumSize
  ) {
    issues.push(
      createValidationIssue(
        "warning",
        "imageWidth",
        "Image dimensions are below the recommended minimum",
        `The supplied dimensions are ${imageAnalysis.width} × ${imageAnalysis.height} pixels.`,
        `Use at least ${OPEN_GRAPH_MIN_IMAGE_WIDTH} × ${OPEN_GRAPH_MIN_IMAGE_HEIGHT} pixels.`,
      ),
    );
  }

  if (
    image.url &&
    !image.alt
  ) {
    issues.push(
      createValidationIssue(
        "warning",
        "imageAlt",
        "Image alternative text is missing",
        "The og:image:alt property helps describe the social preview image.",
        "Add a concise description of the image.",
      ),
    );
  }

  if (
    image.alt.length >
    OPEN_GRAPH_IMAGE_ALT_MAX_LENGTH
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "imageAlt",
        "Image alternative text is too long",
        `Image alternative text exceeds ${OPEN_GRAPH_IMAGE_ALT_MAX_LENGTH.toLocaleString()} characters.`,
        "Shorten the image description.",
      ),
    );
  }

  if (
    advanced.locale &&
    !isValidOpenGraphLocale(
      advanced.locale,
    )
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "locale",
        "Primary locale is invalid",
        "Open Graph locales should normally use the language_REGION format.",
        "Use a value such as en_US or bn_BD.",
      ),
    );
  }

  advanced.alternateLocales.forEach(
    (
      locale,
      index,
    ) => {
      if (
        !isValidOpenGraphLocale(
          locale,
        )
      ) {
        issues.push(
          createValidationIssue(
            "error",
            "alternateLocale",
            "Alternate locale is invalid",
            `"${locale}" does not use the expected language_REGION format.`,
            "Use a value such as en_GB or bn_BD.",
            index,
          ),
        );
      }

      if (
        advanced.locale &&
        locale.toLowerCase() ===
          advanced.locale.toLowerCase()
      ) {
        issues.push(
          createValidationIssue(
            "warning",
            "alternateLocale",
            "Primary locale repeated as an alternate",
            `"${locale}" is already configured as the primary locale.`,
            "Remove it from the alternate locale list.",
            index,
          ),
        );
      }
    },
  );

  if (
    advanced.audioUrl &&
    !isAbsoluteHttpUrl(
      advanced.audioUrl,
    )
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "audioUrl",
        "Audio URL is invalid",
        "The og:audio property must use an absolute HTTP or HTTPS URL.",
        "Use a publicly accessible audio URL or leave the field empty.",
      ),
    );
  }

  if (
    advanced.videoUrl &&
    !isAbsoluteHttpUrl(
      advanced.videoUrl,
    )
  ) {
    issues.push(
      createValidationIssue(
        "error",
        "videoUrl",
        "Video URL is invalid",
        "The og:video property must use an absolute HTTP or HTTPS URL.",
        "Use a publicly accessible video URL or leave the field empty.",
      ),
    );
  }

  const isVideoType =
    basic.type.startsWith(
      "video.",
    );

  if (
    isVideoType &&
    !advanced.videoUrl
  ) {
    issues.push(
      createValidationIssue(
        "warning",
        "videoUrl",
        "Video type has no video URL",
        "A video Open Graph type is selected, but og:video is empty.",
        "Add a public video URL when the page represents playable video content.",
      ),
    );
  }

  const isArticleType =
    basic.type === "article";

  const hasArticleMetadata =
    Boolean(
      article.publishedTime ||
        article.modifiedTime ||
        article.expirationTime ||
        article.authorUrls.length ||
        article.section ||
        article.tags.length,
    );

  if (
    !isArticleType &&
    hasArticleMetadata
  ) {
    issues.push(
      createValidationIssue(
        "warning",
        "general",
        "Article metadata will not be generated",
        `Article fields contain values while og:type is "${basic.type}".`,
        "Select the article type or clear the article-only fields.",
      ),
    );
  }

  if (isArticleType) {
    if (
      !article.publishedTime
    ) {
      issues.push(
        createValidationIssue(
          "warning",
          "publishedTime",
          "Article publication time is missing",
          "The article:published_time property helps describe when the content was first published.",
          "Add an accurate publication date and time.",
        ),
      );
    }

    const articleDateFields = [
      {
        field:
          "publishedTime" as const,

        label:
          "Publication time",

        value:
          article.publishedTime,
      },
      {
        field:
          "modifiedTime" as const,

        label:
          "Modified time",

        value:
          article.modifiedTime,
      },
      {
        field:
          "expirationTime" as const,

        label:
          "Expiration time",

        value:
          article.expirationTime,
      },
    ];

    articleDateFields.forEach(
      (
        dateField,
      ) => {
        if (
          dateField.value &&
          !isValidOpenGraphDateTime(
            dateField.value,
          )
        ) {
          issues.push(
            createValidationIssue(
              "error",
              dateField.field,
              `${dateField.label} is invalid`,
              "The date and time could not be parsed.",
              "Use a valid ISO-compatible date and time.",
            ),
          );
        }
      },
    );

    article.authorUrls.forEach(
      (
        authorUrl,
        index,
      ) => {
        if (
          !isAbsoluteHttpUrl(
            authorUrl,
          )
        ) {
          issues.push(
            createValidationIssue(
              "error",
              "authorUrl",
              "Article author URL is invalid",
              `"${authorUrl}" is not an absolute HTTP or HTTPS URL.`,
              "Enter a complete author profile URL.",
              index,
            ),
          );
        }
      },
    );
  }

  const isProfileType =
    basic.type === "profile";

  const hasProfileMetadata =
    Boolean(
      profile.firstName ||
        profile.lastName ||
        profile.username ||
        profile.gender,
    );

  if (
    !isProfileType &&
    hasProfileMetadata
  ) {
    issues.push(
      createValidationIssue(
        "warning",
        "general",
        "Profile metadata will not be generated",
        `Profile fields contain values while og:type is "${basic.type}".`,
        "Select the profile type or clear the profile-only fields.",
      ),
    );
  }

  if (
    isProfileType &&
    !profile.firstName &&
    !profile.lastName &&
    !profile.username
  ) {
    issues.push(
      createValidationIssue(
        "warning",
        "general",
        "Profile identity fields are empty",
        "The profile type is selected, but no first name, last name or username is available.",
        "Add at least one profile identity field.",
      ),
    );
  }

  const duplicateValues =
    findOpenGraphDuplicateValues(
      normalizedFormData,
    );

  duplicateValues.forEach(
    (duplicateValue) => {
      const fieldLabel =
        duplicateValue.field ===
        "alternateLocale"
          ? "alternate locale"
          : duplicateValue.field ===
              "authorUrl"
            ? "article author"
            : "article tag";

      issues.push(
        createValidationIssue(
          "warning",
          duplicateValue.field,
          `Duplicate ${fieldLabel} detected`,
          `"${duplicateValue.normalizedValue}" appears ${duplicateValue.indexes.length.toLocaleString()} times.`,
          "Remove repeated values. Final generation includes each normalized value once.",
          duplicateValue.indexes[0],
        ),
      );
    },
  );

  const errorCount =
    issues.filter(
      (issue) =>
        issue.severity ===
        "error",
    ).length;

  if (errorCount === 0) {
    issues.push(
      createValidationIssue(
        "success",
        "general",
        "No blocking validation errors",
        "The current Open Graph configuration can be generated.",
      ),
    );
  }

  if (
    basic.title &&
    basic.description &&
    basic.pageUrl &&
    image.url
  ) {
    issues.push(
      createValidationIssue(
        "info",
        "general",
        "Core social preview fields are present",
        "Title, description, canonical URL and social image values are available.",
      ),
    );
  }

  return issues;
}

export function calculateOpenGraphConfigurationScore(
  formData: OpenGraphFormData,
  validationIssues: OpenGraphValidationIssue[],
): number {
  const normalizedFormData =
    normalizeOpenGraphFormData(
      formData,
    );

  let score =
    100;

  const errorCount =
    validationIssues.filter(
      (issue) =>
        issue.severity ===
        "error",
    ).length;

  const warningCount =
    validationIssues.filter(
      (issue) =>
        issue.severity ===
        "warning",
    ).length;

  score -=
    errorCount * 18;

  score -=
    warningCount * 5;

  if (
    !normalizedFormData.image.url
  ) {
    score -= 10;
  }

  if (
    !normalizedFormData.image.alt
  ) {
    score -= 5;
  }

  if (
    !normalizedFormData.basic.siteName
  ) {
    score -= 4;
  }

  if (
    !normalizedFormData.advanced.locale
  ) {
    score -= 3;
  }

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(
        score,
      ),
    ),
  );
}

export function getOpenGraphConfigurationGrade(
  score: number,
): OpenGraphConfigurationGrade {
  if (score >= 90) {
    return "excellent";
  }

  if (score >= 75) {
    return "good";
  }

  if (score >= 50) {
    return "needs-improvement";
  }

  return "poor";
}

export function createOpenGraphStatistics(
  formData: OpenGraphFormData,
  generatedHtml: string,
  validationIssues: OpenGraphValidationIssue[],
  duplicateValues: OpenGraphDuplicateValue[],
  imageAnalysis: OpenGraphImageAnalysis,
): OpenGraphStatistics {
  const severityCount = (
    severity: OpenGraphValidationSeverity,
  ) =>
    validationIssues.filter(
      (issue) =>
        issue.severity ===
        severity,
    ).length;

  const configurationScore =
    calculateOpenGraphConfigurationScore(
      formData,
      validationIssues,
    );

  return {
    generatedTagCount:
      generatedHtml
        .split(/\r?\n/u)
        .filter(
          (line) =>
            line.trim().startsWith(
              "<meta ",
            ),
        ).length,

    titleLength:
      formData.basic.title.length,

    descriptionLength:
      formData.basic
        .description.length,

    siteNameLength:
      formData.basic
        .siteName.length,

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

    alternateLocaleCount:
      formData.advanced
        .alternateLocales.length,

    articleAuthorCount:
      formData.article
        .authorUrls.length,

    articleTagCount:
      formData.article.tags.length,

    duplicateLocaleCount:
      duplicateValues.filter(
        (duplicateValue) =>
          duplicateValue.field ===
          "alternateLocale",
      ).length,

    duplicateAuthorCount:
      duplicateValues.filter(
        (duplicateValue) =>
          duplicateValue.field ===
          "authorUrl",
      ).length,

    duplicateArticleTagCount:
      duplicateValues.filter(
        (duplicateValue) =>
          duplicateValue.field ===
          "articleTag",
      ).length,

    generatedLineCount:
      countOpenGraphLines(
        generatedHtml,
      ),

    generatedCharacterCount:
      generatedHtml.length,

    errorCount:
      severityCount(
        "error",
      ),

    warningCount:
      severityCount(
        "warning",
      ),

    successCount:
      severityCount(
        "success",
      ),

    infoCount:
      severityCount(
        "info",
      ),

    configurationScore,

    configurationGrade:
      getOpenGraphConfigurationGrade(
        configurationScore,
      ),
  };
}