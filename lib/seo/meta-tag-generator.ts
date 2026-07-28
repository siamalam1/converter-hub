import type {
  MetaTagFormData,
  MetaTagGenerationEngineResult,
  MetaTagGenerationError,
  MetaTagGenerationResult,
  MetaTagStatistics,
  MetaTagValidationIssue,
} from "@/lib/seo/meta-tag-generator-types";

import {
  buildRobotsContent,
  calculateMetaTagSeoScore,
  countDuplicateKeywords,
  countLines,
  createMetaTagValidationIssues,
  escapeHtmlAttribute,
  escapeHtmlText,
  getCanonicalUrlStatus,
  getDescriptionLengthStatus,
  getIndexingStatus,
  getMetaTagScoreGrade,
  getTitleLengthStatus,
  normalizeKeywords,
  normalizeMetaTagFormData,
  normalizeWhitespace,
} from "@/lib/seo/meta-tag-generator-utils";

function createOptionalMetaTag({
  name,
  content,
}: {
  name: string;
  content: string;
}): string {
  if (
    content.length === 0
  ) {
    return "";
  }

  return `<meta name="${escapeHtmlAttribute(
    name,
  )}" content="${escapeHtmlAttribute(
    content,
  )}" />`;
}

function createRequiredMetaTag({
  name,
  content,
}: {
  name: string;
  content: string;
}): string {
  return `<meta name="${escapeHtmlAttribute(
    name,
  )}" content="${escapeHtmlAttribute(
    content,
  )}" />`;
}

function countIssuesBySeverity({
  issues,
  severity,
}: {
  issues: MetaTagValidationIssue[];
  severity:
    | "error"
    | "warning"
    | "success"
    | "info";
}): number {
  return issues.filter(
    (issue) =>
      issue.severity ===
      severity,
  ).length;
}

function countGeneratedTags(
  generatedHtml: string,
): number {
  if (
    generatedHtml.trim()
      .length === 0
  ) {
    return 0;
  }

  return generatedHtml
    .split(/\r\n?|\n/u)
    .filter((line) => {
      const normalizedLine =
        line.trim();

      return (
        normalizedLine.startsWith(
          "<title",
        ) ||
        normalizedLine.startsWith(
          "<meta",
        ) ||
        normalizedLine.startsWith(
          "<link",
        )
      );
    }).length;
}

function buildGeneratedHtml({
  languageAttribute,
  charsetTag,
  viewportTag,
  titleTag,
  descriptionTag,
  keywordsTag,
  authorTag,
  robotsTag,
  canonicalTag,
  themeColorTag,
  applicationNameTag,
  generatorTag,
  referrerTag,
}: {
  languageAttribute: string;
  charsetTag: string;
  viewportTag: string;
  titleTag: string;
  descriptionTag: string;
  keywordsTag: string;
  authorTag: string;
  robotsTag: string;
  canonicalTag: string;
  themeColorTag: string;
  applicationNameTag: string;
  generatorTag: string;
  referrerTag: string;
}): string {
  const headLines = [
    charsetTag,
    viewportTag,
    titleTag,
    descriptionTag,
    keywordsTag,
    authorTag,
    robotsTag,
    canonicalTag,
    themeColorTag,
    applicationNameTag,
    generatorTag,
    referrerTag,
  ].filter(
    (line) =>
      line.length > 0,
  );

  const indentedHeadLines =
    headLines.map(
      (line) =>
        `    ${line}`,
    );

  return [
    `<!doctype html>`,
    `<html lang="${languageAttribute}">`,
    `  <head>`,
    ...indentedHeadLines,
    `  </head>`,
    `  <body>`,
    `    <!-- Page content -->`,
    `  </body>`,
    `</html>`,
  ].join("\n");
}

function createStatistics({
  normalizedFormData,
  normalizedKeywords,
  generatedHtml,
  validationIssues,
}: {
  normalizedFormData: MetaTagFormData;
  normalizedKeywords: string[];
  generatedHtml: string;
  validationIssues: MetaTagValidationIssue[];
}): MetaTagStatistics {
  const errorCount =
    countIssuesBySeverity({
      issues:
        validationIssues,

      severity:
        "error",
    });

  const warningCount =
    countIssuesBySeverity({
      issues:
        validationIssues,

      severity:
        "warning",
    });

  const successCount =
    countIssuesBySeverity({
      issues:
        validationIssues,

      severity:
        "success",
    });

  const infoCount =
    countIssuesBySeverity({
      issues:
        validationIssues,

      severity:
        "info",
    });

  const seoScore =
    calculateMetaTagSeoScore(
      validationIssues,
    );

  return {
    titleLength:
      normalizedFormData.title.length,

    titleStatus:
      getTitleLengthStatus(
        normalizedFormData.title,
      ),

    descriptionLength:
      normalizedFormData.description.length,

    descriptionStatus:
      getDescriptionLengthStatus(
        normalizedFormData.description,
      ),

    keywordCount:
      normalizedKeywords.length,

    uniqueKeywordCount:
      normalizedKeywords.length,

    duplicateKeywordCount:
      countDuplicateKeywords(
        normalizedFormData.keywords,
      ),

    generatedTagCount:
      countGeneratedTags(
        generatedHtml,
      ),

    generatedCharacterCount:
      generatedHtml.length,

    generatedLineCount:
      countLines(
        generatedHtml,
      ),

    canonicalUrlStatus:
      getCanonicalUrlStatus(
        normalizedFormData.canonicalUrl,
      ),

    indexingStatus:
      getIndexingStatus(
        normalizedFormData.robots,
      ),

    errorCount,
    warningCount,
    successCount,
    infoCount,

    seoScore,

    seoScoreGrade:
      getMetaTagScoreGrade(
        seoScore,
      ),
  };
}

function createGenerationError({
  code,
  message,
  details,
  field,
}: MetaTagGenerationError): MetaTagGenerationError {
  return {
    code,
    message,
    details,
    field,
  };
}

export function generateMetaTags(
  formData: MetaTagFormData,
): MetaTagGenerationEngineResult {
  const normalizedFormData =
    normalizeMetaTagFormData(
      formData,
    );

  const validationIssues =
    createMetaTagValidationIssues(
      formData,
    );

  const hasEmptyTitle =
    normalizedFormData.title
      .length === 0;

  const hasEmptyDescription =
    normalizedFormData.description
      .length === 0;

  const hasInvalidCanonicalUrl =
    normalizedFormData.canonicalUrl
      .length > 0 &&
    getCanonicalUrlStatus(
      normalizedFormData.canonicalUrl,
    ) === "invalid";

  if (hasEmptyTitle) {
    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "EMPTY_TITLE",

          message:
            "Page title is required.",

          details:
            "Add a descriptive page title before generating meta tags.",

          field:
            "title",
        }),

      validationIssues,
    };
  }

  if (hasEmptyDescription) {
    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "EMPTY_DESCRIPTION",

          message:
            "Meta description is required.",

          details:
            "Add a useful page summary before generating meta tags.",

          field:
            "description",
        }),

      validationIssues,
    };
  }

  if (
    hasInvalidCanonicalUrl
  ) {
    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "INVALID_CANONICAL_URL",

          message:
            "Canonical URL is invalid.",

          details:
            "Use a complete HTTP or HTTPS URL, or leave the field empty.",

          field:
            "canonicalUrl",
        }),

      validationIssues,
    };
  }

  try {
    const normalizedKeywords =
      normalizeKeywords(
        normalizedFormData.keywords,
      );

    const robotsContent =
      buildRobotsContent(
        normalizedFormData.robots,
      );

    const titleTag =
      `<title>${escapeHtmlText(
        normalizedFormData.title,
      )}</title>`;

    const descriptionTag =
      createRequiredMetaTag({
        name:
          "description",

        content:
          normalizedFormData.description,
      });

    const keywordsTag =
      createOptionalMetaTag({
        name:
          "keywords",

        content:
          normalizedKeywords.join(
            ", ",
          ),
      });

    const authorTag =
      createOptionalMetaTag({
        name:
          "author",

        content:
          normalizedFormData.author,
      });

    const robotsTag =
      createRequiredMetaTag({
        name:
          "robots",

        content:
          robotsContent,
      });

    const canonicalTag =
      normalizedFormData.canonicalUrl
        .length > 0
        ? `<link rel="canonical" href="${escapeHtmlAttribute(
            normalizedFormData.canonicalUrl,
          )}" />`
        : "";

    const charsetTag =
      `<meta charset="${escapeHtmlAttribute(
        normalizedFormData.charset,
      )}" />`;

    const viewportTag =
      createRequiredMetaTag({
        name:
          "viewport",

        content:
          normalizedFormData.viewport,
      });

    const languageAttribute =
      escapeHtmlAttribute(
        normalizeWhitespace(
          normalizedFormData.language,
        ) || "en",
      );

    const themeColorTag =
      createOptionalMetaTag({
        name:
          "theme-color",

        content:
          normalizedFormData.themeColor,
      });

    const applicationNameTag =
      createOptionalMetaTag({
        name:
          "application-name",

        content:
          normalizedFormData.applicationName,
      });

    const generatorTag =
      createOptionalMetaTag({
        name:
          "generator",

        content:
          normalizedFormData.generator,
      });

    const referrerTag =
      createOptionalMetaTag({
        name:
          "referrer",

        content:
          normalizedFormData.referrerPolicy,
      });

    const generatedHtml =
      buildGeneratedHtml({
        languageAttribute,
        charsetTag,
        viewportTag,
        titleTag,
        descriptionTag,
        keywordsTag,
        authorTag,
        robotsTag,
        canonicalTag,
        themeColorTag,
        applicationNameTag,
        generatorTag,
        referrerTag,
      });

    const statistics =
      createStatistics({
        normalizedFormData,
        normalizedKeywords,
        generatedHtml,
        validationIssues,
      });

    const generationResult:
      MetaTagGenerationResult = {
        normalizedFormData,

        normalizedKeywords,
        robotsContent,

        titleTag,
        descriptionTag,
        keywordsTag,
        authorTag,
        robotsTag,
        canonicalTag,

        charsetTag,
        viewportTag,
        languageAttribute,
        themeColorTag,

        applicationNameTag,
        generatorTag,
        referrerTag,

        generatedHtml,

        validationIssues,
        statistics,

        generatedAt:
          new Date().toISOString(),
      };

    return {
      success:
        true,

      result:
        generationResult,
    };
  } catch (error) {
    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "GENERATION_FAILED",

          message:
            "Meta tags could not be generated.",

          details:
            error instanceof Error
              ? error.message
              : "An unexpected generation error occurred.",

          field:
            "general",
        }),

      validationIssues,
    };
  }
}

export function getMetaTagGenerationError(
  error: unknown,
): MetaTagGenerationError {
  if (
    typeof error ===
      "object" &&
    error !== null &&
    "code" in error &&
    "message" in error
  ) {
    const possibleError =
      error as Partial<MetaTagGenerationError>;

    return {
      code:
        possibleError.code ??
        "UNKNOWN_ERROR",

      message:
        possibleError.message ??
        "An unexpected error occurred.",

      details:
        possibleError.details,

      field:
        possibleError.field,
    };
  }

  if (
    error instanceof Error
  ) {
    return {
      code:
        "UNKNOWN_ERROR",

      message:
        error.message,

      details:
        error.stack,

      field:
        "general",
    };
  }

  return {
    code:
      "UNKNOWN_ERROR",

    message:
      "An unexpected error occurred.",

    details:
      "The error did not contain additional diagnostic information.",

    field:
      "general",
  };
}