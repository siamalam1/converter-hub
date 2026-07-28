export type MetaTagPreviewMode =
  | "desktop"
  | "mobile";

export type MetaTagToolStatus =
  | "idle"
  | "generating"
  | "success"
  | "error";

export type MetaTagValidationSeverity =
  | "error"
  | "warning"
  | "success"
  | "info";

export type MetaTagValidationField =
  | "title"
  | "description"
  | "keywords"
  | "author"
  | "canonicalUrl"
  | "language"
  | "charset"
  | "viewport"
  | "themeColor"
  | "applicationName"
  | "generator"
  | "referrerPolicy"
  | "robots"
  | "general";

export type MetaRobotsIndexOption =
  | "index"
  | "noindex";

export type MetaRobotsFollowOption =
  | "follow"
  | "nofollow";

export type MetaRobotsSnippetOption =
  | "max-snippet:-1"
  | "nosnippet";

export type MetaRobotsImagePreviewOption =
  | "max-image-preview:large"
  | "max-image-preview:standard"
  | "max-image-preview:none";

export type MetaRobotsVideoPreviewOption =
  | "max-video-preview:-1"
  | "max-video-preview:0";

export type MetaRobotsOptions = {
  index: MetaRobotsIndexOption;
  follow: MetaRobotsFollowOption;
  archive: boolean;
  imageIndex: boolean;
  snippet: MetaRobotsSnippetOption;
  imagePreview: MetaRobotsImagePreviewOption;
  videoPreview: MetaRobotsVideoPreviewOption;
  translate: boolean;
};

export type MetaTagFormData = {
  title: string;
  description: string;
  keywords: string;
  author: string;
  canonicalUrl: string;

  language: string;
  charset: string;
  viewport: string;
  themeColor: string;

  applicationName: string;
  generator: string;
  referrerPolicy: string;

  robots: MetaRobotsOptions;
};

export type MetaTagValidationIssue = {
  id: string;
  field: MetaTagValidationField;
  severity: MetaTagValidationSeverity;
  title: string;
  message: string;
  suggestion?: string;
};

export type MetaTagLengthStatus =
  | "missing"
  | "too-short"
  | "optimal"
  | "too-long";

export type MetaTagUrlStatus =
  | "missing"
  | "valid"
  | "invalid";

export type MetaTagIndexingStatus =
  | "indexable"
  | "noindex"
  | "restricted";

export type MetaTagScoreGrade =
  | "excellent"
  | "good"
  | "needs-improvement"
  | "poor";

export type MetaTagStatistics = {
  titleLength: number;
  titleStatus: MetaTagLengthStatus;

  descriptionLength: number;
  descriptionStatus: MetaTagLengthStatus;

  keywordCount: number;
  uniqueKeywordCount: number;
  duplicateKeywordCount: number;

  generatedTagCount: number;
  generatedCharacterCount: number;
  generatedLineCount: number;

  canonicalUrlStatus: MetaTagUrlStatus;
  indexingStatus: MetaTagIndexingStatus;

  errorCount: number;
  warningCount: number;
  successCount: number;
  infoCount: number;

  seoScore: number;
  seoScoreGrade: MetaTagScoreGrade;
};

export type MetaTagGenerationResult = {
  normalizedFormData: MetaTagFormData;

  normalizedKeywords: string[];
  robotsContent: string;

  titleTag: string;
  descriptionTag: string;
  keywordsTag: string;
  authorTag: string;
  robotsTag: string;
  canonicalTag: string;

  charsetTag: string;
  viewportTag: string;
  languageAttribute: string;
  themeColorTag: string;

  applicationNameTag: string;
  generatorTag: string;
  referrerTag: string;

  generatedHtml: string;

  validationIssues: MetaTagValidationIssue[];
  statistics: MetaTagStatistics;

  generatedAt: string;
};

export type MetaTagPresetId =
  | "blog-article"
  | "business-website"
  | "ecommerce-product"
  | "portfolio"
  | "landing-page"
  | "news-article"
  | "local-business";

export type MetaTagPreset = {
  id: MetaTagPresetId;
  name: string;
  icon: string;
  description: string;

  values: Partial<
    Omit<
      MetaTagFormData,
      "robots"
    >
  > & {
    robots?: Partial<MetaRobotsOptions>;
  };
};

export type MetaTagSelectOption<
  TValue extends string = string,
> = {
  value: TValue;
  label: string;
  description?: string;
};

export type MetaTagCharacterLimit = {
  minimum: number;
  recommendedMinimum: number;
  recommendedMaximum: number;
  maximum: number;
};

export type MetaTagGeneratorState = {
  formData: MetaTagFormData;

  selectedPresetId:
    | MetaTagPresetId
    | null;

  previewMode: MetaTagPreviewMode;
  toolStatus: MetaTagToolStatus;

  validationIssues:
    MetaTagValidationIssue[];

  generationResult:
    MetaTagGenerationResult | null;

  resultText: string;
  errorMessage: string;
};

export type MetaTagGenerationErrorCode =
  | "EMPTY_TITLE"
  | "EMPTY_DESCRIPTION"
  | "INVALID_CANONICAL_URL"
  | "GENERATION_FAILED"
  | "UNKNOWN_ERROR";

export type MetaTagGenerationError = {
  code: MetaTagGenerationErrorCode;
  message: string;
  details?: string;
  field?: MetaTagValidationField;
};

export type MetaTagGenerationEngineSuccess = {
  success: true;
  result: MetaTagGenerationResult;
};

export type MetaTagGenerationEngineFailure = {
  success: false;
  error: MetaTagGenerationError;
  validationIssues:
    MetaTagValidationIssue[];
};

export type MetaTagGenerationEngineResult =
  | MetaTagGenerationEngineSuccess
  | MetaTagGenerationEngineFailure;