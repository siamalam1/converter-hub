import {
  analyzeOpenGraphImage,
  createOpenGraphStatistics,
  createOpenGraphValidationIssues,
  escapeOpenGraphHtmlAttribute,
  findOpenGraphDuplicateValues,
  normalizeOpenGraphFormData,
  normalizeOpenGraphLocale,
  normalizeOpenGraphUrl,
  removeDuplicateOpenGraphValues,
} from "./open-graph-generator-utils";

import type {
  OpenGraphFormData,
  OpenGraphGenerationEngineResult,
  OpenGraphGenerationError,
  OpenGraphGenerationErrorCode,
} from "./open-graph-generator-types";

function createMetaTag(
  property: string,
  content: string,
): string {
  return `<meta property="${escapeOpenGraphHtmlAttribute(
    property,
  )}" content="${escapeOpenGraphHtmlAttribute(
    content,
  )}" />`;
}

function createGenerationError(
  code: OpenGraphGenerationErrorCode,
  message: string,
  details: string,
): OpenGraphGenerationError {
  return {
    code,
    message,
    details,
  };
}

function generateOpenGraphTagLines(
  formData: OpenGraphFormData,
): string[] {
  const lines: string[] =
    [];

  const {
    basic,
    image,
    advanced,
    article,
    profile,
  } = formData;

  lines.push(
    createMetaTag(
      "og:title",
      basic.title,
    ),
  );

  lines.push(
    createMetaTag(
      "og:description",
      basic.description,
    ),
  );

  lines.push(
    createMetaTag(
      "og:url",
      basic.pageUrl,
    ),
  );

  lines.push(
    createMetaTag(
      "og:type",
      basic.type,
    ),
  );

  if (basic.siteName) {
    lines.push(
      createMetaTag(
        "og:site_name",
        basic.siteName,
      ),
    );
  }

  if (advanced.locale) {
    lines.push(
      createMetaTag(
        "og:locale",
        advanced.locale,
      ),
    );
  }

  const uniqueAlternateLocales =
    removeDuplicateOpenGraphValues(
      advanced.alternateLocales,
      (value) =>
        normalizeOpenGraphLocale(
          value,
        ).toLowerCase(),
    );

  uniqueAlternateLocales.forEach(
    (locale) => {
      lines.push(
        createMetaTag(
          "og:locale:alternate",
          locale,
        ),
      );
    },
  );

  if (advanced.determiner) {
    lines.push(
      createMetaTag(
        "og:determiner",
        advanced.determiner,
      ),
    );
  }

  if (image.url) {
    lines.push(
      createMetaTag(
        "og:image",
        image.url,
      ),
    );

    if (image.secureUrl) {
      lines.push(
        createMetaTag(
          "og:image:secure_url",
          image.secureUrl,
        ),
      );
    }

    if (image.type) {
      lines.push(
        createMetaTag(
          "og:image:type",
          image.type,
        ),
      );
    }

    if (image.width) {
      lines.push(
        createMetaTag(
          "og:image:width",
          image.width,
        ),
      );
    }

    if (image.height) {
      lines.push(
        createMetaTag(
          "og:image:height",
          image.height,
        ),
      );
    }

    if (image.alt) {
      lines.push(
        createMetaTag(
          "og:image:alt",
          image.alt,
        ),
      );
    }
  }

  if (advanced.audioUrl) {
    lines.push(
      createMetaTag(
        "og:audio",
        advanced.audioUrl,
      ),
    );
  }

  if (advanced.videoUrl) {
    lines.push(
      createMetaTag(
        "og:video",
        advanced.videoUrl,
      ),
    );
  }

  if (
    basic.type === "article"
  ) {
    if (
      article.publishedTime
    ) {
      lines.push(
        createMetaTag(
          "article:published_time",
          article.publishedTime,
        ),
      );
    }

    if (
      article.modifiedTime
    ) {
      lines.push(
        createMetaTag(
          "article:modified_time",
          article.modifiedTime,
        ),
      );
    }

    if (
      article.expirationTime
    ) {
      lines.push(
        createMetaTag(
          "article:expiration_time",
          article.expirationTime,
        ),
      );
    }

    const uniqueAuthorUrls =
      removeDuplicateOpenGraphValues(
        article.authorUrls,
        (value) =>
          normalizeOpenGraphUrl(
            value,
          ).toLowerCase(),
      );

    uniqueAuthorUrls.forEach(
      (authorUrl) => {
        lines.push(
          createMetaTag(
            "article:author",
            authorUrl,
          ),
        );
      },
    );

    if (article.section) {
      lines.push(
        createMetaTag(
          "article:section",
          article.section,
        ),
      );
    }

    const uniqueArticleTags =
      removeDuplicateOpenGraphValues(
        article.tags,
        (value) =>
          value
            .trim()
            .toLowerCase(),
      );

    uniqueArticleTags.forEach(
      (tag) => {
        lines.push(
          createMetaTag(
            "article:tag",
            tag,
          ),
        );
      },
    );
  }

  if (
    basic.type === "profile"
  ) {
    if (profile.firstName) {
      lines.push(
        createMetaTag(
          "profile:first_name",
          profile.firstName,
        ),
      );
    }

    if (profile.lastName) {
      lines.push(
        createMetaTag(
          "profile:last_name",
          profile.lastName,
        ),
      );
    }

    if (profile.username) {
      lines.push(
        createMetaTag(
          "profile:username",
          profile.username,
        ),
      );
    }

    if (profile.gender) {
      lines.push(
        createMetaTag(
          "profile:gender",
          profile.gender,
        ),
      );
    }
  }

  return lines;
}

export function generateOpenGraphMetadata(
  formData: OpenGraphFormData,
): OpenGraphGenerationEngineResult {
  try {
    const normalizedFormData =
      normalizeOpenGraphFormData(
        formData,
      );

    const validationIssues =
      createOpenGraphValidationIssues(
        normalizedFormData,
      );

    const blockingIssues =
      validationIssues.filter(
        (issue) =>
          issue.severity ===
          "error",
      );

    if (
      blockingIssues.length > 0
    ) {
      const hasMissingRequiredField =
        blockingIssues.some(
          (issue) =>
            issue.field ===
              "title" ||
            issue.field ===
              "description" ||
            issue.field ===
              "pageUrl",
        );

      const hasInvalidImageData =
        blockingIssues.some(
          (issue) =>
            issue.field ===
              "imageUrl" ||
            issue.field ===
              "secureImageUrl" ||
            issue.field ===
              "imageWidth" ||
            issue.field ===
              "imageHeight" ||
            issue.field ===
              "imageAlt",
        );

      const hasInvalidArticleData =
        blockingIssues.some(
          (issue) =>
            issue.field ===
              "publishedTime" ||
            issue.field ===
              "modifiedTime" ||
            issue.field ===
              "expirationTime" ||
            issue.field ===
              "authorUrl",
        );

      const errorCode: OpenGraphGenerationErrorCode =
        hasMissingRequiredField
          ? "MISSING_REQUIRED_FIELDS"
          : hasInvalidImageData
            ? "INVALID_IMAGE_DATA"
            : hasInvalidArticleData
              ? "INVALID_ARTICLE_DATA"
              : "INVALID_URL";

      return {
        success:
          false,

        error:
          createGenerationError(
            errorCode,
            "Open Graph metadata could not be generated.",
            `${blockingIssues.length.toLocaleString()} blocking validation ${
              blockingIssues.length === 1
                ? "error must"
                : "errors must"
            } be corrected.`,
          ),

        validationIssues,
      };
    }

    const generatedTagLines =
      generateOpenGraphTagLines(
        normalizedFormData,
      );

    const generatedHtml =
      generatedTagLines.join(
        "\n",
      );

    const duplicateValues =
      findOpenGraphDuplicateValues(
        normalizedFormData,
      );

    const imageAnalysis =
      analyzeOpenGraphImage(
        normalizedFormData,
      );

    const statistics =
      createOpenGraphStatistics(
        normalizedFormData,
        generatedHtml,
        validationIssues,
        duplicateValues,
        imageAnalysis,
      );

    return {
      success:
        true,

      result: {
        normalizedFormData,
        generatedHtml,
        validationIssues,
        duplicateValues,
        imageAnalysis,
        statistics,

        generatedAt:
          new Date().toISOString(),
      },
    };
  } catch (error) {
    const generationError =
      getOpenGraphGenerationError(
        error,
      );

    return {
      success:
        false,

      error:
        generationError,

      validationIssues:
        [],
    };
  }
}

export function createOpenGraphPreview(
  formData: OpenGraphFormData,
): string {
  try {
    const normalizedFormData =
      normalizeOpenGraphFormData(
        formData,
      );

    const previewLines =
      generateOpenGraphTagLines({
        ...normalizedFormData,

        basic: {
          ...normalizedFormData.basic,

          title:
            normalizedFormData.basic
              .title ||
            "Untitled page",

          description:
            normalizedFormData.basic
              .description ||
            "No Open Graph description has been provided.",

          pageUrl:
            normalizedFormData.basic
              .pageUrl ||
            "https://example.com/",
        },
      });

    return previewLines.join(
      "\n",
    );
  } catch {
    return "";
  }
}

export function getOpenGraphGenerationError(
  error: unknown,
): OpenGraphGenerationError {
  if (
    typeof error ===
      "object" &&
    error !== null &&
    "code" in error &&
    "message" in error &&
    "details" in error
  ) {
    const possibleError =
      error as Partial<OpenGraphGenerationError>;

    if (
      typeof possibleError.code ===
        "string" &&
      typeof possibleError.message ===
        "string" &&
      typeof possibleError.details ===
        "string"
    ) {
      return {
        code:
          possibleError.code as OpenGraphGenerationErrorCode,

        message:
          possibleError.message,

        details:
          possibleError.details,
      };
    }
  }

  if (
    error instanceof Error
  ) {
    return createGenerationError(
      "GENERATION_FAILED",
      "Open Graph metadata generation failed.",
      error.message ||
        "An unexpected generation error occurred.",
    );
  }

  return createGenerationError(
    "GENERATION_FAILED",
    "Open Graph metadata generation failed.",
    "An unknown error interrupted metadata generation.",
  );
}