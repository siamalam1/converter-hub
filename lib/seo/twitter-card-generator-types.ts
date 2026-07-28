export type TwitterCardType =
  | "summary"
  | "summary_large_image"
  | "app"
  | "player";

export type TwitterCardToolStatus =
  | "idle"
  | "generating"
  | "success"
  | "error";

export type TwitterCardValidationSeverity =
  | "error"
  | "warning"
  | "success"
  | "info";

export type TwitterCardConfigurationGrade =
  | "excellent"
  | "good"
  | "needs-improvement"
  | "poor";

export type TwitterCardPresetId =
  | "standard-summary"
  | "large-image-article"
  | "product-promotion"
  | "mobile-app"
  | "video-player"
  | "podcast-player"
  | "custom-starter";

export type TwitterCardValidationField =
  | "cardType"
  | "siteUsername"
  | "creatorUsername"
  | "title"
  | "description"
  | "imageUrl"
  | "imageAlt"
  | "imageWidth"
  | "imageHeight"
  | "appCountry"
  | "iphoneName"
  | "iphoneId"
  | "iphoneUrl"
  | "ipadName"
  | "ipadId"
  | "ipadUrl"
  | "googlePlayName"
  | "googlePlayId"
  | "googlePlayUrl"
  | "playerUrl"
  | "playerWidth"
  | "playerHeight"
  | "playerStreamUrl"
  | "playerStreamContentType"
  | "general";

export type TwitterCardOption<
  TValue extends string = string,
> = {
  value: TValue;
  label: string;
  description?: string;
};

export type TwitterCardBasicData = {
  cardType: TwitterCardType;
  siteUsername: string;
  creatorUsername: string;
  title: string;
  description: string;
};

export type TwitterCardImageData = {
  url: string;
  alt: string;
  width: string;
  height: string;
};

export type TwitterCardAppPlatformData = {
  name: string;
  id: string;
  url: string;
};

export type TwitterCardAppData = {
  country: string;
  iphone: TwitterCardAppPlatformData;
  ipad: TwitterCardAppPlatformData;
  googlePlay: TwitterCardAppPlatformData;
};

export type TwitterCardPlayerData = {
  url: string;
  width: string;
  height: string;
  streamUrl: string;
  streamContentType: string;
};

export type TwitterCardFormData = {
  basic: TwitterCardBasicData;
  image: TwitterCardImageData;
  app: TwitterCardAppData;
  player: TwitterCardPlayerData;
};

export type TwitterCardValidationIssue = {
  id: string;
  severity: TwitterCardValidationSeverity;
  field: TwitterCardValidationField;
  title: string;
  message: string;
  suggestion?: string;
};

export type TwitterCardImageAnalysis = {
  width: number | null;
  height: number | null;
  aspectRatio: number | null;
  aspectRatioLabel: string;
  isValidWidth: boolean;
  isValidHeight: boolean;
  isWideCardRecommended: boolean;
  isSummaryCardRecommended: boolean;
  isBelowRecommendedSize: boolean;
};

export type TwitterCardDuplicateSummary = {
  duplicateCount: number;
  duplicateValues: string[];
};

export type TwitterCardStatistics = {
  generatedTagCount: number;
  generatedLineCount: number;
  generatedCharacterCount: number;

  titleLength: number;
  descriptionLength: number;
  imageAltLength: number;

  imageWidth: number | null;
  imageHeight: number | null;
  imageAspectRatio: number | null;
  imageAspectRatioLabel: string;

  appFieldCount: number;
  playerFieldCount: number;

  errorCount: number;
  warningCount: number;
  successCount: number;
  infoCount: number;

  configurationScore: number;
  configurationGrade: TwitterCardConfigurationGrade;
};

export type TwitterCardGenerationError = {
  code:
    | "VALIDATION_ERROR"
    | "GENERATION_ERROR"
    | "UNKNOWN_ERROR";

  message: string;
  details: string;
};

export type TwitterCardGenerationResult = {
  normalizedFormData: TwitterCardFormData;
  generatedHtml: string;
  validationIssues: TwitterCardValidationIssue[];
  statistics: TwitterCardStatistics;
};

export type TwitterCardGenerationSuccess = {
  success: true;
  result: TwitterCardGenerationResult;
};

export type TwitterCardGenerationFailure = {
  success: false;
  error: TwitterCardGenerationError;
  validationIssues: TwitterCardValidationIssue[];
};

export type TwitterCardGenerationResponse =
  | TwitterCardGenerationSuccess
  | TwitterCardGenerationFailure;

export type TwitterCardPreset = {
  id: TwitterCardPresetId;
  name: string;
  description: string;
  icon: string;
  warning?: string;
  values: TwitterCardFormData;
};

export type TwitterCardGeneratorState = {
  formData: TwitterCardFormData;
  selectedPresetId: TwitterCardPresetId | null;
  toolStatus: TwitterCardToolStatus;
  validationIssues: TwitterCardValidationIssue[];
  generationResult: TwitterCardGenerationResult | null;
  resultHtml: string;
  errorMessage: string;
};