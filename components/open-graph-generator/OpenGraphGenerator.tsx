"use client";

import {
  useState,
} from "react";

import OpenGraphAdvancedFields from "./OpenGraphAdvancedFields";
import OpenGraphArticleFields from "./OpenGraphArticleFields";
import OpenGraphBasicFields from "./OpenGraphBasicFields";
import OpenGraphImageFields from "./OpenGraphImageFields";
import OpenGraphPresetSelector from "./OpenGraphPresetSelector";
import OpenGraphPreview from "./OpenGraphPreview";
import OpenGraphResult from "./OpenGraphResult";
import OpenGraphStatistics from "./OpenGraphStatistics";
import OpenGraphValidation from "./OpenGraphValidation";

import {
  createDefaultOpenGraphFormData,
  OPEN_GRAPH_SAMPLE_FORM_DATA,
} from "@/lib/seo/open-graph-generator-constants";

import {
  generateOpenGraphMetadata,
  getOpenGraphGenerationError,
} from "@/lib/seo/open-graph-generator";

import {
  cloneOpenGraphFormData,
  createOpenGraphValidationIssues,
} from "@/lib/seo/open-graph-generator-utils";

import type {
  OpenGraphAdvancedData,
  OpenGraphArticleData,
  OpenGraphBasicData,
  OpenGraphFormData,
  OpenGraphGeneratorState,
  OpenGraphImageData,
  OpenGraphPreset,
  OpenGraphProfileData,
} from "@/lib/seo/open-graph-generator-types";

function createInitialState(): OpenGraphGeneratorState {
  return {
    formData:
      createDefaultOpenGraphFormData(),

    selectedPresetId:
      null,

    toolStatus:
      "idle",

    validationIssues:
      [],

    generationResult:
      null,

    resultHtml:
      "",

    errorMessage:
      "",
  };
}

type GenerationStatusProps = {
  state: OpenGraphGeneratorState;
};

function GenerationStatus({
  state,
}: GenerationStatusProps) {
  const {
    toolStatus,
    generationResult,
    errorMessage,
  } = state;

  if (
    toolStatus === "idle" &&
    !generationResult &&
    !errorMessage
  ) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-200 text-lg">
            <span aria-hidden="true">
              ⚙️
            </span>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-950">
              Ready to configure
            </p>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Complete the required Open Graph
              fields, validate the configuration
              and generate the final metadata.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (toolStatus === "generating") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-blue-200 bg-blue-50 p-4"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100">
            <span
              aria-hidden="true"
              className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Generating metadata
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              Normalizing values, validating
              metadata and creating the final
              Open Graph tags.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    toolStatus === "error" ||
    errorMessage
  ) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-4"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 font-bold text-red-700">
            <span aria-hidden="true">
              ✕
            </span>
          </div>

          <div>
            <p className="text-sm font-semibold text-red-950">
              Metadata generation failed
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              {errorMessage ||
                "Correct the blocking validation errors and try again."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    toolStatus === "success" &&
    generationResult
  ) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 font-bold text-emerald-700">
            <span aria-hidden="true">
              ✓
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-emerald-950">
              Open Graph metadata generated
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              {
                generationResult.statistics
                  .generatedTagCount
              }{" "}
              meta tags were generated with a
              configuration score of{" "}
              {
                generationResult.statistics
                  .configurationScore
              }
              /100.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function OpenGraphGenerator() {
  const [
    state,
    setState,
  ] =
    useState<OpenGraphGeneratorState>(
      createInitialState,
    );

  const {
    formData,
    selectedPresetId,
    toolStatus,
    validationIssues,
    generationResult,
    resultHtml,
    errorMessage,
  } = state;

  const isGenerating =
    toolStatus === "generating";

  const updateFormData = (
    nextFormData: OpenGraphFormData,
  ) => {
    setState(
      (currentState) => ({
        ...currentState,

        formData:
          nextFormData,

        selectedPresetId:
          null,

        toolStatus:
          "idle",

        validationIssues:
          [],

        generationResult:
          null,

        resultHtml:
          "",

        errorMessage:
          "",
      }),
    );
  };

  const handleBasicDataChange = (
    nextBasicData: OpenGraphBasicData,
  ) => {
    updateFormData({
      ...formData,

      basic:
        nextBasicData,
    });
  };

  const handleImageDataChange = (
    nextImageData: OpenGraphImageData,
  ) => {
    updateFormData({
      ...formData,

      image:
        nextImageData,
    });
  };

  const handleAdvancedDataChange = (
    nextAdvancedData: OpenGraphAdvancedData,
  ) => {
    updateFormData({
      ...formData,

      advanced:
        nextAdvancedData,
    });
  };

  const handleArticleDataChange = (
    nextArticleData: OpenGraphArticleData,
  ) => {
    updateFormData({
      ...formData,

      article:
        nextArticleData,
    });
  };

  const handleProfileDataChange = (
    nextProfileData: OpenGraphProfileData,
  ) => {
    updateFormData({
      ...formData,

      profile:
        nextProfileData,
    });
  };

  const handlePresetSelect = (
    preset: OpenGraphPreset,
  ) => {
    setState({
      formData:
        cloneOpenGraphFormData(
          preset.values,
        ),

      selectedPresetId:
        preset.id,

      toolStatus:
        "idle",

      validationIssues:
        [],

      generationResult:
        null,

      resultHtml:
        "",

      errorMessage:
        "",
    });
  };

  const handleClearPreset = () => {
    setState(
      (currentState) => ({
        ...currentState,

        selectedPresetId:
          null,
      }),
    );
  };

  const handleUseSample = () => {
    setState({
      formData:
        cloneOpenGraphFormData(
          OPEN_GRAPH_SAMPLE_FORM_DATA,
        ),

      selectedPresetId:
        null,

      toolStatus:
        "idle",

      validationIssues:
        [],

      generationResult:
        null,

      resultHtml:
        "",

      errorMessage:
        "",
    });
  };

  const handleResetTool = () => {
    setState(
      createInitialState(),
    );
  };

  const handleValidate = () => {
    const nextValidationIssues =
      createOpenGraphValidationIssues(
        formData,
      );

    const hasBlockingErrors =
      nextValidationIssues.some(
        (issue) =>
          issue.severity ===
          "error",
      );

    setState(
      (currentState) => ({
        ...currentState,

        validationIssues:
          nextValidationIssues,

        toolStatus:
          hasBlockingErrors
            ? "error"
            : "idle",

        errorMessage:
          hasBlockingErrors
            ? "Correct the blocking validation errors before generating the final metadata."
            : "",

        generationResult:
          null,

        resultHtml:
          "",
      }),
    );
  };

  const handleGenerate = async () => {
    if (isGenerating) {
      return;
    }

    setState(
      (currentState) => ({
        ...currentState,

        toolStatus:
          "generating",

        validationIssues:
          [],

        generationResult:
          null,

        resultHtml:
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
      const generationResponse =
        generateOpenGraphMetadata(
          formData,
        );

      if (
        !generationResponse.success
      ) {
        setState(
          (currentState) => ({
            ...currentState,

            toolStatus:
              "error",

            validationIssues:
              generationResponse.validationIssues,

            generationResult:
              null,

            resultHtml:
              "",

            errorMessage:
              `${generationResponse.error.message} ${generationResponse.error.details}`,
          }),
        );

        return;
      }

      setState(
        (currentState) => ({
          ...currentState,

          formData:
            cloneOpenGraphFormData(
              generationResponse.result
                .normalizedFormData,
            ),

          toolStatus:
            "success",

          validationIssues:
            generationResponse.result
              .validationIssues,

          generationResult:
            generationResponse.result,

          resultHtml:
            generationResponse.result
              .generatedHtml,

          errorMessage:
            "",
        }),
      );
    } catch (error) {
      const generationError =
        getOpenGraphGenerationError(
          error,
        );

      setState(
        (currentState) => ({
          ...currentState,

          toolStatus:
            "error",

          generationResult:
            null,

          resultHtml:
            "",

          errorMessage:
            `${generationError.message} ${generationError.details}`,
        }),
      );
    }
  };

  const handleResultHtmlChange = (
    value: string,
  ) => {
    setState(
      (currentState) => ({
        ...currentState,

        resultHtml:
          value,
      }),
    );
  };

  const handleClearResult = () => {
    setState(
      (currentState) => ({
        ...currentState,

        resultHtml:
          "",
      }),
    );
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Open Graph workspace
            </p>

            <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-950">
              Configure social-sharing metadata
            </h2>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-gray-600">
              Enter page information, social
              image details, locale values and
              type-specific metadata. Then
              validate, preview and generate the
              final HTML tags.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:w-auto">
            <button
              type="button"
              onClick={
                handleUseSample
              }
              disabled={isGenerating}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
              disabled={isGenerating}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ↺
              </span>

              Reset tool
            </button>
          </div>
        </div>

        <div className="mt-6">
          <GenerationStatus
            state={state}
          />
        </div>
      </section>

      <OpenGraphPresetSelector
        selectedPresetId={
          selectedPresetId
        }
        onPresetSelect={
          handlePresetSelect
        }
        onClearPreset={
          handleClearPreset
        }
        disabled={isGenerating}
      />

      <OpenGraphBasicFields
        basicData={
          formData.basic
        }
        onBasicDataChange={
          handleBasicDataChange
        }
        disabled={isGenerating}
      />

      <OpenGraphImageFields
        imageData={
          formData.image
        }
        onImageDataChange={
          handleImageDataChange
        }
        disabled={isGenerating}
      />

      <OpenGraphAdvancedFields
        advancedData={
          formData.advanced
        }
        onAdvancedDataChange={
          handleAdvancedDataChange
        }
        disabled={isGenerating}
      />

      <OpenGraphArticleFields
        openGraphType={
          formData.basic.type
        }
        articleData={
          formData.article
        }
        profileData={
          formData.profile
        }
        onArticleDataChange={
          handleArticleDataChange
        }
        onProfileDataChange={
          handleProfileDataChange
        }
        disabled={isGenerating}
      />

      <OpenGraphPreview
        formData={formData}
        disabled={isGenerating}
      />

      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Final processing
            </p>

            <h2 className="mt-1 text-lg font-semibold text-gray-950">
              Validate and generate
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Validation reports configuration
              issues without generating output.
              Generation validates again and
              creates the final editable HTML.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={
                handleValidate
              }
              disabled={isGenerating}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-6 py-3 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                🔎
              </span>

              Validate configuration
            </button>

            <button
              type="button"
              onClick={() => {
                void handleGenerate();
              }}
              disabled={isGenerating}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                  />

                  Generating…
                </>
              ) : (
                <>
                  <span aria-hidden="true">
                    ⚡
                  </span>

                  Generate metadata
                </>
              )}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-4"
          >
            <p className="text-sm font-semibold text-red-950">
              Generation requires attention
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              {errorMessage}
            </p>
          </div>
        )}
      </section>

      <OpenGraphValidation
        issues={
          validationIssues
        }
        showEmptyState
      />

      <OpenGraphStatistics
        statistics={
          generationResult?.statistics ??
          null
        }
      />

      <OpenGraphResult
        resultHtml={
          resultHtml
        }
        generatedHtml={
          generationResult?.generatedHtml ??
          ""
        }
        onResultHtmlChange={
          handleResultHtmlChange
        }
        onClear={
          handleClearResult
        }
        disabled={isGenerating}
      />
    </div>
  );
}