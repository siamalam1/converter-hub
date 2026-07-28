import type {
  RobotsTxtFormData,
  RobotsTxtGenerationEngineResult,
  RobotsTxtGenerationError,
  RobotsTxtGenerationResult,
  RobotsTxtStatistics,
  RobotsTxtValidationIssue,
} from "@/lib/seo/robots-txt-generator-types";

import {
  calculateRobotsTxtConfigurationScore,
  countLines,
  createRobotsTxtValidationIssues,
  detectDuplicateCrawlerGroups,
  detectDuplicateRules,
  detectRuleConflicts,
  formatRobotsTxtCommentLines,
  getRobotsTxtConfigurationGrade,
  getRobotsTxtIndexingRisk,
  isValidAbsoluteHttpUrl,
  normalizeRobotsTxtFormData,
} from "@/lib/seo/robots-txt-generator-utils";

function countIssuesBySeverity({
  issues,
  severity,
}: {
  issues: RobotsTxtValidationIssue[];
  severity:
    | "error"
    | "warning"
    | "success"
    | "info";
}): number {
  return issues.filter(
    (issue) =>
      issue.severity === severity,
  ).length;
}

function buildCrawlerGroupLines(
  formData: RobotsTxtFormData,
): string[] {
  const groupBlocks =
    formData.crawlerGroups
      .filter(
        (group) =>
          group.userAgents.length > 0,
      )
      .map((group) => {
        const lines: string[] =
          [];

        group.userAgents.forEach(
          (userAgent) => {
            lines.push(
              `User-agent: ${userAgent}`,
            );
          },
        );

        group.rules.forEach(
          (rule) => {
            const ruleCommentLines =
              formatRobotsTxtCommentLines(
                rule.comment,
              );

            lines.push(
              ...ruleCommentLines,
            );

            if (
              rule.path.length === 0
            ) {
              return;
            }

            const directive =
              rule.type === "allow"
                ? "Allow"
                : "Disallow";

            lines.push(
              `${directive}: ${rule.path}`,
            );
          },
        );

        if (
          group.crawlDelay.length > 0
        ) {
          lines.push(
            `Crawl-delay: ${group.crawlDelay}`,
          );
        }

        return lines;
      })
      .filter(
        (block) =>
          block.length > 0,
      );

  return groupBlocks.flatMap(
    (block, index) =>
      index === 0
        ? block
        : ["", ...block],
  );
}

function buildGlobalDirectiveLines(
  formData: RobotsTxtFormData,
): string[] {
  const lines: string[] =
    [];

  if (
    formData.globalSettings.host.length >
    0
  ) {
    lines.push(
      `Host: ${formData.globalSettings.host}`,
    );
  }

  formData.globalSettings.sitemapUrls.forEach(
    (sitemapUrl) => {
      if (
        sitemapUrl.length === 0
      ) {
        return;
      }

      lines.push(
        `Sitemap: ${sitemapUrl}`,
      );
    },
  );

  return lines;
}

function buildGeneratedRobotsTxt(
  formData: RobotsTxtFormData,
): string {
  const headerLines =
    formatRobotsTxtCommentLines(
      formData.globalSettings.headerComment,
    );

  const crawlerLines =
    buildCrawlerGroupLines(
      formData,
    );

  const globalLines =
    buildGlobalDirectiveLines(
      formData,
    );

  const footerLines =
    formatRobotsTxtCommentLines(
      formData.globalSettings.footerComment,
    );

  const sections: string[][] =
    [];

  if (headerLines.length > 0) {
    sections.push(headerLines);
  }

  if (crawlerLines.length > 0) {
    sections.push(crawlerLines);
  }

  if (globalLines.length > 0) {
    sections.push(globalLines);
  }

  if (footerLines.length > 0) {
    sections.push(footerLines);
  }

  return sections
    .flatMap(
      (section, index) =>
        index === 0
          ? section
          : ["", ...section],
    )
    .join("\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}

function createStatistics({
  normalizedFormData,
  generatedText,
  validationIssues,
}: {
  normalizedFormData:
    RobotsTxtFormData;

  generatedText: string;

  validationIssues:
    RobotsTxtValidationIssue[];
}): RobotsTxtStatistics {
  const duplicateRules =
    detectDuplicateRules(
      normalizedFormData.crawlerGroups,
    );

  const conflictingRules =
    detectRuleConflicts(
      normalizedFormData.crawlerGroups,
    );

  const duplicateCrawlerGroups =
    detectDuplicateCrawlerGroups(
      normalizedFormData.crawlerGroups,
    );

  const userAgentCount =
    normalizedFormData.crawlerGroups.reduce(
      (total, group) =>
        total +
        group.userAgents.length,
      0,
    );

  const allowRuleCount =
    normalizedFormData.crawlerGroups.reduce(
      (total, group) =>
        total +
        group.rules.filter(
          (rule) =>
            rule.type === "allow" &&
            rule.path.length > 0,
        ).length,
      0,
    );

  const disallowRuleCount =
    normalizedFormData.crawlerGroups.reduce(
      (total, group) =>
        total +
        group.rules.filter(
          (rule) =>
            rule.type === "disallow" &&
            rule.path.length > 0,
        ).length,
      0,
    );

  const sitemapCount =
    normalizedFormData.globalSettings.sitemapUrls.length;

  const validSitemapCount =
    normalizedFormData.globalSettings.sitemapUrls.filter(
      isValidAbsoluteHttpUrl,
    ).length;

  const invalidSitemapCount =
    sitemapCount -
    validSitemapCount;

  const groupsWithCrawlDelayCount =
    normalizedFormData.crawlerGroups.filter(
      (group) =>
        group.crawlDelay.length > 0,
    ).length;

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

  const configurationScore =
    calculateRobotsTxtConfigurationScore(
      validationIssues,
    );

  return {
    crawlerGroupCount:
      normalizedFormData.crawlerGroups.length,

    userAgentCount,

    allowRuleCount,

    disallowRuleCount,

    totalRuleCount:
      allowRuleCount +
      disallowRuleCount,

    sitemapCount,

    validSitemapCount,

    invalidSitemapCount,

    groupsWithCrawlDelayCount,

    duplicateRuleCount:
      duplicateRules.length,

    conflictingRuleCount:
      conflictingRules.length,

    duplicateCrawlerGroupCount:
      duplicateCrawlerGroups.length,

    generatedLineCount:
      countLines(
        generatedText,
      ),

    generatedCharacterCount:
      generatedText.length,

    errorCount,
    warningCount,
    successCount,
    infoCount,

    indexingRisk:
      getRobotsTxtIndexingRisk(
        normalizedFormData.crawlerGroups,
      ),

    configurationScore,

    configurationGrade:
      getRobotsTxtConfigurationGrade(
        configurationScore,
      ),
  };
}

function createGenerationError(
  error: RobotsTxtGenerationError,
): RobotsTxtGenerationError {
  return {
    ...error,
  };
}

export function generateRobotsTxt(
  formData: RobotsTxtFormData,
): RobotsTxtGenerationEngineResult {
  const normalizedFormData =
    normalizeRobotsTxtFormData(
      formData,
    );

  const validationIssues =
    createRobotsTxtValidationIssues(
      formData,
    );

  if (
    normalizedFormData.crawlerGroups.length ===
    0
  ) {
    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "NO_CRAWLER_GROUPS",

          message:
            "At least one crawler group is required.",

          details:
            "Add a crawler group before generating robots.txt.",

          field:
            "crawlerGroup",
        }),

      validationIssues,
    };
  }

  const groupWithMissingUserAgent =
    normalizedFormData.crawlerGroups.find(
      (group) =>
        group.userAgents.length === 0,
    );

  if (
    groupWithMissingUserAgent
  ) {
    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "MISSING_USER_AGENT",

          message:
            "A crawler group has no valid User-agent.",

          details:
            `Add at least one User-agent to ${groupWithMissingUserAgent.name}.`,

          field:
            "userAgent",

          crawlerGroupId:
            groupWithMissingUserAgent.id,
        }),

      validationIssues,
    };
  }

  const invalidSitemapUrl =
    normalizedFormData.globalSettings.sitemapUrls.find(
      (url) =>
        !isValidAbsoluteHttpUrl(
          url,
        ),
    );

  if (invalidSitemapUrl) {
    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "INVALID_SITEMAP_URL",

          message:
            "A Sitemap URL is invalid.",

          details:
            `Use a complete HTTP or HTTPS URL instead of “${invalidSitemapUrl}”.`,

          field:
            "sitemap",
        }),

      validationIssues,
    };
  }

  const hasBlockingValidationError =
    validationIssues.some(
      (issue) =>
        issue.severity === "error",
    );

  if (hasBlockingValidationError) {
    const firstError =
      validationIssues.find(
        (issue) =>
          issue.severity === "error",
      );

    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "GENERATION_FAILED",

          message:
            firstError?.title ??
            "robots.txt contains invalid configuration.",

          details:
            firstError?.suggestion ??
            firstError?.message ??
            "Resolve validation errors before generating the file.",

          field:
            firstError?.field ??
            "general",

          crawlerGroupId:
            firstError?.crawlerGroupId,
        }),

      validationIssues,
    };
  }

  try {
    const generatedText =
      buildGeneratedRobotsTxt(
        normalizedFormData,
      );

    const duplicateRules =
      detectDuplicateRules(
        normalizedFormData.crawlerGroups,
      );

    const conflictingRules =
      detectRuleConflicts(
        normalizedFormData.crawlerGroups,
      );

    const duplicateCrawlerGroups =
      detectDuplicateCrawlerGroups(
        normalizedFormData.crawlerGroups,
      );

    const statistics =
      createStatistics({
        normalizedFormData,

        generatedText,

        validationIssues,
      });

    const result:
      RobotsTxtGenerationResult = {
        normalizedFormData,

        generatedText,

        validationIssues,

        duplicateRules,

        conflictingRules,

        duplicateCrawlerGroups,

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
    return {
      success:
        false,

      error:
        createGenerationError({
          code:
            "GENERATION_FAILED",

          message:
            "robots.txt could not be generated.",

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

export function createRobotsTxtPreview(
  formData: RobotsTxtFormData,
): string {
  const normalizedFormData =
    normalizeRobotsTxtFormData(
      formData,
    );

  return buildGeneratedRobotsTxt(
    normalizedFormData,
  );
}

export function getRobotsTxtGenerationError(
  error: unknown,
): RobotsTxtGenerationError {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error
  ) {
    const possibleError =
      error as Partial<RobotsTxtGenerationError>;

    return {
      code:
        possibleError.code ??
        "UNKNOWN_ERROR",

      message:
        possibleError.message ??
        "An unexpected robots.txt error occurred.",

      details:
        possibleError.details,

      field:
        possibleError.field,

      crawlerGroupId:
        possibleError.crawlerGroupId,
    };
  }

  if (error instanceof Error) {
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
      "An unexpected robots.txt error occurred.",

    details:
      "The error did not contain additional diagnostic information.",

    field:
      "general",
  };
}