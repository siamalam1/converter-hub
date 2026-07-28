import {
  META_TAG_DESCRIPTION_LIMITS,
  META_TAG_MAX_KEYWORD_COUNT,
  META_TAG_TITLE_LIMITS,
} from "@/lib/seo/meta-tag-generator-constants";

import type {
  MetaRobotsOptions,
  MetaTagFormData,
  MetaTagIndexingStatus,
  MetaTagLengthStatus,
  MetaTagScoreGrade,
  MetaTagUrlStatus,
  MetaTagValidationIssue,
} from "@/lib/seo/meta-tag-generator-types";

export function normalizeWhitespace(
  value: string,
): string {
  return value
    .replace(/\s+/gu, " ")
    .trim();
}

export function normalizeMultilineText(
  value: string,
): string {
  return value
    .replace(/\r\n?/gu, "\n")
    .trim();
}

export function escapeHtmlAttribute(
  value: string,
): string {
  return value
    .replace(/&/gu, "&amp;")
    .replace(/"/gu, "&quot;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;");
}

export function escapeHtmlText(
  value: string,
): string {
  return value
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;");
}

export function normalizeKeywords(
  value: string,
): string[] {
  const keywordMap =
    new Map<string, string>();

  value
    .split(/[,\n;]+/u)
    .map((keyword) =>
      normalizeWhitespace(keyword),
    )
    .filter(
      (keyword) =>
        keyword.length > 0,
    )
    .forEach((keyword) => {
      const normalizedKey =
        keyword.toLocaleLowerCase();

      if (
        !keywordMap.has(
          normalizedKey,
        )
      ) {
        keywordMap.set(
          normalizedKey,
          keyword,
        );
      }
    });

  return Array.from(
    keywordMap.values(),
  ).slice(
    0,
    META_TAG_MAX_KEYWORD_COUNT,
  );
}

export function getRawKeywordList(
  value: string,
): string[] {
  return value
    .split(/[,\n;]+/u)
    .map((keyword) =>
      normalizeWhitespace(keyword),
    )
    .filter(
      (keyword) =>
        keyword.length > 0,
    );
}

export function countDuplicateKeywords(
  value: string,
): number {
  const rawKeywords =
    getRawKeywordList(value);

  const normalizedKeywords =
    rawKeywords.map((keyword) =>
      keyword.toLocaleLowerCase(),
    );

  return (
    normalizedKeywords.length -
    new Set(
      normalizedKeywords,
    ).size
  );
}

export function isValidAbsoluteUrl(
  value: string,
): boolean {
  const normalizedValue =
    value.trim();

  if (
    normalizedValue.length === 0
  ) {
    return false;
  }

  try {
    const parsedUrl =
      new URL(
        normalizedValue,
      );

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

export function normalizeCanonicalUrl(
  value: string,
): string {
  const normalizedValue =
    value.trim();

  if (
    normalizedValue.length === 0
  ) {
    return "";
  }

  try {
    const parsedUrl =
      new URL(
        normalizedValue,
      );

    parsedUrl.hash = "";

    return parsedUrl.toString();
  } catch {
    return normalizedValue;
  }
}

export function getLengthStatus({
  length,
  recommendedMinimum,
  recommendedMaximum,
}: {
  length: number;
  recommendedMinimum: number;
  recommendedMaximum: number;
}): MetaTagLengthStatus {
  if (length === 0) {
    return "missing";
  }

  if (
    length <
    recommendedMinimum
  ) {
    return "too-short";
  }

  if (
    length >
    recommendedMaximum
  ) {
    return "too-long";
  }

  return "optimal";
}

export function getCanonicalUrlStatus(
  canonicalUrl: string,
): MetaTagUrlStatus {
  if (
    canonicalUrl.trim()
      .length === 0
  ) {
    return "missing";
  }

  return isValidAbsoluteUrl(
    canonicalUrl,
  )
    ? "valid"
    : "invalid";
}

export function buildRobotsContent(
  robots: MetaRobotsOptions,
): string {
  const directives: string[] =
    [
      robots.index,
      robots.follow,
    ];

  directives.push(
    robots.archive
      ? "archive"
      : "noarchive",
  );

  directives.push(
    robots.imageIndex
      ? "imageindex"
      : "noimageindex",
  );

  directives.push(
    robots.snippet,
  );

  directives.push(
    robots.imagePreview,
  );

  directives.push(
    robots.videoPreview,
  );

  directives.push(
    robots.translate
      ? "translate"
      : "notranslate",
  );

  return Array.from(
    new Set(directives),
  ).join(", ");
}

export function getIndexingStatus(
  robots: MetaRobotsOptions,
): MetaTagIndexingStatus {
  if (
    robots.index ===
    "noindex"
  ) {
    return "noindex";
  }

  if (
    robots.follow ===
      "nofollow" ||
    robots.snippet ===
      "nosnippet" ||
    robots.imagePreview ===
      "max-image-preview:none" ||
    robots.videoPreview ===
      "max-video-preview:0"
  ) {
    return "restricted";
  }

  return "indexable";
}

export function normalizeMetaTagFormData(
  formData: MetaTagFormData,
): MetaTagFormData {
  return {
    title:
      normalizeWhitespace(
        formData.title,
      ),

    description:
      normalizeWhitespace(
        formData.description,
      ),

    keywords:
      normalizeKeywords(
        formData.keywords,
      ).join(", "),

    author:
      normalizeWhitespace(
        formData.author,
      ),

    canonicalUrl:
      normalizeCanonicalUrl(
        formData.canonicalUrl,
      ),

    language:
      normalizeWhitespace(
        formData.language,
      ) || "en",

    charset:
      normalizeWhitespace(
        formData.charset,
      ) || "UTF-8",

    viewport:
      normalizeWhitespace(
        formData.viewport,
      ) ||
      "width=device-width, initial-scale=1",

    themeColor:
      normalizeWhitespace(
        formData.themeColor,
      ),

    applicationName:
      normalizeWhitespace(
        formData.applicationName,
      ),

    generator:
      normalizeWhitespace(
        formData.generator,
      ),

    referrerPolicy:
      normalizeWhitespace(
        formData.referrerPolicy,
      ),

    robots: {
      ...formData.robots,
    },
  };
}

export function createMetaTagValidationIssues(
  formData: MetaTagFormData,
): MetaTagValidationIssue[] {
  const issues:
    MetaTagValidationIssue[] =
    [];

  const normalizedTitle =
    normalizeWhitespace(
      formData.title,
    );

  const normalizedDescription =
    normalizeWhitespace(
      formData.description,
    );

  const rawKeywords =
    getRawKeywordList(
      formData.keywords,
    );

  const duplicateKeywordCount =
    countDuplicateKeywords(
      formData.keywords,
    );

  const uniqueKeywords =
    normalizeKeywords(
      formData.keywords,
    );

  const canonicalStatus =
    getCanonicalUrlStatus(
      formData.canonicalUrl,
    );

  if (
    normalizedTitle.length === 0
  ) {
    issues.push({
      id:
        "missing-title",

      field:
        "title",

      severity:
        "error",

      title:
        "Page title is missing",

      message:
        "A descriptive page title is required before production-ready meta tags can be generated.",

      suggestion:
        "Add a concise title that clearly describes the page.",
    });
  } else if (
    normalizedTitle.length <
    META_TAG_TITLE_LIMITS.recommendedMinimum
  ) {
    issues.push({
      id:
        "short-title",

      field:
        "title",

      severity:
        "warning",

      title:
        "Page title may be too short",

      message:
        `The current title contains ${normalizedTitle.length} characters.`,

      suggestion:
        `Aim for approximately ${META_TAG_TITLE_LIMITS.recommendedMinimum}–${META_TAG_TITLE_LIMITS.recommendedMaximum} characters.`,
    });
  } else if (
    normalizedTitle.length >
    META_TAG_TITLE_LIMITS.recommendedMaximum
  ) {
    issues.push({
      id:
        "long-title",

      field:
        "title",

      severity:
        normalizedTitle.length >
        META_TAG_TITLE_LIMITS.maximum
          ? "error"
          : "warning",

      title:
        "Page title may be truncated",

      message:
        `The current title contains ${normalizedTitle.length} characters.`,

      suggestion:
        `Keep the title at or below approximately ${META_TAG_TITLE_LIMITS.recommendedMaximum} characters.`,
    });
  } else {
    issues.push({
      id:
        "optimal-title",

      field:
        "title",

      severity:
        "success",

      title:
        "Page title length looks good",

      message:
        `The title contains ${normalizedTitle.length} characters and is within the recommended range.`,
    });
  }

  if (
    normalizedDescription.length ===
    0
  ) {
    issues.push({
      id:
        "missing-description",

      field:
        "description",

      severity:
        "error",

      title:
        "Meta description is missing",

      message:
        "A useful meta description helps explain the page in search results.",

      suggestion:
        "Add a clear summary of the page content and user benefit.",
    });
  } else if (
    normalizedDescription.length <
    META_TAG_DESCRIPTION_LIMITS.recommendedMinimum
  ) {
    issues.push({
      id:
        "short-description",

      field:
        "description",

      severity:
        "warning",

      title:
        "Meta description may be too short",

      message:
        `The current description contains ${normalizedDescription.length} characters.`,

      suggestion:
        `Aim for approximately ${META_TAG_DESCRIPTION_LIMITS.recommendedMinimum}–${META_TAG_DESCRIPTION_LIMITS.recommendedMaximum} characters.`,
    });
  } else if (
    normalizedDescription.length >
    META_TAG_DESCRIPTION_LIMITS.recommendedMaximum
  ) {
    issues.push({
      id:
        "long-description",

      field:
        "description",

      severity:
        normalizedDescription.length >
        META_TAG_DESCRIPTION_LIMITS.maximum
          ? "error"
          : "warning",

      title:
        "Meta description may be truncated",

      message:
        `The current description contains ${normalizedDescription.length} characters.`,

      suggestion:
        `Keep the description at or below approximately ${META_TAG_DESCRIPTION_LIMITS.recommendedMaximum} characters.`,
    });
  } else {
    issues.push({
      id:
        "optimal-description",

      field:
        "description",

      severity:
        "success",

      title:
        "Meta description length looks good",

      message:
        `The description contains ${normalizedDescription.length} characters and is within the recommended range.`,
    });
  }

  if (
    formData.canonicalUrl.trim()
      .length === 0
  ) {
    issues.push({
      id:
        "missing-canonical",

      field:
        "canonicalUrl",

      severity:
        "info",

      title:
        "Canonical URL is not set",

      message:
        "A canonical URL is optional, but it can help clarify the preferred URL for duplicate or similar pages.",
    });
  } else if (
    canonicalStatus ===
    "invalid"
  ) {
    issues.push({
      id:
        "invalid-canonical",

      field:
        "canonicalUrl",

      severity:
        "error",

      title:
        "Canonical URL is invalid",

      message:
        "The canonical URL must be an absolute HTTP or HTTPS URL.",

      suggestion:
        "Use a full URL such as https://example.com/page.",
    });
  } else {
    issues.push({
      id:
        "valid-canonical",

      field:
        "canonicalUrl",

      severity:
        "success",

      title:
        "Canonical URL is valid",

      message:
        "The canonical URL uses a valid absolute HTTP or HTTPS address.",
    });
  }

  if (
    rawKeywords.length === 0
  ) {
    issues.push({
      id:
        "missing-keywords",

      field:
        "keywords",

      severity:
        "info",

      title:
        "No keywords were added",

      message:
        "The keywords meta tag is optional and is not a major ranking signal for modern search engines.",
    });
  } else {
    if (
      duplicateKeywordCount > 0
    ) {
      issues.push({
        id:
          "duplicate-keywords",

        field:
          "keywords",

        severity:
          "warning",

        title:
          "Duplicate keywords detected",

        message:
          `${duplicateKeywordCount} duplicate keyword entr${duplicateKeywordCount === 1 ? "y was" : "ies were"} found.`,

        suggestion:
          "Keep each keyword or phrase only once.",
      });
    }

    if (
      uniqueKeywords.length >
      META_TAG_MAX_KEYWORD_COUNT
    ) {
      issues.push({
        id:
          "too-many-keywords",

        field:
          "keywords",

        severity:
          "warning",

        title:
          "Too many keywords",

        message:
          `Only the first ${META_TAG_MAX_KEYWORD_COUNT} unique keywords will be used.`,

        suggestion:
          "Use a smaller, focused set of relevant phrases.",
      });
    }
  }

  if (
    formData.robots.index ===
    "noindex"
  ) {
    issues.push({
      id:
        "robots-noindex",

      field:
        "robots",

      severity:
        "warning",

      title:
        "Search indexing is disabled",

      message:
        "The generated robots directive asks search engines not to index this page.",

      suggestion:
        "Use index unless the page should intentionally stay out of search results.",
    });
  } else {
    issues.push({
      id:
        "robots-index",

      field:
        "robots",

      severity:
        "success",

      title:
        "Search indexing is enabled",

      message:
        "The robots directive allows the page to be indexed.",
    });
  }

  if (
    formData.robots.follow ===
    "nofollow"
  ) {
    issues.push({
      id:
        "robots-nofollow",

      field:
        "robots",

      severity:
        "warning",

      title:
        "Link following is disabled",

      message:
        "The generated robots directive asks search engines not to follow links on this page.",
    });
  }

  return issues;
}

export function calculateMetaTagSeoScore(
  issues: MetaTagValidationIssue[],
): number {
  let score = 100;

  issues.forEach((issue) => {
    if (
      issue.severity ===
      "error"
    ) {
      score -= 20;
    }

    if (
      issue.severity ===
      "warning"
    ) {
      score -= 8;
    }

    if (
      issue.severity ===
      "info"
    ) {
      score -= 2;
    }
  });

  return Math.max(
    0,
    Math.min(
      100,
      score,
    ),
  );
}

export function getMetaTagScoreGrade(
  score: number,
): MetaTagScoreGrade {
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

export function countLines(
  value: string,
): number {
  if (
    value.length === 0
  ) {
    return 0;
  }

  return value.split(
    /\r\n?|\n/u,
  ).length;
}

export function getPreviewHostname(
  canonicalUrl: string,
): string {
  if (
    !isValidAbsoluteUrl(
      canonicalUrl,
    )
  ) {
    return "example.com";
  }

  try {
    return new URL(
      canonicalUrl,
    ).hostname;
  } catch {
    return "example.com";
  }
}

export function getPreviewDisplayUrl(
  canonicalUrl: string,
): string {
  if (
    !isValidAbsoluteUrl(
      canonicalUrl,
    )
  ) {
    return "https://example.com/page";
  }

  try {
    const parsedUrl =
      new URL(
        canonicalUrl,
      );

    return `${parsedUrl.origin}${parsedUrl.pathname}`;
  } catch {
    return "https://example.com/page";
  }
}

export function createSlugFallback(
  value: string,
): string {
  return normalizeWhitespace(
    value,
  )
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(
      /[\u0300-\u036f]/gu,
      "",
    )
    .replace(
      /[^a-z0-9]+/gu,
      "-",
    )
    .replace(
      /^-+|-+$/gu,
      "",
    )
    .slice(
      0,
      80,
    );
}

export function createFallbackCanonicalUrl(
  title: string,
): string {
  const slug =
    createSlugFallback(title) ||
    "page";

  return `https://example.com/${slug}`;
}

export function getTitleLengthStatus(
  title: string,
): MetaTagLengthStatus {
  return getLengthStatus({
    length:
      normalizeWhitespace(
        title,
      ).length,

    recommendedMinimum:
      META_TAG_TITLE_LIMITS.recommendedMinimum,

    recommendedMaximum:
      META_TAG_TITLE_LIMITS.recommendedMaximum,
  });
}

export function getDescriptionLengthStatus(
  description: string,
): MetaTagLengthStatus {
  return getLengthStatus({
    length:
      normalizeWhitespace(
        description,
      ).length,

    recommendedMinimum:
      META_TAG_DESCRIPTION_LIMITS.recommendedMinimum,

    recommendedMaximum:
      META_TAG_DESCRIPTION_LIMITS.recommendedMaximum,
  });
}