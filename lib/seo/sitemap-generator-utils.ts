import {
  SITEMAP_MAX_BULK_IMPORT_ENTRIES,
  SITEMAP_MAX_NOTE_LENGTH,
  SITEMAP_MAX_PRIORITY,
  SITEMAP_MAX_URL_ENTRIES,
  SITEMAP_MAX_URL_LENGTH,
  SITEMAP_MIN_PRIORITY,
  createDefaultSitemapUrlEntry,
} from "./sitemap-generator-constants";

import type {
  SitemapBulkImportResult,
  SitemapChangeFrequency,
  SitemapConfigurationGrade,
  SitemapDuplicateUrl,
  SitemapFormData,
  SitemapGlobalSettings,
  SitemapHostSummary,
  SitemapUrlEntry,
  SitemapValidationIssue,
} from "./sitemap-generator-types";

const SITEMAP_DATE_PATTERN =
  /^\d{4}-\d{2}-\d{2}$/u;

const VALID_CHANGE_FREQUENCIES =
  new Set<SitemapChangeFrequency>([
    "",
    "always",
    "hourly",
    "daily",
    "weekly",
    "monthly",
    "yearly",
    "never",
  ]);

function createFallbackUniqueId(): string {
  return Math.random()
    .toString(36)
    .slice(2, 10);
}

export function createSitemapUniqueId(
  prefix = "sitemap",
): string {
  const cryptoApi =
    typeof globalThis.crypto !== "undefined"
      ? globalThis.crypto
      : null;

  const uniquePart =
    cryptoApi &&
    "randomUUID" in cryptoApi
      ? cryptoApi.randomUUID()
      : `${Date.now()}-${createFallbackUniqueId()}`;

  return `${prefix}-${uniquePart}`;
}

export function trimSitemapValue(
  value: string,
): string {
  return value.trim();
}

export function removeSitemapUrlFragment(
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

    parsedUrl.hash =
      "";

    return parsedUrl.toString();
  } catch {
    const hashIndex =
      trimmedValue.indexOf("#");

    return hashIndex >= 0
      ? trimmedValue.slice(
          0,
          hashIndex,
        )
      : trimmedValue;
  }
}

export function removeSitemapTrailingSlash(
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

    const isRootPath =
      parsedUrl.pathname === "/";

    if (
      !isRootPath &&
      parsedUrl.pathname.endsWith("/")
    ) {
      parsedUrl.pathname =
        parsedUrl.pathname.replace(
          /\/+$/u,
          "",
        );
    }

    return parsedUrl.toString();
  } catch {
    return trimmedValue.replace(
      /\/+$/u,
      "",
    );
  }
}

export function normalizeSitemapUrl(
  value: string,
  settings: SitemapGlobalSettings,
): string {
  let normalizedValue =
    value.trim();

  if (!normalizedValue) {
    return "";
  }

  if (
    settings.removeHashFragments
  ) {
    normalizedValue =
      removeSitemapUrlFragment(
        normalizedValue,
      );
  }

  if (
    settings.removeTrailingSlash
  ) {
    normalizedValue =
      removeSitemapTrailingSlash(
        normalizedValue,
      );
  }

  if (
    !settings.normalizeUrls
  ) {
    return normalizedValue;
  }

  try {
    const parsedUrl =
      new URL(normalizedValue);

    parsedUrl.protocol =
      parsedUrl.protocol.toLowerCase();

    parsedUrl.hostname =
      parsedUrl.hostname.toLowerCase();

    if (
      parsedUrl.protocol === "http:" &&
      parsedUrl.port === "80"
    ) {
      parsedUrl.port =
        "";
    }

    if (
      parsedUrl.protocol === "https:" &&
      parsedUrl.port === "443"
    ) {
      parsedUrl.port =
        "";
    }

    return parsedUrl.toString();
  } catch {
    return normalizedValue;
  }
}

export function isAbsoluteHttpUrl(
  value: string,
): boolean {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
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

export function getSitemapUrlHost(
  value: string,
): string {
  if (
    !isAbsoluteHttpUrl(value)
  ) {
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

export function isValidSitemapDate(
  value: string,
): boolean {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return true;
  }

  if (
    !SITEMAP_DATE_PATTERN.test(
      trimmedValue,
    )
  ) {
    return false;
  }

  const [
    yearValue,
    monthValue,
    dayValue,
  ] = trimmedValue
    .split("-")
    .map(Number);

  const createdDate =
    new Date(
      Date.UTC(
        yearValue,
        monthValue - 1,
        dayValue,
      ),
    );

  return (
    createdDate.getUTCFullYear() ===
      yearValue &&
    createdDate.getUTCMonth() ===
      monthValue - 1 &&
    createdDate.getUTCDate() ===
      dayValue
  );
}

export function normalizeSitemapPriority(
  value: string,
): string {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return "";
  }

  const numericValue =
    Number(trimmedValue);

  if (
    !Number.isFinite(
      numericValue,
    )
  ) {
    return trimmedValue;
  }

  return numericValue.toFixed(
    1,
  );
}

export function isValidSitemapPriority(
  value: string,
): boolean {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return true;
  }

  const numericValue =
    Number(trimmedValue);

  return (
    Number.isFinite(
      numericValue,
    ) &&
    numericValue >=
      SITEMAP_MIN_PRIORITY &&
    numericValue <=
      SITEMAP_MAX_PRIORITY
  );
}

export function isValidSitemapChangeFrequency(
  value: SitemapChangeFrequency,
): boolean {
  return VALID_CHANGE_FREQUENCIES.has(
    value,
  );
}

export function escapeSitemapXml(
  value: string,
): string {
  return value
    .replace(
      /&/gu,
      "&amp;",
    )
    .replace(
      /</gu,
      "&lt;",
    )
    .replace(
      />/gu,
      "&gt;",
    )
    .replace(
      /"/gu,
      "&quot;",
    )
    .replace(
      /'/gu,
      "&apos;",
    );
}

export function countSitemapLines(
  value: string,
): number {
  if (!value) {
    return 0;
  }

  return value.split(
    /\r?\n/u,
  ).length;
}

export function parseSitemapBulkInput(
  value: string,
): string[] {
  return value
    .split(
      /[\r\n,;]+/u,
    )
    .map(
      (item) =>
        item.trim(),
    )
    .filter(Boolean);
}

export function getEffectiveSitemapLastModified(
  entry: SitemapUrlEntry,
  settings: SitemapGlobalSettings,
): string {
  if (
    !settings.includeLastModified
  ) {
    return "";
  }

  return (
    entry.lastModified.trim() ||
    settings.defaultLastModified.trim()
  );
}

export function getEffectiveSitemapChangeFrequency(
  entry: SitemapUrlEntry,
  settings: SitemapGlobalSettings,
): SitemapChangeFrequency {
  if (
    !settings.includeChangeFrequency
  ) {
    return "";
  }

  return (
    entry.changeFrequency ||
    settings.defaultChangeFrequency
  );
}

export function getEffectiveSitemapPriority(
  entry: SitemapUrlEntry,
  settings: SitemapGlobalSettings,
): string {
  if (
    !settings.includePriority
  ) {
    return "";
  }

  return normalizeSitemapPriority(
    entry.priority.trim() ||
      settings.defaultPriority.trim(),
  );
}

export function cloneSitemapFormData(
  formData: SitemapFormData,
): SitemapFormData {
  return {
    urlEntries:
      formData.urlEntries.map(
        (entry) => ({
          ...entry,
        }),
      ),

    globalSettings: {
      ...formData.globalSettings,
    },

    bulkInput:
      formData.bulkInput,
  };
}

export function normalizeSitemapUrlEntry(
  entry: SitemapUrlEntry,
  settings: SitemapGlobalSettings,
): SitemapUrlEntry {
  return {
    ...entry,

    url:
      normalizeSitemapUrl(
        entry.url,
        settings,
      ),

    lastModified:
      entry.lastModified.trim(),

    changeFrequency:
      entry.changeFrequency,

    priority:
      normalizeSitemapPriority(
        entry.priority,
      ),

    note:
      entry.note
        .trim()
        .slice(
          0,
          SITEMAP_MAX_NOTE_LENGTH,
        ),
  };
}

function sortSitemapUrlEntries(
  entries: SitemapUrlEntry[],
  settings: SitemapGlobalSettings,
): SitemapUrlEntry[] {
  const sortedEntries = [
    ...entries,
  ];

  if (
    settings.sortMode ===
    "alphabetical"
  ) {
    return sortedEntries.sort(
      (firstEntry, secondEntry) =>
        firstEntry.url.localeCompare(
          secondEntry.url,
        ),
    );
  }

  if (
    settings.sortMode ===
    "host"
  ) {
    return sortedEntries.sort(
      (firstEntry, secondEntry) => {
        const firstHost =
          getSitemapUrlHost(
            firstEntry.url,
          );

        const secondHost =
          getSitemapUrlHost(
            secondEntry.url,
          );

        const hostComparison =
          firstHost.localeCompare(
            secondHost,
          );

        if (
          hostComparison !== 0
        ) {
          return hostComparison;
        }

        return firstEntry.url.localeCompare(
          secondEntry.url,
        );
      },
    );
  }

  if (
    settings.sortMode ===
    "priority"
  ) {
    return sortedEntries.sort(
      (firstEntry, secondEntry) => {
        const firstPriority =
          Number(
            getEffectiveSitemapPriority(
              firstEntry,
              settings,
            ) || 0,
          );

        const secondPriority =
          Number(
            getEffectiveSitemapPriority(
              secondEntry,
              settings,
            ) || 0,
          );

        if (
          firstPriority !==
          secondPriority
        ) {
          return (
            secondPriority -
            firstPriority
          );
        }

        return firstEntry.url.localeCompare(
          secondEntry.url,
        );
      },
    );
  }

  return sortedEntries;
}

export function normalizeSitemapFormData(
  formData: SitemapFormData,
): SitemapFormData {
  const normalizedSettings: SitemapGlobalSettings =
    {
      ...formData.globalSettings,

      defaultLastModified:
        formData.globalSettings
          .defaultLastModified
          .trim(),

      defaultPriority:
        normalizeSitemapPriority(
          formData.globalSettings
            .defaultPriority,
        ),
    };

  const normalizedEntries =
    formData.urlEntries.map(
      (entry) =>
        normalizeSitemapUrlEntry(
          entry,
          normalizedSettings,
        ),
    );

  return {
    urlEntries:
      sortSitemapUrlEntries(
        normalizedEntries,
        normalizedSettings,
      ),

    globalSettings:
      normalizedSettings,

    bulkInput:
      formData.bulkInput.trim(),
  };
}

export function findDuplicateSitemapUrls(
  formData: SitemapFormData,
): SitemapDuplicateUrl[] {
  const normalizedFormData =
    normalizeSitemapFormData(
      formData,
    );

  const duplicateMap =
    new Map<
      string,
      {
        ids: string[];
        indexes: number[];
      }
    >();

  normalizedFormData.urlEntries.forEach(
    (entry, index) => {
      if (!entry.url) {
        return;
      }

      const existingValue =
        duplicateMap.get(
          entry.url,
        );

      if (existingValue) {
        existingValue.ids.push(
          entry.id,
        );

        existingValue.indexes.push(
          index,
        );

        return;
      }

      duplicateMap.set(
        entry.url,
        {
          ids: [
            entry.id,
          ],
          indexes: [
            index,
          ],
        },
      );
    },
  );

  return Array.from(
    duplicateMap.entries(),
  )
    .filter(
      (
        [
          ,
          duplicateData,
        ],
      ) =>
        duplicateData.ids.length >
        1,
    )
    .map(
      (
        [
          normalizedUrl,
          duplicateData,
        ],
        duplicateIndex,
      ) => ({
        id:
          `duplicate-url-${duplicateIndex + 1}`,

        normalizedUrl,

        urlEntryIds:
          duplicateData.ids,

        urlEntryIndexes:
          duplicateData.indexes,
      }),
    );
}

export function removeDuplicateSitemapEntries(
  entries: SitemapUrlEntry[],
): SitemapUrlEntry[] {
  const seenUrls =
    new Set<string>();

  return entries.filter(
    (entry) => {
      if (!entry.url) {
        return true;
      }

      if (
        seenUrls.has(
          entry.url,
        )
      ) {
        return false;
      }

      seenUrls.add(
        entry.url,
      );

      return true;
    },
  );
}

export function createSitemapHostSummaries(
  entries: SitemapUrlEntry[],
): SitemapHostSummary[] {
  const hostMap =
    new Map<string, number>();

  entries.forEach(
    (entry) => {
      const host =
        getSitemapUrlHost(
          entry.url,
        );

      if (!host) {
        return;
      }

      hostMap.set(
        host,
        (hostMap.get(host) ?? 0) +
          1,
      );
    },
  );

  return Array.from(
    hostMap.entries(),
  )
    .map(
      (
        [
          host,
          urlCount,
        ],
      ) => ({
        host,
        urlCount,
      }),
    )
    .sort(
      (firstHost, secondHost) =>
        secondHost.urlCount -
          firstHost.urlCount ||
        firstHost.host.localeCompare(
          secondHost.host,
        ),
    );
}

export function createSitemapValidationIssues(
  formData: SitemapFormData,
): SitemapValidationIssue[] {
  const normalizedFormData =
    normalizeSitemapFormData(
      formData,
    );

  const issues: SitemapValidationIssue[] =
    [];

  if (
    normalizedFormData.urlEntries.length ===
    0
  ) {
    issues.push({
      id:
        "empty-sitemap",

      severity:
        "error",

      field:
        "general",

      title:
        "The Sitemap is empty",

      message:
        "Add at least one valid HTTP or HTTPS page URL before generating the Sitemap.",

      suggestion:
        "Add a URL manually, select a preset or import URLs in bulk.",
    });

    return issues;
  }

  if (
    normalizedFormData.urlEntries.length >
    SITEMAP_MAX_URL_ENTRIES
  ) {
    issues.push({
      id:
        "url-limit-exceeded",

      severity:
        "error",

      field:
        "general",

      title:
        "URL entry limit exceeded",

      message:
        `This tool supports up to ${SITEMAP_MAX_URL_ENTRIES.toLocaleString()} URL entries per Sitemap.`,

      suggestion:
        "Remove some URLs or divide the website into multiple Sitemap files.",
    });
  }

  normalizedFormData.urlEntries.forEach(
    (entry, index) => {
      const displayNumber =
        index + 1;

      if (!entry.url) {
        issues.push({
          id:
            `missing-url-${entry.id}`,

          severity:
            "error",

          field:
            "url",

          title:
            `URL ${displayNumber} is empty`,

          message:
            "Every Sitemap entry must contain a page URL.",

          suggestion:
            "Enter an absolute HTTP or HTTPS URL or remove the empty entry.",

          urlEntryId:
            entry.id,

          urlEntryIndex:
            index,
        });

        return;
      }

      if (
        entry.url.length >
        SITEMAP_MAX_URL_LENGTH
      ) {
        issues.push({
          id:
            `url-too-long-${entry.id}`,

          severity:
            "error",

          field:
            "url",

          title:
            `URL ${displayNumber} is too long`,

          message:
            `The URL exceeds the ${SITEMAP_MAX_URL_LENGTH.toLocaleString()} character limit.`,

          suggestion:
            "Use a shorter canonical URL.",

          urlEntryId:
            entry.id,

          urlEntryIndex:
            index,
        });
      }

      if (
        !isAbsoluteHttpUrl(
          entry.url,
        )
      ) {
        issues.push({
          id:
            `invalid-url-${entry.id}`,

          severity:
            "error",

          field:
            "url",

          title:
            `URL ${displayNumber} is invalid`,

          message:
            "Sitemap URLs must be absolute and use the HTTP or HTTPS protocol.",

          suggestion:
            "Use a complete URL such as https://example.com/page.",

          urlEntryId:
            entry.id,

          urlEntryIndex:
            index,
        });
      }

      if (
        !isValidSitemapDate(
          entry.lastModified,
        )
      ) {
        issues.push({
          id:
            `invalid-lastmod-${entry.id}`,

          severity:
            "error",

          field:
            "lastModified",

          title:
            `URL ${displayNumber} has an invalid last-modified date`,

          message:
            "The date must use the YYYY-MM-DD format and represent a valid calendar date.",

          suggestion:
            "Choose a valid date or leave the field empty to use the global default.",

          urlEntryId:
            entry.id,

          urlEntryIndex:
            index,
        });
      }

      if (
        !isValidSitemapChangeFrequency(
          entry.changeFrequency,
        )
      ) {
        issues.push({
          id:
            `invalid-changefreq-${entry.id}`,

          severity:
            "error",

          field:
            "changeFrequency",

          title:
            `URL ${displayNumber} has an invalid change frequency`,

          message:
            "The selected change frequency is not supported by the Sitemap protocol.",

          urlEntryId:
            entry.id,

          urlEntryIndex:
            index,
        });
      }

      if (
        !isValidSitemapPriority(
          entry.priority,
        )
      ) {
        issues.push({
          id:
            `invalid-priority-${entry.id}`,

          severity:
            "error",

          field:
            "priority",

          title:
            `URL ${displayNumber} has an invalid priority`,

          message:
            "Priority must be a number from 0.0 to 1.0.",

          suggestion:
            "Choose a supported priority value or leave the field empty.",

          urlEntryId:
            entry.id,

          urlEntryIndex:
            index,
        });
      }

      if (
        entry.note.length >
        SITEMAP_MAX_NOTE_LENGTH
      ) {
        issues.push({
          id:
            `note-too-long-${entry.id}`,

          severity:
            "warning",

          field:
            "note",

          title:
            `URL ${displayNumber} note is too long`,

          message:
            `Notes are limited to ${SITEMAP_MAX_NOTE_LENGTH.toLocaleString()} characters.`,

          suggestion:
            "Shorten the note. Notes are not included in the generated XML.",

          urlEntryId:
            entry.id,

          urlEntryIndex:
            index,
        });
      }

      if (
        entry.url.includes("#")
      ) {
        issues.push({
          id:
            `url-fragment-${entry.id}`,

          severity:
            normalizedFormData
              .globalSettings
              .removeHashFragments
              ? "info"
              : "warning",

          field:
            "url",

          title:
            `URL ${displayNumber} contains a fragment`,

          message:
            normalizedFormData
              .globalSettings
              .removeHashFragments
              ? "The fragment will be removed during URL normalization."
              : "Fragment identifiers normally should not be included in Sitemap URLs.",

          suggestion:
            "Use the canonical page URL without the # fragment.",

          urlEntryId:
            entry.id,

          urlEntryIndex:
            index,
        });
      }
    },
  );

  const duplicateUrls =
    findDuplicateSitemapUrls(
      normalizedFormData,
    );

  duplicateUrls.forEach(
    (
      duplicateUrl,
      duplicateIndex,
    ) => {
      issues.push({
        id:
          `duplicate-url-issue-${duplicateIndex + 1}`,

        severity:
          "warning",

        field:
          "url",

        title:
          "Duplicate Sitemap URL detected",

        message:
          `${duplicateUrl.normalizedUrl} appears ${duplicateUrl.urlEntryIds.length.toLocaleString()} times after normalization.`,

        suggestion:
          "Duplicate URLs will be included only once in the generated Sitemap.",
      });
    },
  );

  const hostSummaries =
    createSitemapHostSummaries(
      normalizedFormData.urlEntries,
    );

  if (
    hostSummaries.length > 1
  ) {
    issues.push({
      id:
        "mixed-hosts",

      severity:
        "warning",

      field:
        "general",

      title:
        "Multiple hostnames detected",

      message:
        `The Sitemap contains URLs from ${hostSummaries.length.toLocaleString()} different hostnames.`,

      suggestion:
        "A Sitemap should normally contain URLs from a single hostname. Create separate Sitemap files for different hosts.",
    });
  } else if (
    hostSummaries.length === 1
  ) {
    issues.push({
      id:
        "single-host-valid",

      severity:
        "success",

      field:
        "general",

      title:
        "All valid URLs use one hostname",

      message:
        `The Sitemap URLs belong to ${hostSummaries[0].host}.`,
    });
  }

  const invalidUrlIssueCount =
    issues.filter(
      (issue) =>
        issue.severity ===
          "error" &&
        issue.field ===
          "url",
    ).length;

  if (
    invalidUrlIssueCount === 0 &&
    normalizedFormData.urlEntries.length >
      0
  ) {
    issues.push({
      id:
        "url-validation-success",

      severity:
        "success",

      field:
        "general",

      title:
        "URL validation passed",

      message:
        "All entered URLs use a supported absolute HTTP or HTTPS format.",
    });
  }

  if (
    !normalizedFormData
      .globalSettings
      .includeLastModified &&
    !normalizedFormData
      .globalSettings
      .includeChangeFrequency &&
    !normalizedFormData
      .globalSettings
      .includePriority
  ) {
    issues.push({
      id:
        "loc-only-sitemap",

      severity:
        "info",

      field:
        "settings",

      title:
        "Only location elements will be generated",

      message:
        "Optional lastmod, changefreq and priority elements are currently disabled.",
    });
  }

  return issues;
}

export function createSitemapBulkImportResult(
  bulkInput: string,
  existingEntries: SitemapUrlEntry[],
  settings: SitemapGlobalSettings,
): SitemapBulkImportResult {
  const parsedValues =
    parseSitemapBulkInput(
      bulkInput,
    );

  const limitedValues =
    parsedValues.slice(
      0,
      SITEMAP_MAX_BULK_IMPORT_ENTRIES,
    );

  const existingUrls =
    new Set(
      existingEntries
        .map(
          (entry) =>
            normalizeSitemapUrl(
              entry.url,
              settings,
            ),
        )
        .filter(Boolean),
    );

  const acceptedUrls =
    new Set<string>();

  const importedEntries: SitemapUrlEntry[] =
    [];

  const rejectedValues: string[] =
    [];

  let duplicateUrlCount =
    0;

  limitedValues.forEach(
    (rawValue) => {
      const normalizedUrl =
        normalizeSitemapUrl(
          rawValue,
          settings,
        );

      if (
        !normalizedUrl ||
        !isAbsoluteHttpUrl(
          normalizedUrl,
        ) ||
        normalizedUrl.length >
          SITEMAP_MAX_URL_LENGTH
      ) {
        rejectedValues.push(
          rawValue,
        );

        return;
      }

      if (
        existingUrls.has(
          normalizedUrl,
        ) ||
        acceptedUrls.has(
          normalizedUrl,
        )
      ) {
        duplicateUrlCount +=
          1;

        return;
      }

      acceptedUrls.add(
        normalizedUrl,
      );

      importedEntries.push({
        ...createDefaultSitemapUrlEntry(
          createSitemapUniqueId(
            "sitemap-url",
          ),
        ),

        url:
          normalizedUrl,
      });
    },
  );

  const valuesBeyondLimit =
    parsedValues.slice(
      SITEMAP_MAX_BULK_IMPORT_ENTRIES,
    );

  rejectedValues.push(
    ...valuesBeyondLimit,
  );

  return {
    rawValueCount:
      parsedValues.length,

    acceptedUrlCount:
      importedEntries.length,

    rejectedUrlCount:
      rejectedValues.length,

    duplicateUrlCount,

    importedEntries,

    rejectedValues,
  };
}

export function calculateSitemapConfigurationScore(
  formData: SitemapFormData,
  issues: SitemapValidationIssue[],
): number {
  const normalizedFormData =
    normalizeSitemapFormData(
      formData,
    );

  const errorCount =
    issues.filter(
      (issue) =>
        issue.severity ===
        "error",
    ).length;

  const warningCount =
    issues.filter(
      (issue) =>
        issue.severity ===
        "warning",
    ).length;

  let score =
    100;

  score -=
    errorCount * 20;

  score -=
    warningCount * 6;

  if (
    normalizedFormData.urlEntries.length ===
    0
  ) {
    score -=
      30;
  }

  const validEntries =
    normalizedFormData.urlEntries.filter(
      (entry) =>
        isAbsoluteHttpUrl(
          entry.url,
        ),
    );

  if (
    validEntries.length > 0
  ) {
    const entriesWithMetadata =
      validEntries.filter(
        (entry) =>
          Boolean(
            getEffectiveSitemapLastModified(
              entry,
              normalizedFormData.globalSettings,
            ) ||
              getEffectiveSitemapChangeFrequency(
                entry,
                normalizedFormData.globalSettings,
              ) ||
              getEffectiveSitemapPriority(
                entry,
                normalizedFormData.globalSettings,
              ),
          ),
      ).length;

    const metadataRatio =
      entriesWithMetadata /
      validEntries.length;

    if (
      metadataRatio >= 0.75
    ) {
      score +=
        2;
    }
  }

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(score),
    ),
  );
}

export function getSitemapConfigurationGrade(
  score: number,
): SitemapConfigurationGrade {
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