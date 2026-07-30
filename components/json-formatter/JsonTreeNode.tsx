"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  JSON_TREE_DEFAULT_EXPANDED_DEPTH,
  JSON_TREE_MAX_RENDER_DEPTH,
} from "@/lib/json/json-formatter-constants";

import type {
  JsonTreeNodeType,
  JsonValue,
} from "@/lib/json/json-formatter-types";

type JsonTreeNodeProps = {
  keyName: string;
  value: JsonValue;
  path: string;
  depth?: number;
  expandSignal?: number;
  collapseSignal?: number;
  searchQuery?: string;

  onCopyPath?: (
    path: string,
  ) => void | Promise<void>;
};

function isJsonObject(
  value: JsonValue,
): value is Record<
  string,
  JsonValue
> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function getNodeType(
  value: JsonValue,
): JsonTreeNodeType {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    return "array";
  }

  switch (typeof value) {
    case "string":
      return "string";

    case "number":
      return "number";

    case "boolean":
      return "boolean";

    case "object":
      return "object";

    default:
      return "string";
  }
}

function isExpandableValue(
  value: JsonValue,
): boolean {
  return (
    Array.isArray(value) ||
    isJsonObject(value)
  );
}

function getChildCount(
  value: JsonValue,
): number {
  if (Array.isArray(value)) {
    return value.length;
  }

  if (isJsonObject(value)) {
    return Object.keys(
      value,
    ).length;
  }

  return 0;
}

function getValuePreview(
  value: JsonValue,
): string {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    return `Array(${value.length})`;
  }

  if (isJsonObject(value)) {
    return `Object(${Object.keys(value).length})`;
  }

  if (
    typeof value === "string"
  ) {
    const maximumPreviewLength =
      120;

    const preview =
      value.length >
      maximumPreviewLength
        ? `${value.slice(
            0,
            maximumPreviewLength,
          )}…`
        : value;

    return `"${preview}"`;
  }

  return String(value);
}

function getTypeClasses(
  type: JsonTreeNodeType,
): string {
  switch (type) {
    case "string":
      return "text-emerald-700";

    case "number":
      return "text-blue-700";

    case "boolean":
      return "text-purple-700";

    case "null":
      return "text-gray-500";

    case "array":
      return "text-amber-700";

    case "object":
    default:
      return "text-cyan-700";
  }
}

function getTypeLabel(
  type: JsonTreeNodeType,
): string {
  switch (type) {
    case "object":
      return "Object";

    case "array":
      return "Array";

    case "string":
      return "String";

    case "number":
      return "Number";

    case "boolean":
      return "Boolean";

    case "null":
      return "Null";

    default:
      return "Value";
  }
}

function createObjectChildPath(
  parentPath: string,
  key: string,
): string {
  const isSimpleKey =
    /^[A-Za-z_$][A-Za-z0-9_$]*$/u.test(
      key,
    );

  if (isSimpleKey) {
    return `${parentPath}.${key}`;
  }

  return `${parentPath}[${JSON.stringify(
    key,
  )}]`;
}

function createArrayChildPath(
  parentPath: string,
  index: number,
): string {
  return `${parentPath}[${index}]`;
}

function doesNodeMatchSearch({
  keyName,
  path,
  value,
  searchQuery,
}: {
  keyName: string;
  path: string;
  value: JsonValue;
  searchQuery: string;
}): boolean {
  const normalizedQuery =
    searchQuery
      .trim()
      .toLocaleLowerCase();

  if (
    normalizedQuery.length ===
    0
  ) {
    return false;
  }

  const searchableText =
    [
      keyName,
      path,
      getValuePreview(value),
      getNodeType(value),
    ]
      .join(" ")
      .toLocaleLowerCase();

  return searchableText.includes(
    normalizedQuery,
  );
}

async function copyTextToClipboard(
  value: string,
): Promise<void> {
  if (
    typeof navigator !==
      "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard
      .writeText === "function"
  ) {
    await navigator.clipboard.writeText(
      value,
    );

    return;
  }

  if (
    typeof document ===
    "undefined"
  ) {
    throw new Error(
      "Clipboard access is unavailable.",
    );
  }

  const temporaryTextarea =
    document.createElement(
      "textarea",
    );

  temporaryTextarea.value =
    value;

  temporaryTextarea.setAttribute(
    "readonly",
    "",
  );

  temporaryTextarea.style.position =
    "fixed";

  temporaryTextarea.style.opacity =
    "0";

  temporaryTextarea.style.pointerEvents =
    "none";

  document.body.appendChild(
    temporaryTextarea,
  );

  temporaryTextarea.select();

  const wasCopied =
    document.execCommand(
      "copy",
    );

  document.body.removeChild(
    temporaryTextarea,
  );

  if (!wasCopied) {
    throw new Error(
      "The browser could not copy the JSON path.",
    );
  }
}

export default function JsonTreeNode({
  keyName,
  value,
  path,
  depth = 0,
  expandSignal = 0,
  collapseSignal = 0,
  searchQuery = "",
  onCopyPath,
}: JsonTreeNodeProps) {
  const type =
    getNodeType(value);

  const isExpandable =
    isExpandableValue(
      value,
    );

  const childCount =
    getChildCount(value);

  const [
    isExpanded,
    setIsExpanded,
  ] = useState(
    depth <
      JSON_TREE_DEFAULT_EXPANDED_DEPTH,
  );

  const [
    copied,
    setCopied,
  ] = useState(false);

  const normalizedSearchQuery =
    searchQuery.trim();

  const isSearchMatch =
    useMemo(
      () =>
        doesNodeMatchSearch({
          keyName,
          path,
          value,
          searchQuery,
        }),
      [
        keyName,
        path,
        value,
        searchQuery,
      ],
    );

  /*
   * Expand-all signal
   *
   * setState সরাসরি effect body-তে চালানো হয়নি।
   * Browser task callback-এর ভিতরে update হচ্ছে।
   */
  useEffect(() => {
    if (
      expandSignal <= 0 ||
      !isExpandable
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setIsExpanded(true);
      }, 0);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [
    expandSignal,
    isExpandable,
  ]);

  /*
   * Collapse-all signal
   */
  useEffect(() => {
    if (
      collapseSignal <= 0 ||
      !isExpandable
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setIsExpanded(false);
      }, 0);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [
    collapseSignal,
    isExpandable,
  ]);

  /*
   * Search শুরু হলে nested nodes খুলবে,
   * যাতে matching child nodes দেখা যায়।
   */
  useEffect(() => {
    if (
      normalizedSearchQuery.length ===
        0 ||
      !isExpandable
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setIsExpanded(true);
      }, 0);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [
    normalizedSearchQuery,
    isExpandable,
  ]);

  /*
   * Copied label কিছু সময় পর reset হবে।
   */
  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setCopied(false);
      }, 2000);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [copied]);

  const handleToggleExpanded =
    () => {
      if (!isExpandable) {
        return;
      }

      setIsExpanded(
        (currentValue) =>
          !currentValue,
      );
    };

  const handleCopyPath =
    async () => {
      try {
        if (onCopyPath) {
          await onCopyPath(path);
        } else {
          await copyTextToClipboard(
            path,
          );
        }

        setCopied(true);
      } catch {
        setCopied(false);
      }
    };

  const hasReachedDepthLimit =
    depth >=
    JSON_TREE_MAX_RENDER_DEPTH;

  const objectEntries =
    isJsonObject(value)
      ? Object.entries(value)
      : [];

  const arrayEntries =
    Array.isArray(value)
      ? value.map(
          (
            item,
            index,
          ) =>
            [
              String(index),
              item,
            ] as const,
        )
      : [];

  const childEntries =
    Array.isArray(value)
      ? arrayEntries
      : objectEntries;

  return (
    <li
      role="treeitem"
      aria-selected={isSearchMatch}
      aria-expanded={
        isExpandable
          ? isExpanded
          : undefined
      }
      aria-label={`${keyName}, ${getTypeLabel(
        type,
      )}`}
      className="list-none"
    >
      <div
        className={`group flex min-w-0 items-start gap-2 rounded-xl border px-3 py-2.5 transition ${
          isSearchMatch
            ? "border-amber-300 bg-amber-50 ring-2 ring-amber-100"
            : "border-transparent hover:border-gray-200 hover:bg-gray-50"
        }`}
      >
        <button
          type="button"
          onClick={
            handleToggleExpanded
          }
          disabled={
            !isExpandable
          }
          aria-label={
            isExpandable
              ? `${
                  isExpanded
                    ? "Collapse"
                    : "Expand"
                } ${keyName}`
              : `${keyName} is not expandable`
          }
          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold text-gray-600 transition hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-default disabled:opacity-40"
        >
          {isExpandable
            ? isExpanded
              ? "−"
              : "+"
            : "•"}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="break-all font-mono text-sm font-semibold text-gray-950">
              {keyName}
            </span>

            <span className="text-gray-400">
              :
            </span>

            <span
              className={`break-all font-mono text-sm ${getTypeClasses(
                type,
              )}`}
            >
              {getValuePreview(
                value,
              )}
            </span>

            {isExpandable && (
              <span className="rounded-full border border-gray-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                {childCount.toLocaleString()}{" "}
                item
                {childCount === 1
                  ? ""
                  : "s"}
              </span>
            )}
          </div>

          <p
            title={path}
            className="mt-1 truncate font-mono text-xs text-gray-500"
          >
            {path}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void handleCopyPath();
          }}
          className="shrink-0 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-600 opacity-100 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          {copied
            ? "Copied"
            : "Copy path"}
        </button>
      </div>

      {isExpandable &&
        isExpanded && (
          <div className="ml-3 border-l border-gray-200 pl-3 sm:ml-5 sm:pl-4">
            {hasReachedDepthLimit ? (
              <div className="my-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-sm font-semibold text-amber-950">
                  Maximum tree depth
                  reached
                </p>

                <p className="mt-1 text-sm leading-6 text-amber-900">
                  Nested values below
                  depth{" "}
                  {
                    JSON_TREE_MAX_RENDER_DEPTH
                  }{" "}
                  are not rendered to
                  protect browser
                  performance.
                </p>
              </div>
            ) : childEntries.length >
              0 ? (
              <ul
                role="group"
                className="space-y-1 py-1"
              >
                {childEntries.map(
                  (
                    [
                      childKey,
                      childValue,
                    ],
                  ) => {
                    const childPath =
                      Array.isArray(
                        value,
                      )
                        ? createArrayChildPath(
                            path,
                            Number(
                              childKey,
                            ),
                          )
                        : createObjectChildPath(
                            path,
                            childKey,
                          );

                    return (
                      <JsonTreeNode
                        key={
                          childPath
                        }
                        keyName={
                          Array.isArray(
                            value,
                          )
                            ? `[${childKey}]`
                            : childKey
                        }
                        value={
                          childValue
                        }
                        path={
                          childPath
                        }
                        depth={
                          depth + 1
                        }
                        expandSignal={
                          expandSignal
                        }
                        collapseSignal={
                          collapseSignal
                        }
                        searchQuery={
                          searchQuery
                        }
                        onCopyPath={
                          onCopyPath
                        }
                      />
                    );
                  },
                )}
              </ul>
            ) : (
              <p className="my-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-500">
                Empty{" "}
                {type === "array"
                  ? "array"
                  : "object"}
              </p>
            )}
          </div>
        )}
    </li>
  );
}
