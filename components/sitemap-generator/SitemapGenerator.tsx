"use client";

import {
  useState,
} from "react";

import SitemapBulkInput from "./SitemapBulkInput";
import SitemapPresetSelector from "./SitemapPresetSelector";
import SitemapPreview from "./SitemapPreview";
import SitemapResult from "./SitemapResult";
import SitemapSettings from "./SitemapSettings";
import SitemapStatistics from "./SitemapStatistics";
import SitemapUrlEditor from "./SitemapUrlEditor";
import SitemapValidation from "./SitemapValidation";

import {
  DEFAULT_SITEMAP_FORM_DATA,
  SITEMAP_MAX_URL_ENTRIES,
  SITEMAP_SAMPLE_FORM_DATA,
  createDefaultSitemapUrlEntry,
} from "@/lib/seo/sitemap-generator-constants";

import {
  generateSitemap,
  getSitemapGenerationError,
} from "@/lib/seo/sitemap-generator";

import {
  cloneSitemapFormData,
  createSitemapBulkImportResult,
  createSitemapUniqueId,
  createSitemapValidationIssues,
} from "@/lib/seo/sitemap-generator-utils";

import type {
  SitemapFormData,
  SitemapGenerationResult,
  SitemapGeneratorState,
  SitemapGlobalSettings,
  SitemapPreset,
  SitemapToolStatus,
  SitemapUrlEntry,
} from "@/lib/seo/sitemap-generator-types";

function createInitialSitemapGeneratorState(): SitemapGeneratorState {
  return {
    formData:
      cloneSitemapFormData(
        DEFAULT_SITEMAP_FORM_DATA,
      ),

    selectedPresetId:
      null,

    toolStatus:
      "idle",

    validationIssues:
      [],

    generationResult:
      null,

    resultXml:
      "",

    errorMessage:
      "",

    lastBulkImportResult:
      null,
  };
}

function clearGeneratedSitemapState(
  currentState: SitemapGeneratorState,
): SitemapGeneratorState {
  return {
    ...currentState,

    toolStatus:
      "idle",

    validationIssues:
      [],

    generationResult:
      null,

    resultXml:
      "",

    errorMessage:
      "",
  };
}

function cloneSitemapEntryWithNewId(
  entry: SitemapUrlEntry,
): SitemapUrlEntry {
  return {
    ...entry,

    id:
      createSitemapUniqueId(
        "sitemap-url",
      ),

    note:
      entry.note.trim()
        ? `${entry.note.trim()} copy`
        : "",
  };
}

function GenerationStatus({
  status,
  errorMessage,
  generationResult,
}: {
  status: SitemapToolStatus;
  errorMessage: string;
  generationResult: SitemapGenerationResult | null;
}) {
  if (
    status === "idle" &&
    !errorMessage
  ) {
    return null;
  }

  if (
    status === "generating"
  ) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-3xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="mt-1 inline-block h-7 w-7 shrink-0 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"
          />

          <div>
            <p className="font-semibold text-blue-950">
              Generating Sitemap XML
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              URL entries, metadata,
              duplicate values and hostname
              consistency are being validated
              before the final XML is created.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    status === "error" ||
    errorMessage
  ) {
    return (
      <div
        role="alert"
        className="rounded-3xl border border-red-200 bg-red-50 p-5 shadow-sm sm:p-6"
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
              Sitemap XML could not be generated
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              {errorMessage ||
                "An unexpected Sitemap generation error occurred."}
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
        className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm sm:p-6"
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
              Sitemap XML generated successfully
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              Generated{" "}
              {generationResult.statistics.uniqueUrlCount.toLocaleString()}{" "}
              unique URLs across{" "}
              {generationResult.statistics.generatedLineCount.toLocaleString()}{" "}
              XML lines with a configuration
              score of{" "}
              {generationResult.statistics.configurationScore.toLocaleString()}
              /100.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function SitemapGenerator() {
  const [
    generatorState,
    setGeneratorState,
  ] =
    useState<SitemapGeneratorState>(
      createInitialSitemapGeneratorState,
    );

  const {
    formData,
    selectedPresetId,
    toolStatus,
    validationIssues,
    generationResult,
    resultXml,
    errorMessage,
    lastBulkImportResult,
  } = generatorState;

  const isGenerating =
    toolStatus === "generating";

  const hasReachedUrlLimit =
    formData.urlEntries.length >=
    SITEMAP_MAX_URL_ENTRIES;

  const hasAtLeastOneEntry =
    formData.urlEntries.length > 0;

  const handleFormDataChange = (
    nextFormData: SitemapFormData,
    options?: {
      preserveBulkImportResult?: boolean;
      preservePresetSelection?: boolean;
    },
  ) => {
    setGeneratorState(
      (currentState) => ({
        ...clearGeneratedSitemapState(
          currentState,
        ),

        formData:
          nextFormData,

        selectedPresetId:
          options?.preservePresetSelection
            ? currentState.selectedPresetId
            : null,

        lastBulkImportResult:
          options?.preserveBulkImportResult
            ? currentState.lastBulkImportResult
            : null,
      }),
    );
  };

  const handleEntryChange = (
    nextEntry: SitemapUrlEntry,
  ) => {
    handleFormDataChange(
      {
        ...formData,

        urlEntries:
          formData.urlEntries.map(
            (entry) =>
              entry.id === nextEntry.id
                ? nextEntry
                : entry,
          ),
      },
      {
        preservePresetSelection:
          true,
      },
    );
  };

  const handleAddUrlEntry = () => {
    if (
      isGenerating ||
      hasReachedUrlLimit
    ) {
      return;
    }

    const nextEntry =
      createDefaultSitemapUrlEntry(
        createSitemapUniqueId(
          "sitemap-url",
        ),
      );

    handleFormDataChange(
      {
        ...formData,

        urlEntries: [
          ...formData.urlEntries,
          nextEntry,
        ],
      },
      {
        preservePresetSelection:
          true,
      },
    );
  };

  const handleRemoveUrlEntry = (
    entryId: string,
  ) => {
    if (
      isGenerating ||
      formData.urlEntries.length <= 1
    ) {
      return;
    }

    handleFormDataChange(
      {
        ...formData,

        urlEntries:
          formData.urlEntries.filter(
            (entry) =>
              entry.id !== entryId,
          ),
      },
      {
        preservePresetSelection:
          true,
      },
    );
  };

  const handleDuplicateUrlEntry = (
    entryId: string,
  ) => {
    if (
      isGenerating ||
      hasReachedUrlLimit
    ) {
      return;
    }

    const sourceEntry =
      formData.urlEntries.find(
        (entry) =>
          entry.id === entryId,
      );

    if (!sourceEntry) {
      return;
    }

    const sourceIndex =
      formData.urlEntries.findIndex(
        (entry) =>
          entry.id === entryId,
      );

    const duplicatedEntry =
      cloneSitemapEntryWithNewId(
        sourceEntry,
      );

    const nextEntries = [
      ...formData.urlEntries,
    ];

    nextEntries.splice(
      sourceIndex + 1,
      0,
      duplicatedEntry,
    );

    handleFormDataChange(
      {
        ...formData,

        urlEntries:
          nextEntries,
      },
      {
        preservePresetSelection:
          true,
      },
    );
  };

  const handleGlobalSettingsChange = (
    nextSettings: SitemapGlobalSettings,
  ) => {
    handleFormDataChange(
      {
        ...formData,

        globalSettings:
          nextSettings,
      },
      {
        preservePresetSelection:
          true,
      },
    );
  };

  const handleBulkInputChange = (
    value: string,
  ) => {
    handleFormDataChange(
      {
        ...formData,

        bulkInput:
          value,
      },
      {
        preserveBulkImportResult:
          true,

        preservePresetSelection:
          true,
      },
    );
  };

  const handleClearBulkInput = () => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      (currentState) => ({
        ...clearGeneratedSitemapState(
          currentState,
        ),

        formData: {
          ...currentState.formData,

          bulkInput:
            "",
        },

        selectedPresetId:
          currentState.selectedPresetId,

        lastBulkImportResult:
          null,
      }),
    );
  };

  const handleImportBulkUrls = () => {
    if (
      isGenerating ||
      !formData.bulkInput.trim() ||
      hasReachedUrlLimit
    ) {
      return;
    }

    const importResult =
      createSitemapBulkImportResult(
        formData.bulkInput,
        formData.urlEntries,
        formData.globalSettings,
      );

    const remainingCapacity =
      Math.max(
        0,
        SITEMAP_MAX_URL_ENTRIES -
          formData.urlEntries.length,
      );

    const acceptedEntries =
      importResult.importedEntries.slice(
        0,
        remainingCapacity,
      );

    const entriesExcludedByCapacity =
      importResult.importedEntries.slice(
        remainingCapacity,
      );

    const finalImportResult = {
      ...importResult,

      acceptedUrlCount:
        acceptedEntries.length,

      rejectedUrlCount:
        importResult.rejectedUrlCount +
        entriesExcludedByCapacity.length,

      importedEntries:
        acceptedEntries,

      rejectedValues: [
        ...importResult.rejectedValues,

        ...entriesExcludedByCapacity.map(
          (entry) =>
            entry.url,
        ),
      ],
    };

    setGeneratorState(
      (currentState) => ({
        ...clearGeneratedSitemapState(
          currentState,
        ),

        formData: {
          ...currentState.formData,

          urlEntries: [
            ...currentState.formData.urlEntries,
            ...acceptedEntries,
          ],

          bulkInput:
            "",
        },

        selectedPresetId:
          currentState.selectedPresetId,

        lastBulkImportResult:
          finalImportResult,
      }),
    );
  };

  const handlePresetSelect = (
    preset: SitemapPreset,
  ) => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      (currentState) => ({
        ...clearGeneratedSitemapState(
          currentState,
        ),

        formData:
          cloneSitemapFormData(
            preset.values,
          ),

        selectedPresetId:
          preset.id,

        lastBulkImportResult:
          null,
      }),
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

  const handleUseSampleData = () => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      (currentState) => ({
        ...clearGeneratedSitemapState(
          currentState,
        ),

        formData:
          cloneSitemapFormData(
            SITEMAP_SAMPLE_FORM_DATA,
          ),

        selectedPresetId:
          null,

        lastBulkImportResult:
          null,
      }),
    );
  };

  const handleResetTool = () => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      createInitialSitemapGeneratorState(),
    );
  };

  const handleValidateConfiguration = () => {
    if (isGenerating) {
      return;
    }

    const nextValidationIssues =
      createSitemapValidationIssues(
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

  const handleGenerateSitemap =
    async () => {
      if (
        isGenerating ||
        !hasAtLeastOneEntry
      ) {
        return;
      }

      setGeneratorState(
        (currentState) => ({
          ...currentState,

          toolStatus:
            "generating",

          validationIssues:
            [],

          generationResult:
            null,

          resultXml:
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
          generateSitemap(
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

              resultXml:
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

            resultXml:
              generationEngineResult.result.generatedXml,

            errorMessage:
              "",
          }),
        );
      } catch (error) {
        const generationError =
          getSitemapGenerationError(
            error,
          );

        setGeneratorState(
          (currentState) => ({
            ...currentState,

            toolStatus:
              "error",

            generationResult:
              null,

            resultXml:
              "",

            errorMessage:
              generationError.details ||
              generationError.message,
          }),
        );
      }
    };

  const handleResultXmlChange = (
    value: string,
  ) => {
    setGeneratorState(
      (currentState) => ({
        ...currentState,

        resultXml:
          value,
      }),
    );
  };

  const handleClearResult = () => {
    setGeneratorState(
      (currentState) => ({
        ...currentState,

        resultXml:
          "",
      }),
    );
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Sitemap Generator
            </p>

            <h2 className="mt-1 text-lg font-semibold text-gray-950">
              Build a website XML Sitemap
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Add canonical URLs, optional
              metadata, bulk imports and global
              settings before validating and
              exporting sitemap.xml.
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

      <SitemapPresetSelector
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

      <SitemapBulkInput
        bulkInput={
          formData.bulkInput
        }
        currentUrlCount={
          formData.urlEntries.length
        }
        onBulkInputChange={
          handleBulkInputChange
        }
        onImport={
          handleImportBulkUrls
        }
        onClear={
          handleClearBulkInput
        }
        lastImportResult={
          lastBulkImportResult
        }
        disabled={
          isGenerating
        }
      />

      <section
        aria-labelledby="sitemap-url-entries-heading"
        className="rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Sitemap pages
            </p>

            <h2
              id="sitemap-url-entries-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              URL entries
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Configure each canonical URL,
              last-modified date, change
              frequency, priority and internal
              note.
            </p>
          </div>

          <button
            type="button"
            onClick={
              handleAddUrlEntry
            }
            disabled={
              isGenerating ||
              hasReachedUrlLimit
            }
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              +
            </span>

            Add URL entry
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {formData.urlEntries.map(
            (
              entry,
              entryIndex,
            ) => (
              <SitemapUrlEditor
                key={entry.id}
                entry={entry}
                entryNumber={
                  entryIndex + 1
                }
                onEntryChange={
                  handleEntryChange
                }
                onRemove={() => {
                  handleRemoveUrlEntry(
                    entry.id,
                  );
                }}
                onDuplicate={() => {
                  handleDuplicateUrlEntry(
                    entry.id,
                  );
                }}
                canRemove={
                  formData.urlEntries.length >
                  1
                }
                disabled={
                  isGenerating
                }
              />
            ),
          )}
        </div>

        {hasReachedUrlLimit && (
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            The maximum of{" "}
            {SITEMAP_MAX_URL_ENTRIES.toLocaleString()}{" "}
            URL entries has been reached.
          </p>
        )}
      </section>

      <SitemapSettings
        settings={
          formData.globalSettings
        }
        onSettingsChange={
          handleGlobalSettingsChange
        }
        disabled={
          isGenerating
        }
      />

      <SitemapPreview
        formData={
          formData
        }
        disabled={
          isGenerating
        }
      />

      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Validate and generate
            </p>

            <h2 className="mt-1 text-lg font-semibold text-gray-950">
              Analyse and create sitemap.xml
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Run validation separately or
              create the final editable XML
              document with URL and metadata
              statistics.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={
                handleValidateConfiguration
              }
              disabled={
                isGenerating
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                🔎
              </span>

              Validate configuration
            </button>

            <button
              type="button"
              onClick={() => {
                void handleGenerateSitemap();
              }}
              disabled={
                isGenerating ||
                !hasAtLeastOneEntry
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                {isGenerating
                  ? "⏳"
                  : "⚙️"}
              </span>

              {isGenerating
                ? "Generating XML"
                : "Generate Sitemap"}
            </button>
          </div>
        </div>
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

      <SitemapValidation
        issues={
          validationIssues
        }
        showEmptyState
      />

      <SitemapStatistics
        statistics={
          generationResult?.statistics ??
          null
        }
      />

      <SitemapResult
        key={
          generationResult?.generatedAt ??
          "empty-sitemap-result"
        }
        resultXml={
          resultXml
        }
        generatedXml={
          generationResult?.generatedXml ??
          ""
        }
        onResultXmlChange={
          handleResultXmlChange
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