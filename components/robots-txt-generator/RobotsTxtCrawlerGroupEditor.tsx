"use client";

import {
  useState,
} from "react";

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import RobotsTxtRuleEditor from "./RobotsTxtRuleEditor";

import {
  ROBOTS_TXT_COMMON_USER_AGENTS,
  ROBOTS_TXT_CRAWL_DELAY_OPTIONS,
  ROBOTS_TXT_MAX_RULES_PER_GROUP,
  ROBOTS_TXT_MAX_USER_AGENTS_PER_GROUP,
  ROBOTS_TXT_MAX_USER_AGENT_LENGTH,
  createDefaultRobotsTxtRule,
} from "@/lib/seo/robots-txt-generator-constants";

import {
  createRobotsTxtUniqueId,
} from "@/lib/seo/robots-txt-generator-utils";

import type {
  RobotsTxtCrawlerGroup,
  RobotsTxtCrawlerGroupSummary,
  RobotsTxtRule,
} from "@/lib/seo/robots-txt-generator-types";

type RobotsTxtCrawlerGroupEditorProps = {
  group: RobotsTxtCrawlerGroup;
  groupNumber: number;

  onGroupChange: (
    nextGroup: RobotsTxtCrawlerGroup,
  ) => void;

  onRemoveGroup: () => void;
  onDuplicateGroup: () => void;

  canRemoveGroup?: boolean;
  disabled?: boolean;
};

function getCrawlerGroupSummary(
  group: RobotsTxtCrawlerGroup,
): RobotsTxtCrawlerGroupSummary {
  const allowRuleCount =
    group.rules.filter(
      (rule) =>
        rule.type === "allow" &&
        rule.path.trim().length > 0,
    ).length;

  const disallowRuleCount =
    group.rules.filter(
      (rule) =>
        rule.type === "disallow" &&
        rule.path.trim().length > 0,
    ).length;

  return {
    userAgentCount:
      group.userAgents.filter(
        (userAgent) =>
          userAgent.trim().length > 0,
      ).length,

    ruleCount:
      allowRuleCount +
      disallowRuleCount,

    allowRuleCount,

    disallowRuleCount,

    hasCrawlDelay:
      group.crawlDelay.trim().length > 0,
  };
}

function createUniqueRule(): RobotsTxtRule {
  return createDefaultRobotsTxtRule(
    createRobotsTxtUniqueId(
      "rule",
    ),
  );
}

export default function RobotsTxtCrawlerGroupEditor({
  group,
  groupNumber,
  onGroupChange,
  onRemoveGroup,
  onDuplicateGroup,
  canRemoveGroup = true,
  disabled = false,
}: RobotsTxtCrawlerGroupEditorProps) {
  const [
    customUserAgent,
    setCustomUserAgent,
  ] = useState("");

  const summary =
    getCrawlerGroupSummary(
      group,
    );

  const hasReachedUserAgentLimit =
    group.userAgents.length >=
    ROBOTS_TXT_MAX_USER_AGENTS_PER_GROUP;

  const hasReachedRuleLimit =
    group.rules.length >=
    ROBOTS_TXT_MAX_RULES_PER_GROUP;

  const groupNameInputId =
    `robots-group-name-${group.id}`;

  const commonCrawlerSelectId =
    `robots-common-crawler-${group.id}`;

  const customCrawlerInputId =
    `robots-custom-crawler-${group.id}`;

  const crawlDelaySelectId =
    `robots-crawl-delay-${group.id}`;

  const handleGroupNameChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    onGroupChange({
      ...group,
      name:
        event.target.value,
    });
  };

  const handleToggleExpanded = () => {
    if (disabled) {
      return;
    }

    onGroupChange({
      ...group,
      isExpanded:
        !group.isExpanded,
    });
  };

  const addUserAgent = (
    userAgent: string,
  ) => {
    const normalizedUserAgent =
      userAgent.trim();

    if (
      normalizedUserAgent.length === 0 ||
      hasReachedUserAgentLimit
    ) {
      return;
    }

    const alreadyExists =
      group.userAgents.some(
        (existingUserAgent) =>
          existingUserAgent
            .trim()
            .toLocaleLowerCase() ===
          normalizedUserAgent.toLocaleLowerCase(),
      );

    if (alreadyExists) {
      return;
    }

    onGroupChange({
      ...group,
      userAgents: [
        ...group.userAgents,
        normalizedUserAgent,
      ],
    });
  };

  const handleCommonCrawlerChange = (
    event: ChangeEvent<HTMLSelectElement>,
  ) => {
    const selectedValue =
      event.target.value;

    if (
      selectedValue.length === 0
    ) {
      return;
    }

    addUserAgent(
      selectedValue,
    );

    event.target.value =
      "";
  };

  const handleCustomUserAgentChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setCustomUserAgent(
      event.target.value,
    );
  };

  const handleAddCustomUserAgent = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (disabled) {
      return;
    }

    addUserAgent(
      customUserAgent,
    );

    setCustomUserAgent("");
  };

  const handleRemoveUserAgent = (
    userAgentIndex: number,
  ) => {
    if (disabled) {
      return;
    }

    onGroupChange({
      ...group,
      userAgents:
        group.userAgents.filter(
          (_, index) =>
            index !== userAgentIndex,
        ),
    });
  };

  const handleRuleChange = (
    nextRule: RobotsTxtRule,
  ) => {
    onGroupChange({
      ...group,
      rules:
        group.rules.map(
          (rule) =>
            rule.id === nextRule.id
              ? nextRule
              : rule,
        ),
    });
  };

  const handleAddRule = () => {
    if (
      disabled ||
      hasReachedRuleLimit
    ) {
      return;
    }

    onGroupChange({
      ...group,
      rules: [
        ...group.rules,
        createUniqueRule(),
      ],
    });
  };

  const handleRemoveRule = (
    ruleId: string,
  ) => {
    if (disabled) {
      return;
    }

    onGroupChange({
      ...group,
      rules:
        group.rules.filter(
          (rule) =>
            rule.id !== ruleId,
        ),
    });
  };

  const handleCrawlDelayChange = (
    event: ChangeEvent<HTMLSelectElement>,
  ) => {
    onGroupChange({
      ...group,
      crawlDelay:
        event.target.value,
    });
  };

  return (
    <article className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      <header className="border-b border-gray-200 bg-gray-50 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-sm">
              {groupNumber}
            </span>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Crawler group
              </p>

              <h3 className="mt-1 break-words text-lg font-semibold text-gray-950">
                {group.name.trim() ||
                  `Crawler group ${groupNumber}`}
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                {summary.userAgentCount}{" "}
                user-agent
                {summary.userAgentCount === 1
                  ? ""
                  : "s"}
                , {summary.ruleCount} active{" "}
                rule
                {summary.ruleCount === 1
                  ? ""
                  : "s"}
                .
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={
                handleToggleExpanded
              }
              disabled={disabled}
              aria-expanded={
                group.isExpanded
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                {group.isExpanded
                  ? "▲"
                  : "▼"}
              </span>

              {group.isExpanded
                ? "Collapse"
                : "Expand"}
            </button>

            <button
              type="button"
              onClick={
                onDuplicateGroup
              }
              disabled={disabled}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                📄
              </span>

              Duplicate
            </button>

            <button
              type="button"
              onClick={
                onRemoveGroup
              }
              disabled={
                disabled ||
                !canRemoveGroup
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                🗑️
              </span>

              Remove group
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800">
            {summary.userAgentCount} crawlers
          </span>

          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
            {summary.allowRuleCount} allow
          </span>

          <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-800">
            {summary.disallowRuleCount} disallow
          </span>

          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
            {summary.hasCrawlDelay
              ? `${group.crawlDelay}s delay`
              : "No crawl delay"}
          </span>
        </div>
      </header>

      {group.isExpanded && (
        <div className="space-y-6 p-5 sm:p-6">
          <section
            aria-labelledby={`robots-group-settings-${group.id}`}
          >
            <h4
              id={`robots-group-settings-${group.id}`}
              className="text-base font-semibold text-gray-950"
            >
              Group settings
            </h4>

            <div className="mt-4 grid gap-5 lg:grid-cols-2">
              <div>
                <label
                  htmlFor={groupNameInputId}
                  className="text-sm font-semibold text-gray-900"
                >
                  Group name
                </label>

                <input
                  id={groupNameInputId}
                  type="text"
                  value={group.name}
                  onChange={
                    handleGroupNameChange
                  }
                  disabled={disabled}
                  maxLength={100}
                  placeholder="General crawlers"
                  className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                />

                <p className="mt-2 text-xs leading-5 text-gray-600">
                  This label is only used
                  inside the editor and will
                  not appear in robots.txt.
                </p>
              </div>

              <div>
                <label
                  htmlFor={crawlDelaySelectId}
                  className="text-sm font-semibold text-gray-900"
                >
                  Crawl-delay
                </label>

                <select
                  id={crawlDelaySelectId}
                  value={
                    group.crawlDelay
                  }
                  onChange={
                    handleCrawlDelayChange
                  }
                  disabled={disabled}
                  className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                >
                  {ROBOTS_TXT_CRAWL_DELAY_OPTIONS.map(
                    (option) => (
                      <option
                        key={
                          option.value
                        }
                        value={
                          option.value
                        }
                      >
                        {option.label}
                      </option>
                    ),
                  )}
                </select>

                <p className="mt-2 text-xs leading-5 text-gray-600">
                  Crawl-delay is not
                  supported consistently by
                  all search crawlers.
                </p>
              </div>
            </div>
          </section>

          <section
            aria-labelledby={`robots-user-agents-${group.id}`}
            className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h4
                  id={`robots-user-agents-${group.id}`}
                  className="text-base font-semibold text-gray-950"
                >
                  User-agents
                </h4>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Select common crawlers or
                  add a custom crawler
                  identifier.
                </p>
              </div>

              <span className="text-xs font-medium text-gray-500">
                {group.userAgents.length}/
                {
                  ROBOTS_TXT_MAX_USER_AGENTS_PER_GROUP
                }
              </span>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div>
                <label
                  htmlFor={
                    commonCrawlerSelectId
                  }
                  className="text-sm font-semibold text-gray-900"
                >
                  Common crawler
                </label>

                <select
                  id={
                    commonCrawlerSelectId
                  }
                  defaultValue=""
                  onChange={
                    handleCommonCrawlerChange
                  }
                  disabled={
                    disabled ||
                    hasReachedUserAgentLimit
                  }
                  className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="">
                    Select a crawler
                  </option>

                  {ROBOTS_TXT_COMMON_USER_AGENTS.map(
                    (crawler) => (
                      <option
                        key={
                          crawler.value
                        }
                        value={
                          crawler.value
                        }
                        disabled={group.userAgents.some(
                          (
                            userAgent,
                          ) =>
                            userAgent.toLocaleLowerCase() ===
                            crawler.value.toLocaleLowerCase(),
                        )}
                      >
                        {crawler.label}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <form
                onSubmit={
                  handleAddCustomUserAgent
                }
              >
                <label
                  htmlFor={
                    customCrawlerInputId
                  }
                  className="text-sm font-semibold text-gray-900"
                >
                  Custom crawler
                </label>

                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    id={
                      customCrawlerInputId
                    }
                    type="text"
                    value={
                      customUserAgent
                    }
                    onChange={
                      handleCustomUserAgentChange
                    }
                    disabled={
                      disabled ||
                      hasReachedUserAgentLimit
                    }
                    maxLength={
                      ROBOTS_TXT_MAX_USER_AGENT_LENGTH
                    }
                    placeholder="ExampleBot"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className="min-h-11 min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-3 py-2.5 font-mono text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                  />

                  <button
                    type="submit"
                    disabled={
                      disabled ||
                      hasReachedUserAgentLimit ||
                      customUserAgent.trim()
                        .length === 0
                    }
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span aria-hidden="true">
                      +
                    </span>

                    Add crawler
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-5">
              {group.userAgents.length >
              0 ? (
                <ul className="flex flex-wrap gap-2">
                  {group.userAgents.map(
                    (
                      userAgent,
                      userAgentIndex,
                    ) => (
                      <li
                        key={`${userAgent}-${userAgentIndex}`}
                        className="inline-flex max-w-full items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-2 text-sm text-blue-900 shadow-sm"
                      >
                        <code className="min-w-0 break-all font-mono text-xs font-semibold">
                          {userAgent}
                        </code>

                        <button
                          type="button"
                          onClick={() => {
                            handleRemoveUserAgent(
                              userAgentIndex,
                            );
                          }}
                          disabled={
                            disabled
                          }
                          aria-label={`Remove ${userAgent} User-agent`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-blue-700 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <span aria-hidden="true">
                            ×
                          </span>
                        </button>
                      </li>
                    ),
                  )}
                </ul>
              ) : (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"
                >
                  <p className="text-sm font-semibold text-red-950">
                    No User-agent configured
                  </p>

                  <p className="mt-1 text-sm leading-6 text-red-800">
                    Add at least one crawler
                    before generating
                    robots.txt.
                  </p>
                </div>
              )}
            </div>

            {hasReachedUserAgentLimit && (
              <p className="mt-4 text-sm font-medium text-amber-700">
                This crawler group has
                reached the maximum of{" "}
                {
                  ROBOTS_TXT_MAX_USER_AGENTS_PER_GROUP
                }{" "}
                User-agent values.
              </p>
            )}
          </section>

          <section
            aria-labelledby={`robots-rules-${group.id}`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h4
                  id={`robots-rules-${group.id}`}
                  className="text-base font-semibold text-gray-950"
                >
                  Allow and Disallow rules
                </h4>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Configure the paths this
                  crawler group may access or
                  should avoid.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddRule}
                disabled={
                  disabled ||
                  hasReachedRuleLimit
                }
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span aria-hidden="true">
                  +
                </span>

                Add rule
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {group.rules.length > 0 ? (
                group.rules.map(
                  (
                    rule,
                    ruleIndex,
                  ) => (
                    <RobotsTxtRuleEditor
                      key={rule.id}
                      rule={rule}
                      ruleNumber={
                        ruleIndex + 1
                      }
                      onRuleChange={
                        handleRuleChange
                      }
                      onRemove={() => {
                        handleRemoveRule(
                          rule.id,
                        );
                      }}
                      canRemove
                      disabled={disabled}
                    />
                  ),
                )
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                    <span aria-hidden="true">
                      📑
                    </span>
                  </div>

                  <h5 className="mt-4 text-base font-semibold text-gray-950">
                    No rules added
                  </h5>

                  <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                    A crawler group may be
                    generated without rules,
                    but adding Allow or
                    Disallow directives makes
                    its purpose clearer.
                  </p>

                  <button
                    type="button"
                    onClick={
                      handleAddRule
                    }
                    disabled={
                      disabled ||
                      hasReachedRuleLimit
                    }
                    className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span aria-hidden="true">
                      +
                    </span>

                    Add first rule
                  </button>
                </div>
              )}
            </div>

            {hasReachedRuleLimit && (
              <p className="mt-4 text-sm font-medium text-amber-700">
                This crawler group has
                reached the maximum of{" "}
                {
                  ROBOTS_TXT_MAX_RULES_PER_GROUP
                }{" "}
                rules.
              </p>
            )}
          </section>
        </div>
      )}
    </article>
  );
}