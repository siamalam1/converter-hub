"use client";

import type {
  ChangeEvent,
} from "react";

import {
  ROBOTS_TXT_MAX_COMMENT_LENGTH,
  ROBOTS_TXT_MAX_RULE_PATH_LENGTH,
  ROBOTS_TXT_RULE_TYPE_OPTIONS,
} from "@/lib/seo/robots-txt-generator-constants";

import type {
  RobotsTxtRule,
  RobotsTxtRuleType,
} from "@/lib/seo/robots-txt-generator-types";

type RobotsTxtRuleEditorProps = {
  rule: RobotsTxtRule;
  ruleNumber: number;

  onRuleChange: (
    nextRule: RobotsTxtRule,
  ) => void;

  onRemove: () => void;

  canRemove?: boolean;
  disabled?: boolean;
};

function getRuleToneClasses(
  ruleType: RobotsTxtRuleType,
): string {
  if (ruleType === "allow") {
    return "border-emerald-200 bg-emerald-50";
  }

  return "border-red-200 bg-red-50";
}

function getRuleBadgeClasses(
  ruleType: RobotsTxtRuleType,
): string {
  if (ruleType === "allow") {
    return "border-emerald-200 bg-white text-emerald-700";
  }

  return "border-red-200 bg-white text-red-700";
}

export default function RobotsTxtRuleEditor({
  rule,
  ruleNumber,
  onRuleChange,
  onRemove,
  canRemove = true,
  disabled = false,
}: RobotsTxtRuleEditorProps) {
  const handleTypeChange = (
    event: ChangeEvent<HTMLSelectElement>,
  ) => {
    onRuleChange({
      ...rule,
      type:
        event.target.value as RobotsTxtRuleType,
    });
  };

  const handlePathChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    onRuleChange({
      ...rule,
      path:
        event.target.value,
    });
  };

  const handleCommentChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    onRuleChange({
      ...rule,
      comment:
        event.target.value,
    });
  };

  const pathInputId =
    `robots-rule-path-${rule.id}`;

  const typeInputId =
    `robots-rule-type-${rule.id}`;

  const commentInputId =
    `robots-rule-comment-${rule.id}`;

  return (
    <article
      className={`rounded-2xl border p-4 shadow-sm sm:p-5 ${getRuleToneClasses(
        rule.type,
      )}`}
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white bg-white text-sm font-bold text-gray-700 shadow-sm"
          >
            {ruleNumber}
          </span>

          <div>
            <p className="text-sm font-semibold text-gray-950">
              Crawler rule {ruleNumber}
            </p>

            <p className="mt-0.5 text-xs leading-5 text-gray-600">
              Define whether crawlers may
              access the selected path.
            </p>
          </div>
        </div>

        <span
          className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-semibold ${getRuleBadgeClasses(
            rule.type,
          )}`}
        >
          {rule.type === "allow"
            ? "Allow rule"
            : "Disallow rule"}
        </span>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <div>
          <label
            htmlFor={typeInputId}
            className="text-sm font-semibold text-gray-900"
          >
            Rule type
          </label>

          <select
            id={typeInputId}
            value={rule.type}
            onChange={handleTypeChange}
            disabled={disabled}
            className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            {ROBOTS_TXT_RULE_TYPE_OPTIONS.map(
              (option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ),
            )}
          </select>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={pathInputId}
              className="text-sm font-semibold text-gray-900"
            >
              Path
            </label>

            <span className="text-xs text-gray-500">
              {rule.path.length}/
              {ROBOTS_TXT_MAX_RULE_PATH_LENGTH}
            </span>
          </div>

          <input
            id={pathInputId}
            type="text"
            value={rule.path}
            onChange={handlePathChange}
            disabled={disabled}
            maxLength={
              ROBOTS_TXT_MAX_RULE_PATH_LENGTH
            }
            placeholder="/admin/"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 font-mono text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <p className="mt-2 text-xs leading-5 text-gray-600">
            Use website-relative paths such
            as{" "}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
              /private/
            </code>{" "}
            or{" "}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
              /
            </code>
            .
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={commentInputId}
            className="text-sm font-semibold text-gray-900"
          >
            Rule comment
          </label>

          <span className="text-xs text-gray-500">
            {rule.comment.length}/
            {ROBOTS_TXT_MAX_COMMENT_LENGTH}
          </span>
        </div>

        <input
          id={commentInputId}
          type="text"
          value={rule.comment}
          onChange={handleCommentChange}
          disabled={disabled}
          maxLength={
            ROBOTS_TXT_MAX_COMMENT_LENGTH
          }
          placeholder="Optional explanation for this rule"
          className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
        />
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-gray-600">
          Empty paths are ignored when the
          final robots.txt file is generated.
        </p>

        <button
          type="button"
          onClick={onRemove}
          disabled={
            disabled ||
            !canRemove
          }
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            🗑️
          </span>

          Remove rule
        </button>
      </div>
    </article>
  );
}