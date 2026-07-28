"use client";

import {
  useState,
} from "react";

import RobotsTxtCrawlerGroupEditor from "./RobotsTxtCrawlerGroupEditor";
import RobotsTxtGlobalSettings from "./RobotsTxtGlobalSettings";
import RobotsTxtPresetSelector from "./RobotsTxtPresetSelector";
import RobotsTxtPreview from "./RobotsTxtPreview";
import RobotsTxtResult from "./RobotsTxtResult";
import RobotsTxtStatistics from "./RobotsTxtStatistics";
import RobotsTxtValidation from "./RobotsTxtValidation";

import {
  DEFAULT_ROBOTS_TXT_FORM_DATA,
  ROBOTS_TXT_MAX_CRAWLER_GROUPS,
  ROBOTS_TXT_SAMPLE_FORM_DATA,
  createDefaultRobotsTxtCrawlerGroup,
} from "@/lib/seo/robots-txt-generator-constants";

import {
  generateRobotsTxt,
  getRobotsTxtGenerationError,
} from "@/lib/seo/robots-txt-generator";

import {
  createRobotsTxtUniqueId,
  createRobotsTxtValidationIssues,
} from "@/lib/seo/robots-txt-generator-utils";

import type {
  RobotsTxtCrawlerGroup,
  RobotsTxtFormData,
  RobotsTxtGenerationResult,
  RobotsTxtGeneratorState,
  RobotsTxtGlobalSettings as RobotsTxtGlobalSettingsValue,
  RobotsTxtPreset,
  RobotsTxtToolStatus,
} from "@/lib/seo/robots-txt-generator-types";

function cloneRobotsTxtFormData(
  formData: RobotsTxtFormData,
): RobotsTxtFormData {
  return {
    crawlerGroups:
      formData.crawlerGroups.map(
        (group) => ({
          ...group,

          userAgents: [
            ...group.userAgents,
          ],

          rules:
            group.rules.map(
              (rule) => ({
                ...rule,
              }),
            ),
        }),
      ),

    globalSettings: {
      ...formData.globalSettings,

      sitemapUrls: [
        ...formData.globalSettings
          .sitemapUrls,
      ],
    },
  };
}

function createInitialGeneratorState(): RobotsTxtGeneratorState {
  return {
    formData:
      cloneRobotsTxtFormData(
        DEFAULT_ROBOTS_TXT_FORM_DATA,
      ),

    selectedPresetId:
      null,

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
  currentState: RobotsTxtGeneratorState,
): RobotsTxtGeneratorState {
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

function cloneCrawlerGroupWithNewIds(
  group: RobotsTxtCrawlerGroup,
): RobotsTxtCrawlerGroup {
  return {
    ...group,

    id:
      createRobotsTxtUniqueId(
        "crawler-group",
      ),

    name:
      `${group.name.trim() || "Crawler group"} copy`,

    userAgents: [
      ...group.userAgents,
    ],

    rules:
      group.rules.map(
        (rule) => ({
          ...rule,

          id:
            createRobotsTxtUniqueId(
              "rule",
            ),
        }),
      ),

    isExpanded:
      true,
  };
}

function GenerationStatus({
  status,
  errorMessage,
  generationResult,
}: {
  status: RobotsTxtToolStatus;
  errorMessage: string;
  generationResult: RobotsTxtGenerationResult | null;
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
        className="rounded-3xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="mt-1 inline-block h-7 w-7 shrink-0 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"
          />

          <div>
            <p className="font-semibold text-blue-950">
              Generating robots.txt
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              The crawler groups, rules,
              Sitemap URLs and global
              directives are being validated
              and converted into the final
              file.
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
              robots.txt could not be generated
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              {errorMessage ||
                "An unexpected generation error occurred."}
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
              robots.txt generated successfully
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              Generated{" "}
              {generationResult.statistics.generatedLineCount.toLocaleString()}{" "}
              lines with a configuration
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

export default function RobotsTxtGenerator() {
  const [
    generatorState,
    setGeneratorState,
  ] =
    useState<RobotsTxtGeneratorState>(
      createInitialGeneratorState,
    );

  const {
    formData,
    selectedPresetId,
    toolStatus,
    validationIssues,
    generationResult,
    resultText,
    errorMessage,
  } = generatorState;

  const isGenerating =
    toolStatus === "generating";

  const hasReachedGroupLimit =
    formData.crawlerGroups.length >=
    ROBOTS_TXT_MAX_CRAWLER_GROUPS;

  const hasAtLeastOneGroup =
    formData.crawlerGroups.length > 0;

  const handleFormDataChange = (
    nextFormData: RobotsTxtFormData,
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

  const handleGroupChange = (
    nextGroup: RobotsTxtCrawlerGroup,
  ) => {
    handleFormDataChange({
      ...formData,

      crawlerGroups:
        formData.crawlerGroups.map(
          (group) =>
            group.id === nextGroup.id
              ? nextGroup
              : group,
        ),
    });
  };

  const handleAddCrawlerGroup = () => {
    if (
      isGenerating ||
      hasReachedGroupLimit
    ) {
      return;
    }

    const nextGroup =
      createDefaultRobotsTxtCrawlerGroup(
        createRobotsTxtUniqueId(
          "crawler-group",
        ),
      );

    nextGroup.name =
      `Crawler group ${formData.crawlerGroups.length + 1}`;

    nextGroup.rules =
      nextGroup.rules.map(
        (rule) => ({
          ...rule,

          id:
            createRobotsTxtUniqueId(
              "rule",
            ),
        }),
      );

    handleFormDataChange({
      ...formData,

      crawlerGroups: [
        ...formData.crawlerGroups,
        nextGroup,
      ],
    });
  };

  const handleRemoveCrawlerGroup = (
    crawlerGroupId: string,
  ) => {
    if (
      isGenerating ||
      formData.crawlerGroups.length <= 1
    ) {
      return;
    }

    handleFormDataChange({
      ...formData,

      crawlerGroups:
        formData.crawlerGroups.filter(
          (group) =>
            group.id !==
            crawlerGroupId,
        ),
    });
  };

  const handleDuplicateCrawlerGroup = (
    crawlerGroupId: string,
  ) => {
    if (
      isGenerating ||
      hasReachedGroupLimit
    ) {
      return;
    }

    const sourceGroup =
      formData.crawlerGroups.find(
        (group) =>
          group.id === crawlerGroupId,
      );

    if (!sourceGroup) {
      return;
    }

    const sourceGroupIndex =
      formData.crawlerGroups.findIndex(
        (group) =>
          group.id === crawlerGroupId,
      );

    const duplicatedGroup =
      cloneCrawlerGroupWithNewIds(
        sourceGroup,
      );

    const nextCrawlerGroups = [
      ...formData.crawlerGroups,
    ];

    nextCrawlerGroups.splice(
      sourceGroupIndex + 1,
      0,
      duplicatedGroup,
    );

    handleFormDataChange({
      ...formData,

      crawlerGroups:
        nextCrawlerGroups,
    });
  };

  const handleGlobalSettingsChange = (
    nextSettings: RobotsTxtGlobalSettingsValue,
  ) => {
    handleFormDataChange({
      ...formData,

      globalSettings:
        nextSettings,
    });
  };

  const handlePresetSelect = (
    preset: RobotsTxtPreset,
  ) => {
    if (isGenerating) {
      return;
    }

    setGeneratorState(
      (currentState) => ({
        ...clearGeneratedState(
          currentState,
        ),

        formData:
          cloneRobotsTxtFormData(
            preset.values,
          ),

        selectedPresetId:
          preset.id,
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
        ...clearGeneratedState(
          currentState,
        ),

        formData:
          cloneRobotsTxtFormData(
            ROBOTS_TXT_SAMPLE_FORM_DATA,
          ),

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

  const handleValidateConfiguration = () => {
    if (isGenerating) {
      return;
    }

    const nextValidationIssues =
      createRobotsTxtValidationIssues(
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

  const handleGenerateRobotsTxt =
    async () => {
      if (
        isGenerating ||
        !hasAtLeastOneGroup
      ) {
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
          generateRobotsTxt(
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
              generationEngineResult.result.generatedText,

            errorMessage:
              "",
          }),
        );
      } catch (error) {
        const generationError =
          getRobotsTxtGenerationError(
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

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Robots.txt Generator
            </p>

            <h2 className="mt-1 text-lg font-semibold text-gray-950">
              Build a crawler configuration
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Create User-agent groups,
              Allow and Disallow rules,
              Crawl-delay directives,
              Sitemap URLs and optional
              comments.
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

      <RobotsTxtPresetSelector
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

      <section
        aria-labelledby="robots-crawler-groups-heading"
        className="rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Crawler configuration
            </p>

            <h2
              id="robots-crawler-groups-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Crawler groups
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Add separate groups when
              different crawlers require
              different Allow, Disallow or
              Crawl-delay directives.
            </p>
          </div>

          <button
            type="button"
            onClick={
              handleAddCrawlerGroup
            }
            disabled={
              isGenerating ||
              hasReachedGroupLimit
            }
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              +
            </span>

            Add crawler group
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {formData.crawlerGroups.map(
            (
              group,
              groupIndex,
            ) => (
              <RobotsTxtCrawlerGroupEditor
                key={group.id}
                group={group}
                groupNumber={
                  groupIndex + 1
                }
                onGroupChange={
                  handleGroupChange
                }
                onRemoveGroup={() => {
                  handleRemoveCrawlerGroup(
                    group.id,
                  );
                }}
                onDuplicateGroup={() => {
                  handleDuplicateCrawlerGroup(
                    group.id,
                  );
                }}
                canRemoveGroup={
                  formData.crawlerGroups
                    .length > 1
                }
                disabled={
                  isGenerating
                }
              />
            ),
          )}
        </div>

        {hasReachedGroupLimit && (
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            The maximum of{" "}
            {ROBOTS_TXT_MAX_CRAWLER_GROUPS}{" "}
            crawler groups has been reached.
          </p>
        )}
      </section>

      <RobotsTxtGlobalSettings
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

      <RobotsTxtPreview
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
              Analyse and create robots.txt
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Run validation separately or
              generate the final editable
              robots.txt file with
              configuration statistics.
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
                void handleGenerateRobotsTxt();
              }}
              disabled={
                isGenerating ||
                !hasAtLeastOneGroup
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                {isGenerating
                  ? "⏳"
                  : "⚙️"}
              </span>

              {isGenerating
                ? "Generating file"
                : "Generate robots.txt"}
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

      <RobotsTxtValidation
        issues={
          validationIssues
        }
        showEmptyState
      />

      <RobotsTxtStatistics
        statistics={
          generationResult?.statistics ??
          null
        }
      />

      <RobotsTxtResult
        key={
          generationResult?.generatedAt ??
          "empty-robots-result"
        }
        resultText={
          resultText
        }
        generatedText={
          generationResult?.generatedText ??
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