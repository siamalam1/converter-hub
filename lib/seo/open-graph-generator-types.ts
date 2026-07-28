export type OpenGraphType =
  | "website"
  | "article"
  | "book"
  | "profile"
  | "music.song"
  | "music.album"
  | "music.playlist"
  | "music.radio_station"
  | "video.movie"
  | "video.episode"
  | "video.tv_show"
  | "video.other";

export type OpenGraphImageType =
  | ""
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "image/avif";

export type OpenGraphDeterminer =
  | ""
  | "a"
  | "an"
  | "the"
  | "auto";

export type OpenGraphToolStatus =
  | "idle"
  | "generating"
  | "success"
  | "error";

export type OpenGraphValidationSeverity =
  | "error"
  | "warning"
  | "success"
  | "info";

export type OpenGraphValidationField =
  | "title"
  | "description"
  | "pageUrl"
  | "type"
  | "siteName"
  | "imageUrl"
  | "secureImageUrl"
  | "imageType"
  | "imageWidth"
  | "imageHeight"
  | "imageAlt"
  | "locale"
  | "alternateLocale"
  | "determiner"
  | "audioUrl"
  | "videoUrl"
  | "publishedTime"
  | "modifiedTime"
  | "expirationTime"
  | "authorUrl"
  | "articleSection"
  | "articleTag"
  | "general";

export type OpenGraphPresetId =
  | "standard-website"
  | "blog-article"
  | "ecommerce-product"
  | "news-article"
  | "profile-page"
  | "video-page"
  | "custom-starter";

export type OpenGraphConfigurationGrade =
  | "excellent"
  | "good"
  | "needs-improvement"
  | "poor";

export type OpenGraphBasicData = {
  title: string;
  description: string;
  pageUrl: string;
  type: OpenGraphType;
  siteName: string;
};

export type OpenGraphImageData = {
  url: string;
  secureUrl: string;
  type: OpenGraphImageType;
  width: string;
  height: string;
  alt: string;
};

export type OpenGraphAdvancedData = {
  locale: string;
  alternateLocales: string[];
  determiner: OpenGraphDeterminer;
  audioUrl: string;
  videoUrl: string;
};

export type OpenGraphArticleData = {
  publishedTime: string;
  modifiedTime: string;
  expirationTime: string;
  authorUrls: string[];
  section: string;
  tags: string[];
};

export type OpenGraphProfileData = {
  firstName: string;
  lastName: string;
  username: string;
  gender: string;
};

export type OpenGraphFormData = {
  basic: OpenGraphBasicData;
  image: OpenGraphImageData;
  advanced: OpenGraphAdvancedData;
  article: OpenGraphArticleData;
  profile: OpenGraphProfileData;
};

export type OpenGraphValidationIssue = {
  id: string;
  severity: OpenGraphValidationSeverity;
  field: OpenGraphValidationField;
  title: string;
  message: string;
  suggestion?: string;
  itemIndex?: number;
};

export type OpenGraphDuplicateValue = {
  id: string;
  field:
    | "alternateLocale"
    | "authorUrl"
    | "articleTag";
  normalizedValue: string;
  indexes: number[];
};

export type OpenGraphImageAnalysis = {
  width: number | null;
  height: number | null;
  aspectRatio: number | null;
  aspectRatioLabel: string;
  isRecommendedSize: boolean;
  isBelowMinimumSize: boolean;
};

export type OpenGraphStatistics = {
  generatedTagCount: number;
  titleLength: number;
  descriptionLength: number;
  siteNameLength: number;
  imageAltLength: number;
  imageWidth: number | null;
  imageHeight: number | null;
  imageAspectRatio: number | null;
  imageAspectRatioLabel: string;
  alternateLocaleCount: number;
  articleAuthorCount: number;
  articleTagCount: number;
  duplicateLocaleCount: number;
  duplicateAuthorCount: number;
  duplicateArticleTagCount: number;
  generatedLineCount: number;
  generatedCharacterCount: number;
  errorCount: number;
  warningCount: number;
  successCount: number;
  infoCount: number;
  configurationScore: number;
  configurationGrade: OpenGraphConfigurationGrade;
};

export type OpenGraphGenerationResult = {
  normalizedFormData: OpenGraphFormData;
  generatedHtml: string;
  validationIssues: OpenGraphValidationIssue[];
  duplicateValues: OpenGraphDuplicateValue[];
  imageAnalysis: OpenGraphImageAnalysis;
  statistics: OpenGraphStatistics;
  generatedAt: string;
};

export type OpenGraphGenerationErrorCode =
  | "MISSING_REQUIRED_FIELDS"
  | "INVALID_URL"
  | "INVALID_IMAGE_DATA"
  | "INVALID_ARTICLE_DATA"
  | "GENERATION_FAILED";

export type OpenGraphGenerationError = {
  code: OpenGraphGenerationErrorCode;
  message: string;
  details: string;
};

export type OpenGraphGenerationSuccess = {
  success: true;
  result: OpenGraphGenerationResult;
};

export type OpenGraphGenerationFailure = {
  success: false;
  error: OpenGraphGenerationError;
  validationIssues: OpenGraphValidationIssue[];
};

export type OpenGraphGenerationEngineResult =
  | OpenGraphGenerationSuccess
  | OpenGraphGenerationFailure;

export type OpenGraphPreset = {
  id: OpenGraphPresetId;
  name: string;
  icon: string;
  description: string;
  warning?: string;
  values: OpenGraphFormData;
};

export type OpenGraphGeneratorState = {
  formData: OpenGraphFormData;
  selectedPresetId: OpenGraphPresetId | null;
  toolStatus: OpenGraphToolStatus;
  validationIssues: OpenGraphValidationIssue[];
  generationResult: OpenGraphGenerationResult | null;
  resultHtml: string;
  errorMessage: string;
};