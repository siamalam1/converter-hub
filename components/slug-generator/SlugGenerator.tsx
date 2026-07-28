"use client";

import {
  useState,
} from "react";

import SlugHistory from "./SlugHistory";
import SlugInput from "./SlugInput";
import SlugOptions from "./SlugOptions";
import SlugPreview from "./SlugPreview";
import SlugStatistics from "./SlugStatistics";

import {
  createDefaultSlugFormData,
  createDefaultSlugOptions,
} from "@/lib/seo/slug-generator-constants";

import {
  addSlugHistoryItem,
  createSlug,
  createSlugHistoryItem,
  generateSlug,
} from "@/lib/seo/slug-generator";

import type {
  SlugFormData,
  SlugGenerationResult,
  SlugHistoryItem,
  SlugOptions as SlugOptionsData,
  SlugToolStatus,
} from "@/lib/seo/slug-generator-types";

export default function SlugGenerator() {
  const [
    formData,
    setFormData,
  ] =
    useState<SlugFormData>(
      () =>
        createDefaultSlugFormData(),
    );

  const [
    generationResult,
    setGenerationResult,
  ] =
    useState<SlugGenerationResult | null>(
      null,
    );

  const [
    outputSlug,
    setOutputSlug,
  ] =
    useState("");

  const [
    history,
    setHistory,
  ] =
    useState<SlugHistoryItem[]>(
      [],
    );

  const [
    status,
    setStatus,
  ] =
    useState<SlugToolStatus>(
      "idle",
    );

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState("");

  const createLiveSlug = (
    input: string,
    options: SlugOptionsData,
  ): string => {
    if (!input.trim()) {
      return "";
    }

    try {
      return createSlug(
        input,
        options,
      );
    } catch {
      return "";
    }
  };

  const resetResultState = () => {
    setGenerationResult(null);
    setStatus("idle");
    setErrorMessage("");
  };

  const handleInputChange = (
    value: string,
  ) => {
    const nextFormData: SlugFormData =
      {
        ...formData,
        input: value,
      };

    setFormData(
      nextFormData,
    );

    setOutputSlug(
      createLiveSlug(
        value,
        nextFormData.options,
      ),
    );

    resetResultState();
  };

  const handleInputClear = () => {
    setFormData({
      ...formData,
      input: "",
    });

    setOutputSlug("");
    resetResultState();
  };

  const handleOptionsChange = (
    options: SlugOptionsData,
  ) => {
    const nextFormData: SlugFormData =
      {
        ...formData,
        options,
      };

    setFormData(
      nextFormData,
    );

    setOutputSlug(
      createLiveSlug(
        nextFormData.input,
        options,
      ),
    );

    resetResultState();
  };

  const handleOptionsReset = () => {
    const options =
      createDefaultSlugOptions();

    const nextFormData: SlugFormData =
      {
        ...formData,
        options,
      };

    setFormData(
      nextFormData,
    );

    setOutputSlug(
      createLiveSlug(
        nextFormData.input,
        options,
      ),
    );

    resetResultState();
  };

  const handleGenerate = () => {
    const response =
      generateSlug(
        formData,
      );

    if (!response.success) {
      setGenerationResult(null);
      setStatus("error");

      setErrorMessage(
        response.error.message,
      );

      return;
    }

    setGenerationResult(
      response.result,
    );

    setOutputSlug(
      response.result.slug,
    );

    setStatus("success");
    setErrorMessage("");

    const historyItem =
      createSlugHistoryItem(
        response.result,
        formData.options
          .separator,
      );

    setHistory(
      (currentHistory) =>
        addSlugHistoryItem(
          currentHistory,
          historyItem,
        ),
    );
  };

  const handleOutputSlugChange = (
    value: string,
  ) => {
    setOutputSlug(value);
    setGenerationResult(null);
    setStatus("idle");
    setErrorMessage("");
  };

  const handleOutputClear = () => {
    setOutputSlug("");
    setGenerationResult(null);
    setStatus("idle");
    setErrorMessage("");
  };

  const handleUseHistoryItem = (
    item: SlugHistoryItem,
  ) => {
    const nextOptions: SlugOptionsData =
      {
        ...formData.options,

        separator:
          item.separator,
      };

    setFormData({
      input:
        item.input,

      options:
        nextOptions,
    });

    setOutputSlug(
      item.slug,
    );

    setGenerationResult(null);
    setStatus("success");
    setErrorMessage("");
  };

  const handleRemoveHistoryItem = (
    id: string,
  ) => {
    setHistory(
      (currentHistory) =>
        currentHistory.filter(
          (item) =>
            item.id !== id,
        ),
    );
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleResetAll = () => {
    setFormData(
      createDefaultSlugFormData(),
    );

    setGenerationResult(null);
    setOutputSlug("");
    setStatus("idle");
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
                Slug Generator
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-600 sm:text-base">
                Convert titles, phrases and page names
                into clean, readable and customizable
                URL slugs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex min-h-10 items-center rounded-full border px-4 py-2 text-sm font-semibold ${
                  status === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : status === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-gray-200 bg-gray-50 text-gray-600"
                }`}
              >
                {status === "success"
                  ? "Slug ready"
                  : status === "error"
                    ? "Needs attention"
                    : outputSlug
                      ? "Live preview"
                      : "Waiting for input"}
              </span>

              <button
                type="button"
                onClick={
                  handleResetAll
                }
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
              >
                Reset all
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid items-start gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
          <div className="space-y-8">
            <SlugInput
              value={
                formData.input
              }
              onChange={
                handleInputChange
              }
              onClear={
                handleInputClear
              }
            />

            <SlugOptions
              options={
                formData.options
              }
              onOptionsChange={
                handleOptionsChange
              }
              onReset={
                handleOptionsReset
              }
            />

            <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Create output
                </p>

                <h2 className="mt-1 text-lg font-semibold text-gray-950">
                  Generate final slug
                </h2>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Generate the final result, calculate
                  statistics and add it to the current
                  session history.
                </p>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
                >
                  <p className="font-semibold text-red-950">
                    Slug could not be generated
                  </p>

                  <p className="mt-1">
                    {errorMessage}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={
                  handleGenerate
                }
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Generate slug
              </button>
            </div>

            <SlugStatistics
              statistics={
                generationResult?.statistics ??
                null
              }
            />

            <SlugHistory
              history={history}
              onUse={
                handleUseHistoryItem
              }
              onRemove={
                handleRemoveHistoryItem
              }
              onClear={
                handleClearHistory
              }
            />
          </div>

          <div className="xl:sticky xl:top-24">
            <SlugPreview
              slug={
                outputSlug
              }
              separator={
                formData.options
                  .separator
              }
              onSlugChange={
                handleOutputSlugChange
              }
              onClear={
                handleOutputClear
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}