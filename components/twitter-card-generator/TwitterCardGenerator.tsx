"use client";

import {
  useState,
} from "react";

import TwitterCardAppFields from "./TwitterCardAppFields";
import TwitterCardBasicFields from "./TwitterCardBasicFields";
import TwitterCardImageFields from "./TwitterCardImageFields";
import TwitterCardPlayerFields from "./TwitterCardPlayerFields";
import TwitterCardPresetSelector from "./TwitterCardPresetSelector";
import TwitterCardPreview from "./TwitterCardPreview";
import TwitterCardResult from "./TwitterCardResult";
import TwitterCardStatistics from "./TwitterCardStatistics";
import TwitterCardValidation from "./TwitterCardValidation";

import {
  createDefaultTwitterCardFormData,
} from "@/lib/seo/twitter-card-generator-constants";

import {
  generateTwitterCardMetadata,
} from "@/lib/seo/twitter-card-generator";

import {
  cloneTwitterCardFormData,
  createTwitterCardValidationIssues,
  normalizeTwitterCardFormData,
} from "@/lib/seo/twitter-card-generator-utils";

import type {
  TwitterCardAppData,
  TwitterCardBasicData,
  TwitterCardFormData,
  TwitterCardGenerationResult,
  TwitterCardImageData,
  TwitterCardPlayerData,
  TwitterCardPreset,
  TwitterCardPresetId,
  TwitterCardToolStatus,
  TwitterCardValidationIssue,
} from "@/lib/seo/twitter-card-generator-types";

export default function TwitterCardGenerator() {
  const [
    formData,
    setFormData,
  ] =
    useState<TwitterCardFormData>(
      () =>
        createDefaultTwitterCardFormData(),
    );

  const [
    selectedPresetId,
    setSelectedPresetId,
  ] =
    useState<TwitterCardPresetId | null>(
      null,
    );

  const [
    toolStatus,
    setToolStatus,
  ] =
    useState<TwitterCardToolStatus>(
      "idle",
    );

  const [
    validationIssues,
    setValidationIssues,
  ] =
    useState<
      TwitterCardValidationIssue[]
    >([]);

  const [
    hasValidated,
    setHasValidated,
  ] =
    useState(false);

  const [
    generationResult,
    setGenerationResult,
  ] =
    useState<TwitterCardGenerationResult | null>(
      null,
    );

  const [
    resultHtml,
    setResultHtml,
  ] =
    useState("");

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState("");

  const isGenerating =
    toolStatus === "generating";

  const resetGeneratedOutput = () => {
    setToolStatus("idle");
    setValidationIssues([]);
    setHasValidated(false);
    setGenerationResult(null);
    setResultHtml("");
    setErrorMessage("");
  };

  const updateFormData = (
    value: TwitterCardFormData,
  ) => {
    setFormData(value);
    setSelectedPresetId(null);
    resetGeneratedOutput();
  };

  const handleBasicDataChange = (
    basicData: TwitterCardBasicData,
  ) => {
    updateFormData({
      ...formData,
      basic: basicData,
    });
  };

  const handleImageDataChange = (
    imageData: TwitterCardImageData,
  ) => {
    updateFormData({
      ...formData,
      image: imageData,
    });
  };

  const handleAppDataChange = (
    appData: TwitterCardAppData,
  ) => {
    updateFormData({
      ...formData,
      app: appData,
    });
  };

  const handlePlayerDataChange = (
    playerData: TwitterCardPlayerData,
  ) => {
    updateFormData({
      ...formData,
      player: playerData,
    });
  };

  const handlePresetSelect = (
    preset: TwitterCardPreset,
  ) => {
    setFormData(
      cloneTwitterCardFormData(
        preset.values,
      ),
    );

    setSelectedPresetId(
      preset.id,
    );

    resetGeneratedOutput();
  };

  const handleClearPreset = () => {
    setSelectedPresetId(null);
  };

  const handleValidate = () => {
    const normalizedFormData =
      normalizeTwitterCardFormData(
        formData,
      );

    const issues =
      createTwitterCardValidationIssues(
        normalizedFormData,
      );

    setFormData(
      normalizedFormData,
    );

    setValidationIssues(
      issues,
    );

    setHasValidated(true);
    setGenerationResult(null);
    setResultHtml("");
    setErrorMessage("");

    const hasBlockingErrors =
      issues.some(
        (issue) =>
          issue.severity ===
          "error",
      );

    setToolStatus(
      hasBlockingErrors
        ? "error"
        : "success",
    );
  };

  const handleGenerate = () => {
    setToolStatus(
      "generating",
    );

    setErrorMessage("");

    const response =
      generateTwitterCardMetadata(
        formData,
      );

    setHasValidated(true);

    if (!response.success) {
      setToolStatus("error");

      setValidationIssues(
        response.validationIssues,
      );

      setGenerationResult(null);
      setResultHtml("");

      setErrorMessage(
        [
          response.error.message,
          response.error.details,
        ]
          .filter(Boolean)
          .join(" "),
      );

      return;
    }

    setFormData(
      response.result
        .normalizedFormData,
    );

    setValidationIssues(
      response.result
        .validationIssues,
    );

    setGenerationResult(
      response.result,
    );

    setResultHtml(
      response.result
        .generatedHtml,
    );

    setToolStatus("success");
  };

  const handleClearResult = () => {
    setResultHtml("");
  };

  const handleReset = () => {
    setFormData(
      createDefaultTwitterCardFormData(),
    );

    setSelectedPresetId(null);
    setToolStatus("idle");
    setValidationIssues([]);
    setHasValidated(false);
    setGenerationResult(null);
    setResultHtml("");
    setErrorMessage("");
  };

  return (
    <section className="bg-gray-50 py-10 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                SEO Tools
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Twitter Card Generator
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-600 sm:text-base">
                Create, validate and preview Twitter
                Card metadata for summary, large-image,
                application and embedded player cards.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex min-h-10 items-center rounded-full border px-4 py-2 text-sm font-semibold ${
                  toolStatus ===
                  "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : toolStatus ===
                        "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : toolStatus ===
                          "generating"
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-gray-50 text-gray-600"
                }`}
              >
                {toolStatus ===
                "success"
                  ? "Ready"
                  : toolStatus ===
                      "error"
                    ? "Needs attention"
                    : toolStatus ===
                        "generating"
                      ? "Generating..."
                      : "Not generated"}
              </span>

              <button
                type="button"
                onClick={handleReset}
                disabled={isGenerating}
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reset all
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <TwitterCardPresetSelector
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
        </div>

        <div className="mt-8 grid items-start gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
          <div className="space-y-8">
            <TwitterCardBasicFields
              basicData={
                formData.basic
              }
              onBasicDataChange={
                handleBasicDataChange
              }
              disabled={
                isGenerating
              }
            />

            <TwitterCardImageFields
              cardType={
                formData.basic
                  .cardType
              }
              imageData={
                formData.image
              }
              onImageDataChange={
                handleImageDataChange
              }
              disabled={
                isGenerating
              }
            />

            <TwitterCardAppFields
              cardType={
                formData.basic
                  .cardType
              }
              appData={
                formData.app
              }
              onAppDataChange={
                handleAppDataChange
              }
              disabled={
                isGenerating
              }
            />

            <TwitterCardPlayerFields
              cardType={
                formData.basic
                  .cardType
              }
              playerData={
                formData.player
              }
              onPlayerDataChange={
                handlePlayerDataChange
              }
              disabled={
                isGenerating
              }
            />

            <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Generate metadata
                </p>

                <h2 className="mt-1 text-lg font-semibold text-gray-950">
                  Validate and generate tags
                </h2>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Validate the current fields or
                  generate the complete Twitter Card
                  metadata immediately.
                </p>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
                >
                  <p className="font-semibold text-red-950">
                    Generation failed
                  </p>

                  <p className="mt-1">
                    {errorMessage}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={
                    handleValidate
                  }
                  disabled={
                    isGenerating
                  }
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Validate fields
                </button>

                <button
                  type="button"
                  onClick={
                    handleGenerate
                  }
                  disabled={
                    isGenerating
                  }
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  {isGenerating
                    ? "Generating..."
                    : "Generate Twitter Card"}
                </button>
              </div>
            </div>

            <TwitterCardValidation
              validationIssues={
                validationIssues
              }
              hasValidated={
                hasValidated
              }
              disabled={
                isGenerating
              }
            />

            <TwitterCardStatistics
              statistics={
                generationResult?.statistics ??
                null
              }
              cardType={
                formData.basic
                  .cardType
              }
              disabled={
                isGenerating
              }
            />

            <TwitterCardResult
              resultHtml={
                resultHtml
              }
              generatedHtml={
                generationResult?.generatedHtml ??
                ""
              }
              onResultHtmlChange={
                setResultHtml
              }
              onClear={
                handleClearResult
              }
              disabled={
                isGenerating
              }
            />
          </div>

          <div className="xl:sticky xl:top-24">
            <TwitterCardPreview
              formData={
                formData
              }
              disabled={
                isGenerating
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}