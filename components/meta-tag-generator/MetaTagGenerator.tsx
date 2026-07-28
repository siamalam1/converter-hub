"use client";

import {
  useState,
} from "react";

import MetaTagForm from "./MetaTagForm";
import MetaTagPresetSelector from "./MetaTagPresetSelector";
import MetaTagPreview from "./MetaTagPreview";
import MetaTagResult from "./MetaTagResult";
import MetaTagStatistics from "./MetaTagStatistics";
import MetaTagValidation from "./MetaTagValidation";

import {
  DEFAULT_META_TAG_FORM_DATA,
  META_TAG_SAMPLE_FORM_DATA,
} from "@/lib/seo/meta-tag-generator-constants";

import {
  generateMetaTags,
  getMetaTagGenerationError,
} from "@/lib/seo/meta-tag-generator";

import {
  createMetaTagValidationIssues,
} from "@/lib/seo/meta-tag-generator-utils";

import type {
  MetaTagFormData,
  MetaTagGenerationResult,
  MetaTagGeneratorState,
  MetaTagPreset,
  MetaTagPreviewMode,
  MetaTagToolStatus,
  MetaTagValidationIssue,
} from "@/lib/seo/meta-tag-generator-types";

function createInitialGeneratorState(): MetaTagGeneratorState {
  return {
    formData: {
      ...DEFAULT_META_TAG_FORM_DATA,

      robots: {
        ...DEFAULT_META_TAG_FORM_DATA.robots,
      },
    },

    selectedPresetId:
      null,

    previewMode:
      "desktop",

    toolStatus:
      "idle",

    validationIssues:
      [],

    generationResult:
      null,

    resultText:
      "",

    errorMessage:
      "",
  };
}

function clearGeneratedState(
  currentState: MetaTagGeneratorState,
): MetaTagGeneratorState {
  return {
    ...currentState,

    toolStatus:
      "idle",

    validationIssues:
      [],

    generationResult:
      null,

    resultText:
      "",

    errorMessage:
      "",
  };
}

function GenerationStatus({
  status,
  errorMessage,
  generationResult,
}: {
  status: MetaTagToolStatus;
  errorMessage: string;
  generationResult: MetaTagGenerationResult | null;
}) {
  if (
    status === "idle" &&
    errorMessage.length === 0
  ) {
    return null;
  }

  if (status === "generating") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="mt-1 inline-block h-7 w-7 shrink-0 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"
          />

          <div>
            <p className="font-semibold text-blue-950">
              Generating meta tags
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              The tool is validating the
              current metadata, calculating
              the SEO analysis and creating
              the HTML result.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    status === "error" ||
    errorMessage.length > 0
  ) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="text-2xl"
          >
            ⚠️
          </span>

          <div>
            <p className="font-semibold text-red-950">
              Meta tags could not be generated
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              {errorMessage ||
                "An unexpected meta-tag generation error occurred."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    status === "success" &&
    generationResult
  ) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="text-2xl"
          >
            ✅
          </span>

          <div>
            <p className="font-semibold text-emerald-950">
              Meta tags generated successfully
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              Generated{" "}
              {generationResult.statistics.generatedTagCount.toLocaleString()}{" "}
              tags with an estimated SEO score
              of{" "}
              {generationResult.statistics.seoScore.toLocaleString()}
              /100.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function MetaTagGenerator() {
  const [
    generatorState,
    setGeneratorState,
  ] =
    useState<MetaTagGeneratorState>(
      createInitialGeneratorState,
    );

  const {
    formData,
    selectedPresetId,
    previewMode,
    toolStatus,
    validationIssues,
    generationResult,
    resultText,
    errorMessage,
  } = generatorState;

  const isGenerating =
    toolStatus === "generating";

  const hasRequiredInput =
    formData.title.trim().length > 0 &&
    formData.description.trim().length > 0;

  const canGenerate =
    hasRequiredInput &&
    !isGenerating;

  const handleFormDataChange = (
    nextFormData: MetaTagFormData,
  ) => {
    setGeneratorState(
      (currentState) => ({
        ...clearGeneratedState(
          currentState,
        ),

        formData:
          nextFormData,

        selectedPresetId:
          currentState.selectedPresetId,
      }),
    );
  };

  const handlePresetSelect = (
    preset: MetaTagPreset,
  ) => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      (currentState) => {
        const nextFormData: MetaTagFormData = {
          ...currentState.formData,
          ...preset.values,

          robots: {
            ...currentState.formData.robots,
            ...preset.values.robots,
          },
        };

        return {
          ...clearGeneratedState(
            currentState,
          ),

          formData:
            nextFormData,

          selectedPresetId:
            preset.id,
        };
      },
    );
  };

  const handleClearPreset = () => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      (currentState) => ({
        ...currentState,

        selectedPresetId:
          null,
      }),
    );
  };

  const handlePreviewModeChange = (
    nextMode: MetaTagPreviewMode,
  ) => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      (currentState) => ({
        ...currentState,

        previewMode:
          nextMode,
      }),
    );
  };

  const handleUseSampleData = () => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      (currentState) => ({
        ...clearGeneratedState(
          currentState,
        ),

        formData: {
          ...META_TAG_SAMPLE_FORM_DATA,

          robots: {
            ...META_TAG_SAMPLE_FORM_DATA.robots,
          },
        },

        selectedPresetId:
          null,
      }),
    );
  };

  const handleResetTool = () => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      createInitialGeneratorState(),
    );
  };

  const handleResultTextChange = (
    value: string,
  ) => {
    setGeneratorState(
      (currentState) => ({
        ...currentState,

        resultText:
          value,
      }),
    );
  };

  const handleClearResult = () => {
    setGeneratorState(
      (currentState) => ({
        ...currentState,

        resultText:
          "",
      }),
    );
  };

  const handleValidateMetadata = () => {
    if (isGenerating) {
      return;
    }

    const nextValidationIssues:
      MetaTagValidationIssue[] =
      createMetaTagValidationIssues(
        formData,
      );

    setGeneratorState(
      (currentState) => ({
        ...currentState,

        validationIssues:
          nextValidationIssues,

        toolStatus:
          "idle",

        errorMessage:
          "",
      }),
    );
  };

  const handleGenerateMetaTags =
    async () => {
      if (isGenerating) {
        return;
      }

      setGeneratorState(
        (currentState) => ({
          ...currentState,

          toolStatus:
            "generating",

          generationResult:
            null,

          resultText:
            "",

          errorMessage:
            "",
        }),
      );

      await new Promise<void>(
        (resolve) => {
          window.setTimeout(
            resolve,
            0,
          );
        },
      );

      try {
        const generationEngineResult =
          generateMetaTags(
            formData,
          );

        if (
          !generationEngineResult.success
        ) {
          setGeneratorState(
            (currentState) => ({
              ...currentState,

              toolStatus:
                "error",

              validationIssues:
                generationEngineResult.validationIssues,

              generationResult:
                null,

              resultText:
                "",

              errorMessage:
                generationEngineResult.error.details ||
                generationEngineResult.error.message,
            }),
          );

          return;
        }

        setGeneratorState(
          (currentState) => ({
            ...currentState,

            toolStatus:
              "success",

            validationIssues:
              generationEngineResult.result.validationIssues,

            generationResult:
              generationEngineResult.result,

            resultText:
              generationEngineResult.result.generatedHtml,

            errorMessage:
              "",
          }),
        );
      } catch (error) {
        const generationError =
          getMetaTagGenerationError(
            error,
          );

        setGeneratorState(
          (currentState) => ({
            ...currentState,

            toolStatus:
              "error",

            generationResult:
              null,

            resultText:
              "",

            errorMessage:
              generationError.details ||
              generationError.message,
          }),
        );
      }
    };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Meta Tag Generator
            </p>

            <h2 className="mt-1 text-lg font-semibold text-gray-950">
              Build production-ready metadata
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Add page information, preview
              a possible search result,
              validate essential SEO fields
              and generate editable HTML
              metadata.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={
                handleUseSampleData
              }
              disabled={
                isGenerating
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ✨
              </span>

              Use sample
            </button>

            <button
              type="button"
              onClick={
                handleResetTool
              }
              disabled={
                isGenerating
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ↺
              </span>

              Reset tool
            </button>
          </div>
        </div>
      </section>

      <MetaTagPresetSelector
        selectedPresetId={
          selectedPresetId
        }
        onPresetSelect={
          handlePresetSelect
        }
        onClearPreset={
          handleClearPreset
        }
        disabled={
          isGenerating
        }
      />

      <MetaTagForm
        formData={
          formData
        }
        onFormDataChange={
          handleFormDataChange
        }
        disabled={
          isGenerating
        }
      />

      <MetaTagPreview
        formData={
          formData
        }
        previewMode={
          previewMode
        }
        onPreviewModeChange={
          handlePreviewModeChange
        }
        disabled={
          isGenerating
        }
      />

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Validate and generate
            </p>

            <h2 className="mt-1 text-lg font-semibold text-gray-950">
              Analyse metadata and create HTML
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Run validation separately or
              generate the complete HTML
              document with statistics and
              implementation-ready metadata.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={
                handleValidateMetadata
              }
              disabled={
                isGenerating
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                🔎
              </span>

              Validate metadata
            </button>

            <button
              type="button"
              onClick={() => {
                void handleGenerateMetaTags();
              }}
              disabled={
                !canGenerate
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                {isGenerating
                  ? "⏳"
                  : "⚙️"}
              </span>

              {isGenerating
                ? "Generating tags"
                : "Generate meta tags"}
            </button>
          </div>
        </div>

        {!hasRequiredInput && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="text-xl"
              >
                ⚠️
              </span>

              <div>
                <p className="text-sm font-semibold text-amber-950">
                  Title and description are required
                </p>

                <p className="mt-1 text-sm leading-6 text-amber-800">
                  Add both essential fields
                  before generating the
                  complete meta-tag HTML.
                  Validation can still be run
                  to inspect missing fields.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      <GenerationStatus
        status={
          toolStatus
        }
        errorMessage={
          errorMessage
        }
        generationResult={
          generationResult
        }
      />

      <MetaTagValidation
        issues={
          validationIssues
        }
        showEmptyState
      />

      <MetaTagStatistics
        statistics={
          generationResult?.statistics ??
          null
        }
      />

      <MetaTagResult
        key={
          generationResult?.generatedAt ??
          "empty-meta-tag-result"
        }
        resultText={
          resultText
        }
        generatedHtml={
          generationResult?.generatedHtml ??
          ""
        }
        onResultTextChange={
          handleResultTextChange
        }
        onClear={
          handleClearResult
        }
        disabled={
          isGenerating
        }
      />
    </div>
  );
}