import {
  SITEMAP_MAX_URL_ENTRIES,
  SITEMAP_XML_DECLARATION,
  SITEMAP_XML_NAMESPACE,
} from "./sitemap-generator-constants";

import {
  calculateSitemapConfigurationScore,
  countSitemapLines,
  createSitemapHostSummaries,
  createSitemapValidationIssues,
  escapeSitemapXml,
  findDuplicateSitemapUrls,
  getEffectiveSitemapChangeFrequency,
  getEffectiveSitemapLastModified,
  getEffectiveSitemapPriority,
  getSitemapConfigurationGrade,
  isAbsoluteHttpUrl,
  isValidSitemapDate,
  isValidSitemapPriority,
  normalizeSitemapFormData,
  removeDuplicateSitemapEntries,
} from "./sitemap-generator-utils";

import type {
  SitemapFormData,
  SitemapGenerationEngineResult,
  SitemapGenerationError,
  SitemapGenerationResult,
  SitemapStatistics,
  SitemapUrlEntry,
  SitemapValidationIssue,
} from "./sitemap-generator-types";

function createSitemapUrlXmlBlock(
  entry: SitemapUrlEntry,
  formData: SitemapFormData,
): string {
  const {
    globalSettings,
  } = formData;

  const lastModified =
    getEffectiveSitemapLastModified(
      entry,
      globalSettings,
    );

  const changeFrequency =
    getEffectiveSitemapChangeFrequency(
      entry,
      globalSettings,
    );

  const priority =
    getEffectiveSitemapPriority(
      entry,
      globalSettings,
    );

  const lines: string[] =
    [
      "  <url>",
      `    <loc>${escapeSitemapXml(entry.url)}</loc>`,
    ];

  if (
    lastModified &&
    isValidSitemapDate(
      lastModified,
    )
  ) {
    lines.push(
      `    <lastmod>${escapeSitemapXml(lastModified)}</lastmod>`,
    );
  }

  if (
    changeFrequency
  ) {
    lines.push(
      `    <changefreq>${escapeSitemapXml(changeFrequency)}</changefreq>`,
    );
  }

  if (
    priority &&
    isValidSitemapPriority(
      priority,
    )
  ) {
    lines.push(
      `    <priority>${escapeSitemapXml(priority)}</priority>`,
    );
  }

  lines.push(
    "  </url>",
  );

  return lines.join(
    "\n",
  );
}

function createGeneratedSitemapXml(
  formData: SitemapFormData,
): string {
  const validUniqueEntries =
    removeDuplicateSitemapEntries(
      formData.urlEntries.filter(
        (entry) =>
          Boolean(
            entry.url,
          ) &&
          isAbsoluteHttpUrl(
            entry.url,
          ),
      ),
    );

  const xmlBlocks =
    validUniqueEntries.map(
      (entry) =>
        createSitemapUrlXmlBlock(
          entry,
          formData,
        ),
    );

  const xmlLines: string[] =
    [
      SITEMAP_XML_DECLARATION,
      `<urlset xmlns="${SITEMAP_XML_NAMESPACE}">`,
    ];

  if (
    xmlBlocks.length > 0
  ) {
    xmlLines.push(
      ...xmlBlocks,
    );
  }

  xmlLines.push(
    "</urlset>",
  );

  return xmlLines.join(
    "\n",
  );
}

function countValidationSeverity(
  issues: SitemapValidationIssue[],
  severity:
    | "error"
    | "warning"
    | "success"
    | "info",
): number {
  return issues.filter(
    (issue) =>
      issue.severity ===
      severity,
  ).length;
}

function createSitemapStatistics(
  formData: SitemapFormData,
  generatedXml: string,
  issues: SitemapValidationIssue[],
): SitemapStatistics {
  const normalizedEntries =
    formData.urlEntries;

  const validEntries =
    normalizedEntries.filter(
      (entry) =>
        Boolean(
          entry.url,
        ) &&
        isAbsoluteHttpUrl(
          entry.url,
        ),
    );

  const invalidEntries =
    normalizedEntries.filter(
      (entry) =>
        !entry.url ||
        !isAbsoluteHttpUrl(
          entry.url,
        ),
    );

  const duplicateUrls =
    findDuplicateSitemapUrls(
      formData,
    );

  const uniqueEntries =
    removeDuplicateSitemapEntries(
      validEntries,
    );

  const hostSummaries =
    createSitemapHostSummaries(
      validEntries,
    );

  const urlsWithLastModifiedCount =
    uniqueEntries.filter(
      (entry) =>
        Boolean(
          getEffectiveSitemapLastModified(
            entry,
            formData.globalSettings,
          ),
        ),
    ).length;

  const urlsWithChangeFrequencyCount =
    uniqueEntries.filter(
      (entry) =>
        Boolean(
          getEffectiveSitemapChangeFrequency(
            entry,
            formData.globalSettings,
          ),
        ),
    ).length;

  const urlsWithPriorityCount =
    uniqueEntries.filter(
      (entry) =>
        Boolean(
          getEffectiveSitemapPriority(
            entry,
            formData.globalSettings,
          ),
        ),
    ).length;

  const urlsWithoutOptionalMetadataCount =
    uniqueEntries.filter(
      (entry) =>
        !getEffectiveSitemapLastModified(
          entry,
          formData.globalSettings,
        ) &&
        !getEffectiveSitemapChangeFrequency(
          entry,
          formData.globalSettings,
        ) &&
        !getEffectiveSitemapPriority(
          entry,
          formData.globalSettings,
        ),
    ).length;

  const configurationScore =
    calculateSitemapConfigurationScore(
      formData,
      issues,
    );

  return {
    totalUrlCount:
      normalizedEntries.length,

    validUrlCount:
      validEntries.length,

    invalidUrlCount:
      invalidEntries.length,

    uniqueUrlCount:
      uniqueEntries.length,

    duplicateUrlCount:
      duplicateUrls.reduce(
        (
          totalCount,
          duplicateUrl,
        ) =>
          totalCount +
          Math.max(
            0,
            duplicateUrl.urlEntryIds.length -
              1,
          ),
        0,
      ),

    uniqueHostCount:
      hostSummaries.length,

    mixedHostCount:
      Math.max(
        0,
        hostSummaries.length - 1,
      ),

    urlsWithLastModifiedCount,

    urlsWithChangeFrequencyCount,

    urlsWithPriorityCount,

    urlsWithoutOptionalMetadataCount,

    generatedLineCount:
      countSitemapLines(
        generatedXml,
      ),

    generatedCharacterCount:
      generatedXml.length,

    errorCount:
      countValidationSeverity(
        issues,
        "error",
      ),

    warningCount:
      countValidationSeverity(
        issues,
        "warning",
      ),

    successCount:
      countValidationSeverity(
        issues,
        "success",
      ),

    infoCount:
      countValidationSeverity(
        issues,
        "info",
      ),

    configurationScore,

    configurationGrade:
      getSitemapConfigurationGrade(
        configurationScore,
      ),

    hostSummaries,
  };
}

function hasBlockingValidationError(
  issues: SitemapValidationIssue[],
): boolean {
  return issues.some(
    (issue) =>
      issue.severity ===
      "error",
  );
}

function createGenerationFailure(
  code:
    | "EMPTY_SITEMAP"
    | "INVALID_URLS"
    | "URL_LIMIT_EXCEEDED"
    | "GENERATION_FAILED",
  message: string,
  details: string,
  validationIssues: SitemapValidationIssue[],
): SitemapGenerationEngineResult {
  return {
    success:
      false,

    error: {
      code,
      message,
      details,
    },

    validationIssues,
  };
}

export function generateSitemap(
  formData: SitemapFormData,
): SitemapGenerationEngineResult {
  try {
    const normalizedFormData =
      normalizeSitemapFormData(
        formData,
      );

    const validationIssues =
      createSitemapValidationIssues(
        normalizedFormData,
      );

    if (
      normalizedFormData.urlEntries.length ===
      0
    ) {
      return createGenerationFailure(
        "EMPTY_SITEMAP",
        "The Sitemap is empty.",
        "Add at least one valid HTTP or HTTPS URL before generating the Sitemap.",
        validationIssues,
      );
    }

    if (
      normalizedFormData.urlEntries.length >
      SITEMAP_MAX_URL_ENTRIES
    ) {
      return createGenerationFailure(
        "URL_LIMIT_EXCEEDED",
        "The URL entry limit was exceeded.",
        `This generator supports up to ${SITEMAP_MAX_URL_ENTRIES.toLocaleString()} URL entries in one Sitemap.`,
        validationIssues,
      );
    }

    if (
      hasBlockingValidationError(
        validationIssues,
      )
    ) {
      return createGenerationFailure(
        "INVALID_URLS",
        "The Sitemap contains invalid data.",
        "Correct the validation errors before generating the final XML file.",
        validationIssues,
      );
    }

    const generatedXml =
      createGeneratedSitemapXml(
        normalizedFormData,
      );

    const statistics =
      createSitemapStatistics(
        normalizedFormData,
        generatedXml,
        validationIssues,
      );

    const result: SitemapGenerationResult =
      {
        normalizedFormData,

        generatedXml,

        validationIssues,

        duplicateUrls:
          findDuplicateSitemapUrls(
            normalizedFormData,
          ),

        statistics,

        generatedAt:
          new Date().toISOString(),
      };

    return {
      success:
        true,

      result,
    };
  } catch (error) {
    const generationError =
      getSitemapGenerationError(
        error,
      );

    return createGenerationFailure(
      generationError.code,
      generationError.message,
      generationError.details,
      [],
    );
  }
}

export function createSitemapPreview(
  formData: SitemapFormData,
): string {
  try {
    const normalizedFormData =
      normalizeSitemapFormData(
        formData,
      );

    return createGeneratedSitemapXml(
      normalizedFormData,
    );
  } catch {
    return [
      SITEMAP_XML_DECLARATION,
      `<urlset xmlns="${SITEMAP_XML_NAMESPACE}">`,
      "</urlset>",
    ].join(
      "\n",
    );
  }
}

export function getSitemapGenerationError(
  error: unknown,
): SitemapGenerationError {
  if (
    error instanceof Error
  ) {
    return {
      code:
        "GENERATION_FAILED",

      message:
        "The Sitemap could not be generated.",

      details:
        error.message ||
        "An unexpected Sitemap generation error occurred.",
    };
  }

  if (
    typeof error ===
      "string" &&
    error.trim()
  ) {
    return {
      code:
        "GENERATION_FAILED",

      message:
        "The Sitemap could not be generated.",

      details:
        error.trim(),
    };
  }

  return {
    code:
      "GENERATION_FAILED",

    message:
      "The Sitemap could not be generated.",

    details:
      "An unexpected Sitemap generation error occurred.",
  };
}