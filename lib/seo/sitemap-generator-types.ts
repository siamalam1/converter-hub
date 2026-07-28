export type SitemapChangeFrequency =
  | ""
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export type SitemapToolStatus =
  | "idle"
  | "generating"
  | "success"
  | "error";

export type SitemapValidationSeverity =
  | "error"
  | "warning"
  | "success"
  | "info";

export type SitemapValidationField =
  | "urlEntry"
  | "url"
  | "lastModified"
  | "changeFrequency"
  | "priority"
  | "note"
  | "bulkInput"
  | "settings"
  | "general";

export type SitemapPresetId =
  | "small-business"
  | "blog"
  | "ecommerce"
  | "portfolio"
  | "news"
  | "custom-starter";

export type SitemapSortMode =
  | "none"
  | "alphabetical"
  | "host"
  | "priority";

export type SitemapConfigurationGrade =
  | "excellent"
  | "good"
  | "needs-improvement"
  | "poor";

export type SitemapUrlEntry = {
  id: string;
  url: string;
  lastModified: string;
  changeFrequency: SitemapChangeFrequency;
  priority: string;
  note: string;
};

export type SitemapGlobalSettings = {
  includeLastModified: boolean;
  includeChangeFrequency: boolean;
  includePriority: boolean;
  defaultLastModified: string;
  defaultChangeFrequency: SitemapChangeFrequency;
  defaultPriority: string;
  normalizeUrls: boolean;
  removeHashFragments: boolean;
  removeTrailingSlash: boolean;
  sortMode: SitemapSortMode;
};

export type SitemapFormData = {
  urlEntries: SitemapUrlEntry[];
  globalSettings: SitemapGlobalSettings;
  bulkInput: string;
};

export type SitemapValidationIssue = {
  id: string;
  severity: SitemapValidationSeverity;
  field: SitemapValidationField;
  title: string;
  message: string;
  suggestion?: string;
  urlEntryId?: string;
  urlEntryIndex?: number;
};

export type SitemapDuplicateUrl = {
  id: string;
  normalizedUrl: string;
  urlEntryIds: string[];
  urlEntryIndexes: number[];
};

export type SitemapHostSummary = {
  host: string;
  urlCount: number;
};

export type SitemapBulkImportResult = {
  rawValueCount: number;
  acceptedUrlCount: number;
  rejectedUrlCount: number;
  duplicateUrlCount: number;
  importedEntries: SitemapUrlEntry[];
  rejectedValues: string[];
};

export type SitemapStatistics = {
  totalUrlCount: number;
  validUrlCount: number;
  invalidUrlCount: number;
  uniqueUrlCount: number;
  duplicateUrlCount: number;
  uniqueHostCount: number;
  mixedHostCount: number;
  urlsWithLastModifiedCount: number;
  urlsWithChangeFrequencyCount: number;
  urlsWithPriorityCount: number;
  urlsWithoutOptionalMetadataCount: number;
  generatedLineCount: number;
  generatedCharacterCount: number;
  errorCount: number;
  warningCount: number;
  successCount: number;
  infoCount: number;
  configurationScore: number;
  configurationGrade: SitemapConfigurationGrade;
  hostSummaries: SitemapHostSummary[];
};

export type SitemapGenerationResult = {
  normalizedFormData: SitemapFormData;
  generatedXml: string;
  validationIssues: SitemapValidationIssue[];
  duplicateUrls: SitemapDuplicateUrl[];
  statistics: SitemapStatistics;
  generatedAt: string;
};

export type SitemapGenerationErrorCode =
  | "EMPTY_SITEMAP"
  | "INVALID_URLS"
  | "URL_LIMIT_EXCEEDED"
  | "GENERATION_FAILED";

export type SitemapGenerationError = {
  code: SitemapGenerationErrorCode;
  message: string;
  details: string;
};

export type SitemapGenerationSuccess = {
  success: true;
  result: SitemapGenerationResult;
};

export type SitemapGenerationFailure = {
  success: false;
  error: SitemapGenerationError;
  validationIssues: SitemapValidationIssue[];
};

export type SitemapGenerationEngineResult =
  | SitemapGenerationSuccess
  | SitemapGenerationFailure;

export type SitemapPreset = {
  id: SitemapPresetId;
  name: string;
  icon: string;
  description: string;
  warning?: string;
  values: SitemapFormData;
};

export type SitemapGeneratorState = {
  formData: SitemapFormData;
  selectedPresetId: SitemapPresetId | null;
  toolStatus: SitemapToolStatus;
  validationIssues: SitemapValidationIssue[];
  generationResult: SitemapGenerationResult | null;
  resultXml: string;
  errorMessage: string;
  lastBulkImportResult: SitemapBulkImportResult | null;
};