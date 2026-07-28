export type RobotsTxtRuleType =
  | "allow"
  | "disallow";

export type RobotsTxtToolStatus =
  | "idle"
  | "generating"
  | "success"
  | "error";

export type RobotsTxtValidationSeverity =
  | "error"
  | "warning"
  | "success"
  | "info";

export type RobotsTxtValidationField =
  | "crawlerGroup"
  | "userAgent"
  | "rule"
  | "rulePath"
  | "crawlDelay"
  | "sitemap"
  | "host"
  | "comments"
  | "general";

export type RobotsTxtPresetId =
  | "allow-all"
  | "block-all"
  | "wordpress"
  | "ecommerce"
  | "staging"
  | "block-ai"
  | "custom-starter";

export type RobotsTxtRule = {
  id: string;
  type: RobotsTxtRuleType;
  path: string;
  comment: string;
};

export type RobotsTxtCrawlerGroup = {
  id: string;
  name: string;
  userAgents: string[];
  rules: RobotsTxtRule[];
  crawlDelay: string;
  isExpanded: boolean;
};

export type RobotsTxtGlobalSettings = {
  sitemapUrls: string[];
  host: string;
  headerComment: string;
  footerComment: string;
};

export type RobotsTxtFormData = {
  crawlerGroups:
    RobotsTxtCrawlerGroup[];

  globalSettings:
    RobotsTxtGlobalSettings;
};

export type RobotsTxtValidationIssue = {
  id: string;
  severity:
    RobotsTxtValidationSeverity;

  field:
    RobotsTxtValidationField;

  title: string;
  message: string;
  suggestion?: string;

  crawlerGroupId?: string;
  ruleId?: string;
  sitemapIndex?: number;
};

export type RobotsTxtRuleConflict = {
  id: string;
  crawlerGroupId: string;
  userAgent: string;
  path: string;
  allowRuleId: string;
  disallowRuleId: string;
};

export type RobotsTxtDuplicateRule = {
  id: string;
  crawlerGroupId: string;
  ruleType: RobotsTxtRuleType;
  path: string;
  ruleIds: string[];
};

export type RobotsTxtDuplicateCrawlerGroup = {
  id: string;
  userAgents: string[];
  crawlerGroupIds: string[];
};

export type RobotsTxtConfigurationGrade =
  | "excellent"
  | "good"
  | "needs-improvement"
  | "poor";

export type RobotsTxtIndexingRisk =
  | "open"
  | "restricted"
  | "blocked"
  | "mixed";

export type RobotsTxtStatistics = {
  crawlerGroupCount: number;
  userAgentCount: number;

  allowRuleCount: number;
  disallowRuleCount: number;
  totalRuleCount: number;

  sitemapCount: number;
  validSitemapCount: number;
  invalidSitemapCount: number;

  groupsWithCrawlDelayCount: number;

  duplicateRuleCount: number;
  conflictingRuleCount: number;
  duplicateCrawlerGroupCount: number;

  generatedLineCount: number;
  generatedCharacterCount: number;

  errorCount: number;
  warningCount: number;
  successCount: number;
  infoCount: number;

  indexingRisk:
    RobotsTxtIndexingRisk;

  configurationScore: number;
  configurationGrade:
    RobotsTxtConfigurationGrade;
};

export type RobotsTxtGenerationResult = {
  normalizedFormData:
    RobotsTxtFormData;

  generatedText: string;

  validationIssues:
    RobotsTxtValidationIssue[];

  duplicateRules:
    RobotsTxtDuplicateRule[];

  conflictingRules:
    RobotsTxtRuleConflict[];

  duplicateCrawlerGroups:
    RobotsTxtDuplicateCrawlerGroup[];

  statistics:
    RobotsTxtStatistics;

  generatedAt: string;
};

export type RobotsTxtPreset = {
  id: RobotsTxtPresetId;
  name: string;
  icon: string;
  description: string;
  warning?: string;

  values:
    RobotsTxtFormData;
};

export type RobotsTxtSelectOption<
  TValue extends string = string,
> = {
  value: TValue;
  label: string;
  description?: string;
};

export type RobotsTxtGeneratorState = {
  formData:
    RobotsTxtFormData;

  selectedPresetId:
    | RobotsTxtPresetId
    | null;

  toolStatus:
    RobotsTxtToolStatus;

  validationIssues:
    RobotsTxtValidationIssue[];

  generationResult:
    RobotsTxtGenerationResult | null;

  resultText: string;
  errorMessage: string;
};

export type RobotsTxtGenerationErrorCode =
  | "NO_CRAWLER_GROUPS"
  | "MISSING_USER_AGENT"
  | "INVALID_SITEMAP_URL"
  | "GENERATION_FAILED"
  | "UNKNOWN_ERROR";

export type RobotsTxtGenerationError = {
  code:
    RobotsTxtGenerationErrorCode;

  message: string;
  details?: string;

  field?:
    RobotsTxtValidationField;

  crawlerGroupId?: string;
};

export type RobotsTxtGenerationEngineSuccess = {
  success: true;
  result:
    RobotsTxtGenerationResult;
};

export type RobotsTxtGenerationEngineFailure = {
  success: false;

  error:
    RobotsTxtGenerationError;

  validationIssues:
    RobotsTxtValidationIssue[];
};

export type RobotsTxtGenerationEngineResult =
  | RobotsTxtGenerationEngineSuccess
  | RobotsTxtGenerationEngineFailure;

export type RobotsTxtCrawlerGroupSummary = {
  userAgentCount: number;
  ruleCount: number;
  allowRuleCount: number;
  disallowRuleCount: number;
  hasCrawlDelay: boolean;
};

export type RobotsTxtCommonUserAgent = {
  value: string;
  label: string;
  category:
    | "general"
    | "search"
    | "image"
    | "regional"
    | "ai";

  description: string;
};