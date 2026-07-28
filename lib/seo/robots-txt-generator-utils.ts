import {
  ROBOTS_TXT_MAX_CRAWL_DELAY,
  ROBOTS_TXT_MAX_RULE_PATH_LENGTH,
  ROBOTS_TXT_MAX_SITEMAP_URLS,
  ROBOTS_TXT_MAX_USER_AGENT_LENGTH,
} from "@/lib/seo/robots-txt-generator-constants";

import type {
  RobotsTxtConfigurationGrade,
  RobotsTxtCrawlerGroup,
  RobotsTxtDuplicateCrawlerGroup,
  RobotsTxtDuplicateRule,
  RobotsTxtFormData,
  RobotsTxtGlobalSettings,
  RobotsTxtIndexingRisk,
  RobotsTxtRule,
  RobotsTxtRuleConflict,
  RobotsTxtValidationIssue,
} from "@/lib/seo/robots-txt-generator-types";

export function createRobotsTxtUniqueId(
  prefix = "robots",
): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

export function normalizeWhitespace(
  value: string,
): string {
  return value.replace(/\s+/gu, " ").trim();
}

export function normalizeMultilineComment(
  value: string,
): string {
  return value
    .replace(/\r\n?/gu, "\n")
    .split("\n")
    .map((line) =>
      line
        .replace(/^[\s#]+/u, "")
        .trim(),
    )
    .filter((line) => line.length > 0)
    .join("\n");
}

export function normalizeUserAgent(
  value: string,
): string {
  return normalizeWhitespace(value)
    .replace(/:/gu, "")
    .slice(
      0,
      ROBOTS_TXT_MAX_USER_AGENT_LENGTH,
    );
}

export function normalizeRulePath(
  value: string,
): string {
  const normalizedValue =
    value.trim();

  if (normalizedValue.length === 0) {
    return "";
  }

  if (normalizedValue === "*") {
    return "*";
  }

  const withLeadingSlash =
    normalizedValue.startsWith("/")
      ? normalizedValue
      : `/${normalizedValue}`;

  return withLeadingSlash
    .replace(/\s+/gu, "%20")
    .slice(
      0,
      ROBOTS_TXT_MAX_RULE_PATH_LENGTH,
    );
}

export function normalizeHost(
  value: string,
): string {
  const normalizedValue =
    value.trim();

  if (normalizedValue.length === 0) {
    return "";
  }

  try {
    const candidateUrl =
      normalizedValue.includes("://")
        ? normalizedValue
        : `https://${normalizedValue}`;

    const parsedUrl =
      new URL(candidateUrl);

    return parsedUrl.hostname
      .toLocaleLowerCase()
      .replace(/\.$/u, "");
  } catch {
    return normalizedValue
      .toLocaleLowerCase()
      .replace(/^https?:\/\//u, "")
      .replace(/\/.*$/u, "")
      .replace(/\.$/u, "");
  }
}

export function isValidHost(
  value: string,
): boolean {
  const normalizedHost =
    normalizeHost(value);

  if (normalizedHost.length === 0) {
    return true;
  }

  if (
    normalizedHost === "localhost" ||
    normalizedHost.includes(":")
  ) {
    return false;
  }

  return /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/iu.test(
    normalizedHost,
  );
}

export function isValidAbsoluteHttpUrl(
  value: string,
): boolean {
  const normalizedValue =
    value.trim();

  if (normalizedValue.length === 0) {
    return false;
  }

  try {
    const parsedUrl =
      new URL(normalizedValue);

    return (
      parsedUrl.protocol === "http:" ||
      parsedUrl.protocol === "https:"
    );
  } catch {
    return false;
  }
}

export function normalizeSitemapUrl(
  value: string,
): string {
  const normalizedValue =
    value.trim();

  if (normalizedValue.length === 0) {
    return "";
  }

  try {
    const parsedUrl =
      new URL(normalizedValue);

    parsedUrl.hash = "";

    return parsedUrl.toString();
  } catch {
    return normalizedValue;
  }
}

export function normalizeSitemapUrls(
  values: string[],
): string[] {
  const uniqueUrls =
    new Map<string, string>();

  values
    .slice(
      0,
      ROBOTS_TXT_MAX_SITEMAP_URLS,
    )
    .map(normalizeSitemapUrl)
    .filter((url) => url.length > 0)
    .forEach((url) => {
      const key =
        url.toLocaleLowerCase();

      if (!uniqueUrls.has(key)) {
        uniqueUrls.set(key, url);
      }
    });

  return Array.from(
    uniqueUrls.values(),
  );
}

export function normalizeCrawlDelay(
  value: string,
): string {
  const normalizedValue =
    value.trim();

  if (normalizedValue.length === 0) {
    return "";
  }

  const numericValue =
    Number(normalizedValue);

  if (
    !Number.isFinite(numericValue) ||
    numericValue < 0
  ) {
    return normalizedValue;
  }

  return String(
    Math.min(
      numericValue,
      ROBOTS_TXT_MAX_CRAWL_DELAY,
    ),
  );
}

export function isValidCrawlDelay(
  value: string,
): boolean {
  if (value.trim().length === 0) {
    return true;
  }

  const numericValue =
    Number(value);

  return (
    Number.isFinite(numericValue) &&
    numericValue >= 0 &&
    numericValue <=
      ROBOTS_TXT_MAX_CRAWL_DELAY
  );
}

export function normalizeRobotsTxtRule(
  rule: RobotsTxtRule,
): RobotsTxtRule {
  return {
    ...rule,

    type:
      rule.type,

    path:
      normalizeRulePath(
        rule.path,
      ),

    comment:
      normalizeMultilineComment(
        rule.comment,
      ),
  };
}

export function normalizeCrawlerGroup(
  group: RobotsTxtCrawlerGroup,
): RobotsTxtCrawlerGroup {
  const uniqueUserAgents =
    new Map<string, string>();

  group.userAgents
    .map(normalizeUserAgent)
    .filter(
      (userAgent) =>
        userAgent.length > 0,
    )
    .forEach((userAgent) => {
      const key =
        userAgent.toLocaleLowerCase();

      if (
        !uniqueUserAgents.has(key)
      ) {
        uniqueUserAgents.set(
          key,
          userAgent,
        );
      }
    });

  return {
    ...group,

    name:
      normalizeWhitespace(
        group.name,
      ) ||
      "Crawler group",

    userAgents:
      Array.from(
        uniqueUserAgents.values(),
      ),

    rules:
      group.rules.map(
        normalizeRobotsTxtRule,
      ),

    crawlDelay:
      normalizeCrawlDelay(
        group.crawlDelay,
      ),
  };
}

export function normalizeGlobalSettings(
  settings: RobotsTxtGlobalSettings,
): RobotsTxtGlobalSettings {
  return {
    sitemapUrls:
      normalizeSitemapUrls(
        settings.sitemapUrls,
      ),

    host:
      normalizeHost(
        settings.host,
      ),

    headerComment:
      normalizeMultilineComment(
        settings.headerComment,
      ),

    footerComment:
      normalizeMultilineComment(
        settings.footerComment,
      ),
  };
}

export function normalizeRobotsTxtFormData(
  formData: RobotsTxtFormData,
): RobotsTxtFormData {
  return {
    crawlerGroups:
      formData.crawlerGroups.map(
        normalizeCrawlerGroup,
      ),

    globalSettings:
      normalizeGlobalSettings(
        formData.globalSettings,
      ),
  };
}

export function countLines(
  value: string,
): number {
  if (value.length === 0) {
    return 0;
  }

  return value.split(
    /\r\n?|\n/u,
  ).length;
}

export function formatRobotsTxtCommentLines(
  value: string,
): string[] {
  return normalizeMultilineComment(
    value,
  )
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => `# ${line}`);
}

export function detectDuplicateRules(
  crawlerGroups: RobotsTxtCrawlerGroup[],
): RobotsTxtDuplicateRule[] {
  const duplicateRules:
    RobotsTxtDuplicateRule[] =
    [];

  crawlerGroups.forEach(
    (group) => {
      const ruleMap =
        new Map<
          string,
          RobotsTxtRule[]
        >();

      group.rules.forEach(
        (rule) => {
          const normalizedPath =
            normalizeRulePath(
              rule.path,
            );

          if (
            normalizedPath.length === 0
          ) {
            return;
          }

          const key =
            `${rule.type}:${normalizedPath.toLocaleLowerCase()}`;

          const existingRules =
            ruleMap.get(key) ?? [];

          existingRules.push(rule);
          ruleMap.set(
            key,
            existingRules,
          );
        },
      );

      ruleMap.forEach(
        (rules) => {
          if (rules.length < 2) {
            return;
          }

          duplicateRules.push({
            id:
              createRobotsTxtUniqueId(
                "duplicate-rule",
              ),

            crawlerGroupId:
              group.id,

            ruleType:
              rules[0].type,

            path:
              normalizeRulePath(
                rules[0].path,
              ),

            ruleIds:
              rules.map(
                (rule) => rule.id,
              ),
          });
        },
      );
    },
  );

  return duplicateRules;
}

export function detectRuleConflicts(
  crawlerGroups: RobotsTxtCrawlerGroup[],
): RobotsTxtRuleConflict[] {
  const conflicts:
    RobotsTxtRuleConflict[] =
    [];

  crawlerGroups.forEach(
    (group) => {
      const allowRules =
        group.rules.filter(
          (rule) =>
            rule.type === "allow" &&
            normalizeRulePath(
              rule.path,
            ).length > 0,
        );

      const disallowRules =
        group.rules.filter(
          (rule) =>
            rule.type === "disallow" &&
            normalizeRulePath(
              rule.path,
            ).length > 0,
        );

      allowRules.forEach(
        (allowRule) => {
          const allowPath =
            normalizeRulePath(
              allowRule.path,
            );

          disallowRules.forEach(
            (disallowRule) => {
              const disallowPath =
                normalizeRulePath(
                  disallowRule.path,
                );

              if (
                allowPath !==
                disallowPath
              ) {
                return;
              }

              const userAgents =
                group.userAgents.length > 0
                  ? group.userAgents
                  : ["Unknown crawler"];

              userAgents.forEach(
                (userAgent) => {
                  conflicts.push({
                    id:
                      createRobotsTxtUniqueId(
                        "rule-conflict",
                      ),

                    crawlerGroupId:
                      group.id,

                    userAgent,

                    path:
                      allowPath,

                    allowRuleId:
                      allowRule.id,

                    disallowRuleId:
                      disallowRule.id,
                  });
                },
              );
            },
          );
        },
      );
    },
  );

  return conflicts;
}

export function detectDuplicateCrawlerGroups(
  crawlerGroups: RobotsTxtCrawlerGroup[],
): RobotsTxtDuplicateCrawlerGroup[] {
  const userAgentGroupMap =
    new Map<
      string,
      {
        displayUserAgents: string[];
        crawlerGroupIds: string[];
      }
    >();

  crawlerGroups.forEach(
    (group) => {
      const normalizedUserAgents =
        Array.from(
          new Set(
            group.userAgents
              .map(normalizeUserAgent)
              .filter(
                (userAgent) =>
                  userAgent.length > 0,
              )
              .map((userAgent) =>
                userAgent.toLocaleLowerCase(),
              ),
          ),
        ).sort();

      if (
        normalizedUserAgents.length === 0
      ) {
        return;
      }

      const key =
        normalizedUserAgents.join("|");

      const existingValue =
        userAgentGroupMap.get(key);

      if (existingValue) {
        existingValue.crawlerGroupIds.push(
          group.id,
        );

        return;
      }

      userAgentGroupMap.set(key, {
        displayUserAgents:
          group.userAgents
            .map(normalizeUserAgent)
            .filter(
              (userAgent) =>
                userAgent.length > 0,
            ),

        crawlerGroupIds: [
          group.id,
        ],
      });
    },
  );

  const duplicates:
    RobotsTxtDuplicateCrawlerGroup[] =
    [];

  userAgentGroupMap.forEach(
    (value) => {
      if (
        value.crawlerGroupIds.length <
        2
      ) {
        return;
      }

      duplicates.push({
        id:
          createRobotsTxtUniqueId(
            "duplicate-crawler-group",
          ),

        userAgents:
          value.displayUserAgents,

        crawlerGroupIds:
          value.crawlerGroupIds,
      });
    },
  );

  return duplicates;
}

export function getRobotsTxtIndexingRisk(
  crawlerGroups: RobotsTxtCrawlerGroup[],
): RobotsTxtIndexingRisk {
  let hasAllowRoot = false;
  let hasDisallowRoot = false;
  let hasOtherRestrictions = false;

  crawlerGroups.forEach(
    (group) => {
      group.rules.forEach(
        (rule) => {
          const path =
            normalizeRulePath(
              rule.path,
            );

          if (
            rule.type === "allow" &&
            path === "/"
          ) {
            hasAllowRoot = true;
          }

          if (
            rule.type === "disallow" &&
            path === "/"
          ) {
            hasDisallowRoot = true;
          }

          if (
            rule.type === "disallow" &&
            path.length > 0 &&
            path !== "/"
          ) {
            hasOtherRestrictions = true;
          }
        },
      );
    },
  );

  if (
    hasDisallowRoot &&
    !hasAllowRoot
  ) {
    return "blocked";
  }

  if (
    hasDisallowRoot &&
    hasAllowRoot
  ) {
    return "mixed";
  }

  if (hasOtherRestrictions) {
    return "restricted";
  }

  return "open";
}

export function calculateRobotsTxtConfigurationScore(
  issues: RobotsTxtValidationIssue[],
): number {
  let score = 100;

  issues.forEach((issue) => {
    if (
      issue.severity === "error"
    ) {
      score -= 20;
    }

    if (
      issue.severity === "warning"
    ) {
      score -= 8;
    }

    if (
      issue.severity === "info"
    ) {
      score -= 2;
    }
  });

  return Math.max(
    0,
    Math.min(100, score),
  );
}

export function getRobotsTxtConfigurationGrade(
  score: number,
): RobotsTxtConfigurationGrade {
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

export function createRobotsTxtValidationIssues(
  formData: RobotsTxtFormData,
): RobotsTxtValidationIssue[] {
  const issues:
    RobotsTxtValidationIssue[] =
    [];

  const normalizedFormData =
    normalizeRobotsTxtFormData(
      formData,
    );

  const duplicateRules =
    detectDuplicateRules(
      normalizedFormData.crawlerGroups,
    );

  const conflicts =
    detectRuleConflicts(
      normalizedFormData.crawlerGroups,
    );

  const duplicateCrawlerGroups =
    detectDuplicateCrawlerGroups(
      normalizedFormData.crawlerGroups,
    );

  if (
    normalizedFormData.crawlerGroups.length ===
    0
  ) {
    issues.push({
      id:
        "no-crawler-groups",

      severity:
        "error",

      field:
        "crawlerGroup",

      title:
        "No crawler groups were added",

      message:
        "At least one crawler group is required to create a useful robots.txt file.",

      suggestion:
        "Add a crawler group and specify at least one User-agent.",
    });
  }

  normalizedFormData.crawlerGroups.forEach(
    (group, groupIndex) => {
      if (
        group.userAgents.length === 0
      ) {
        issues.push({
          id:
            `missing-user-agent-${group.id}`,

          severity:
            "error",

          field:
            "userAgent",

          title:
            "Crawler group has no User-agent",

          message:
            `Crawler group ${groupIndex + 1} does not contain a valid User-agent value.`,

          suggestion:
            "Add * for all crawlers or specify a named crawler.",

          crawlerGroupId:
            group.id,
        });
      } else {
        issues.push({
          id:
            `valid-user-agent-${group.id}`,

          severity:
            "success",

          field:
            "userAgent",

          title:
            "Crawler group has valid User-agent values",

          message:
            `${group.userAgents.length} crawler identifier${group.userAgents.length === 1 ? "" : "s"} configured in ${group.name}.`,

          crawlerGroupId:
            group.id,
        });
      }

      const nonEmptyRules =
        group.rules.filter(
          (rule) =>
            normalizeRulePath(
              rule.path,
            ).length > 0,
        );

      if (
        nonEmptyRules.length === 0
      ) {
        issues.push({
          id:
            `empty-group-${group.id}`,

          severity:
            "info",

          field:
            "crawlerGroup",

          title:
            "Crawler group contains no active rules",

          message:
            `${group.name} has no non-empty Allow or Disallow paths. The group may still contain Crawl-delay.`,

          crawlerGroupId:
            group.id,
        });
      }

      group.rules.forEach(
        (rule) => {
          const originalPath =
            rule.path.trim();

          const normalizedPath =
            normalizeRulePath(
              rule.path,
            );

          if (
            originalPath.length === 0
          ) {
            return;
          }

          if (
            !originalPath.startsWith("/") &&
            originalPath !== "*"
          ) {
            issues.push({
              id:
                `normalized-rule-path-${rule.id}`,

              severity:
                "warning",

              field:
                "rulePath",

              title:
                "Rule path needs a leading slash",

              message:
                `The path “${originalPath}” will be normalized to “${normalizedPath}”.`,

              suggestion:
                "Start website paths with /.",

              crawlerGroupId:
                group.id,

              ruleId:
                rule.id,
            });
          }

          if (
            /\s/u.test(originalPath)
          ) {
            issues.push({
              id:
                `rule-path-space-${rule.id}`,

              severity:
                "warning",

              field:
                "rulePath",

              title:
                "Rule path contains whitespace",

              message:
                `Whitespace in “${originalPath}” will be encoded as %20.`,

              suggestion:
                "Use the exact URL path format served by the website.",

              crawlerGroupId:
                group.id,

              ruleId:
                rule.id,
            });
          }
        },
      );

      if (
        !isValidCrawlDelay(
          group.crawlDelay,
        )
      ) {
        issues.push({
          id:
            `invalid-crawl-delay-${group.id}`,

          severity:
            "error",

          field:
            "crawlDelay",

          title:
            "Crawl-delay value is invalid",

          message:
            `The Crawl-delay in ${group.name} must be a non-negative number no greater than ${ROBOTS_TXT_MAX_CRAWL_DELAY}.`,

          crawlerGroupId:
            group.id,
        });
      } else if (
        group.crawlDelay.trim()
          .length > 0
      ) {
        issues.push({
          id:
            `crawl-delay-notice-${group.id}`,

          severity:
            Number(group.crawlDelay) >= 30
              ? "warning"
              : "info",

          field:
            "crawlDelay",

          title:
            "Crawl-delay support varies",

          message:
            `A Crawl-delay of ${group.crawlDelay} second${Number(group.crawlDelay) === 1 ? "" : "s"} is configured for ${group.name}.`,

          suggestion:
            "Confirm whether the intended crawler supports this directive.",

          crawlerGroupId:
            group.id,
        });
      }
    },
  );

  formData.globalSettings.sitemapUrls.forEach(
    (sitemapUrl, sitemapIndex) => {
      const normalizedValue =
        sitemapUrl.trim();

      if (
        normalizedValue.length === 0
      ) {
        return;
      }

      if (
        !isValidAbsoluteHttpUrl(
          normalizedValue,
        )
      ) {
        issues.push({
          id:
            `invalid-sitemap-${sitemapIndex}`,

          severity:
            "error",

          field:
            "sitemap",

          title:
            "Sitemap URL is invalid",

          message:
            `Sitemap entry ${sitemapIndex + 1} must be a complete HTTP or HTTPS URL.`,

          suggestion:
            "Use a URL such as https://example.com/sitemap.xml.",

          sitemapIndex,
        });
      }
    },
  );

  const nonEmptySitemaps =
    formData.globalSettings.sitemapUrls.filter(
      (url) =>
        url.trim().length > 0,
    );

  if (
    nonEmptySitemaps.length === 0
  ) {
    issues.push({
      id:
        "missing-sitemap",

      severity:
        "info",

      field:
        "sitemap",

      title:
        "No Sitemap directive is configured",

      message:
        "A Sitemap directive is optional, but it can help crawlers discover sitemap files.",
    });
  } else if (
    !issues.some(
      (issue) =>
        issue.field === "sitemap" &&
        issue.severity === "error",
    )
  ) {
    issues.push({
      id:
        "valid-sitemaps",

      severity:
        "success",

      field:
        "sitemap",

      title:
        "Sitemap URLs are valid",

      message:
        `${nonEmptySitemaps.length} Sitemap directive${nonEmptySitemaps.length === 1 ? "" : "s"} will be generated.`,
    });
  }

  if (
    formData.globalSettings.host.trim()
      .length > 0
  ) {
    if (
      !isValidHost(
        formData.globalSettings.host,
      )
    ) {
      issues.push({
        id:
          "invalid-host",

        severity:
          "error",

        field:
          "host",

        title:
          "Host directive is invalid",

        message:
          "The Host value must contain a valid hostname without a path.",

        suggestion:
          "Use a value such as example.com.",
      });
    } else {
      issues.push({
        id:
          "valid-host",

        severity:
          "info",

        field:
          "host",

        title:
          "Host directive is configured",

        message:
          "Host is not supported consistently by all crawlers. Confirm that it is needed.",
      });
    }
  }

  duplicateRules.forEach(
    (duplicate) => {
      issues.push({
        id:
          duplicate.id,

        severity:
          "warning",

        field:
          "rule",

        title:
          "Duplicate crawler rules detected",

        message:
          `${duplicate.ruleIds.length} identical ${duplicate.ruleType} rules use the path “${duplicate.path}”.`,

        suggestion:
          "Keep one copy of the rule unless duplication is intentional.",

        crawlerGroupId:
          duplicate.crawlerGroupId,

        ruleId:
          duplicate.ruleIds[0],
      });
    },
  );

  conflicts.forEach(
    (conflict) => {
      issues.push({
        id:
          conflict.id,

        severity:
          "warning",

        field:
          "rule",

        title:
          "Allow and Disallow use the same path",

        message:
          `${conflict.userAgent} has both Allow and Disallow directives for “${conflict.path}”.`,

        suggestion:
          "Review crawler-specific precedence and keep only the intended rule.",

        crawlerGroupId:
          conflict.crawlerGroupId,

        ruleId:
          conflict.allowRuleId,
      });
    },
  );

  duplicateCrawlerGroups.forEach(
    (duplicate) => {
      issues.push({
        id:
          duplicate.id,

        severity:
          "warning",

        field:
          "crawlerGroup",

        title:
          "Duplicate crawler groups detected",

        message:
          `${duplicate.crawlerGroupIds.length} groups use the same User-agent set: ${duplicate.userAgents.join(", ")}.`,

        suggestion:
          "Merge rules into one group when appropriate.",

        crawlerGroupId:
          duplicate.crawlerGroupIds[0],
      });
    },
  );

  const indexingRisk =
    getRobotsTxtIndexingRisk(
      normalizedFormData.crawlerGroups,
    );

  if (
    indexingRisk === "blocked"
  ) {
    issues.push({
      id:
        "site-wide-block",

      severity:
        "warning",

      field:
        "general",

      title:
        "The configuration may block the entire website",

      message:
        "A Disallow: / directive is present without a matching root Allow rule.",

      suggestion:
        "Publish this configuration only when full crawling restrictions are intentional.",
    });
  } else if (
    indexingRisk === "open"
  ) {
    issues.push({
      id:
        "open-crawling",

      severity:
        "success",

      field:
        "general",

      title:
        "No site-wide crawling block detected",

      message:
        "The current rules do not appear to block the entire website.",
    });
  }

  return issues;
}