"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import JsonTreeNode from "@/components/json-formatter/JsonTreeNode";

import {
  JSON_TREE_INITIAL_VISIBLE_RESULTS,
} from "@/lib/json/json-formatter-constants";

import type {
  JsonTreeNodeType,
  JsonTreeSearchResult,
  JsonValue,
} from "@/lib/json/json-formatter-types";

type JsonTreeViewProps = {
  value: JsonValue | null;
  disabled?: boolean;
};

type CopyStatus =
  | "idle"
  | "success"
  | "error";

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
      80;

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

function collectSearchResults({
  value,
  keyName,
  path,
  query,
  results,
}: {
  value: JsonValue;
  keyName: string;
  path: string;
  query: string;
  results: JsonTreeSearchResult[];
}): void {
  const normalizedQuery =
    query.toLocaleLowerCase();

  const preview =
    getValuePreview(value);

  const type =
    getNodeType(value);

  const searchableText =
    [
      keyName,
      path,
      preview,
      type,
    ]
      .join(" ")
      .toLocaleLowerCase();

  if (
    searchableText.includes(
      normalizedQuery,
    )
  ) {
    results.push({
      path,
      keyName,
      preview,
      type,
    });
  }

  if (Array.isArray(value)) {
    value.forEach(
      (
        childValue,
        index,
      ) => {
        collectSearchResults({
          value:
            childValue,

          keyName:
            `[${index}]`,

          path:
            `${path}[${index}]`,

          query,
          results,
        });
      },
    );

    return;
  }

  if (isJsonObject(value)) {
    for (
      const [
        childKey,
        childValue,
      ] of Object.entries(
        value,
      )
    ) {
      collectSearchResults({
        value:
          childValue,

        keyName:
          childKey,

        path:
          createObjectChildPath(
            path,
            childKey,
          ),

        query,
        results,
      });
    }
  }
}

function getTypeBadgeClasses(
  type: JsonTreeNodeType,
): string {
  switch (type) {
    case "string":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    case "number":
      return "border-blue-200 bg-blue-50 text-blue-700";

    case "boolean":
      return "border-purple-200 bg-purple-50 text-purple-700";

    case "null":
      return "border-gray-200 bg-gray-50 text-gray-600";

    case "array":
      return "border-amber-200 bg-amber-50 text-amber-700";

    case "object":
    default:
      return "border-cyan-200 bg-cyan-50 text-cyan-700";
  }
}

async function copyText(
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

export default function JsonTreeView({
  value,
  disabled = false,
}: JsonTreeViewProps) {
  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");

  const [
    expandSignal,
    setExpandSignal,
  ] = useState(0);

  const [
    collapseSignal,
    setCollapseSignal,
  ] = useState(0);

  const [
    visibleResultCount,
    setVisibleResultCount,
  ] = useState(
    JSON_TREE_INITIAL_VISIBLE_RESULTS,
  );

  const [
    copyStatus,
    setCopyStatus,
  ] =
    useState<CopyStatus>(
      "idle",
    );

  const [
    copiedPath,
    setCopiedPath,
  ] = useState("");

  const normalizedSearchQuery =
    searchQuery.trim();

  const searchResults =
    useMemo(() => {
      if (
        value === null ||
        normalizedSearchQuery.length ===
          0
      ) {
        return [];
      }

      const results:
        JsonTreeSearchResult[] = [];

      collectSearchResults({
        value,
        keyName: "root",
        path: "root",
        query:
          normalizedSearchQuery,
        results,
      });

      return results;
    }, [
      value,
      normalizedSearchQuery,
    ]);

  const visibleSearchResults =
    searchResults.slice(
      0,
      visibleResultCount,
    );

  const hasMoreResults =
    visibleResultCount <
    searchResults.length;

  useEffect(() => {
    if (
      copyStatus === "idle"
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setCopyStatus(
          "idle",
        );

        setCopiedPath("");
      }, 2500);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [copyStatus]);

  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setSearchQuery(
      event.target.value,
    );

    setVisibleResultCount(
      JSON_TREE_INITIAL_VISIBLE_RESULTS,
    );
  };

  const handleCopyPath =
    async (
      path: string,
    ) => {
      try {
        await copyText(path);

        setCopiedPath(path);

        setCopyStatus(
          "success",
        );
      } catch {
        setCopiedPath(path);

        setCopyStatus(
          "error",
        );
      }
    };

  const handleExpandAll =
    () => {
      if (
        disabled ||
        value === null
      ) {
        return;
      }

      setExpandSignal(
        (currentValue) =>
          currentValue + 1,
      );
    };

  const handleCollapseAll =
    () => {
      if (
        disabled ||
        value === null
      ) {
        return;
      }

      setCollapseSignal(
        (currentValue) =>
          currentValue + 1,
      );
    };

  const handleClearSearch =
    () => {
      setSearchQuery("");

      setVisibleResultCount(
        JSON_TREE_INITIAL_VISIBLE_RESULTS,
      );
    };

  const handleShowMoreResults =
    () => {
      setVisibleResultCount(
        (currentValue) =>
          currentValue +
          JSON_TREE_INITIAL_VISIBLE_RESULTS,
      );
    };

  return (
    <section
      aria-labelledby="json-tree-view-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Structure explorer
          </p>

          <h2
            id="json-tree-view-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            JSON tree view
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Explore nested objects,
            arrays and primitive values.
            Expand nodes or search by
            property, path, type, or value.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={
              handleExpandAll
            }
            disabled={
              disabled ||
              value === null
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ⊞
            </span>

            Expand all
          </button>

          <button
            type="button"
            onClick={
              handleCollapseAll
            }
            disabled={
              disabled ||
              value === null
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ⊟
            </span>

            Collapse all
          </button>
        </div>
      </div>

      <div className="mt-6">
        <label
          htmlFor="json-tree-search"
          className="text-sm font-semibold text-gray-950"
        >
          Search JSON tree
        </label>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Search keys, paths, value
          previews, or JSON data types.
        </p>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
            >
              🔎
            </span>

            <input
              id="json-tree-search"
              type="search"
              value={searchQuery}
              onChange={
                handleSearchChange
              }
              disabled={
                disabled ||
                value === null
              }
              placeholder="Search name, path, type, or value"
              className="min-h-11 w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </div>

          <button
            type="button"
            onClick={
              handleClearSearch
            }
            disabled={
              disabled ||
              searchQuery.length ===
                0
            }
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear search
          </button>
        </div>
      </div>

      {normalizedSearchQuery.length >
        0 && (
        <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-950">
                Search results
              </p>

              <p className="mt-1 text-sm text-gray-600">
                {searchResults.length.toLocaleString()}{" "}
                matching node
                {searchResults.length ===
                1
                  ? ""
                  : "s"}{" "}
                found.
              </p>
            </div>
          </div>

          {searchResults.length >
          0 ? (
            <div className="mt-4 space-y-2">
              {visibleSearchResults.map(
                (result) => (
                  <button
                    key={`${result.path}-${result.type}`}
                    type="button"
                    onClick={() => {
                      void handleCopyPath(
                        result.path,
                      );
                    }}
                    className="flex w-full flex-col gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-left transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-sm font-semibold text-gray-950">
                        {
                          result.path
                        }
                      </span>

                      <span className="mt-1 block truncate font-mono text-xs text-gray-500">
                        {
                          result.preview
                        }
                      </span>
                    </span>

                    <span
                      className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${getTypeBadgeClasses(
                        result.type,
                      )}`}
                    >
                      {result.type}
                    </span>
                  </button>
                ),
              )}

              {hasMoreResults && (
                <button
                  type="button"
                  onClick={
                    handleShowMoreResults
                  }
                  className="mt-2 inline-flex min-h-10 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  Show more results
                </button>
              )}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-sm font-semibold text-amber-950">
                No matching nodes
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-900">
                Try a different property,
                path, type, or value.
              </p>
            </div>
          )}
        </div>
      )}

      {value === null ? (
        <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 px-4 py-5">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              🌳
            </span>

            <div>
              <p className="text-sm font-semibold text-gray-950">
                No JSON tree available
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Validate and format JSON
                content to generate the
                interactive tree view.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 overflow-auto rounded-2xl border border-gray-200 bg-white p-3 sm:p-4">
          <ul
            role="tree"
            aria-label="Parsed JSON structure"
            className="min-w-lg space-y-1"
          >
            <JsonTreeNode
              keyName="root"
              value={value}
              path="root"
              depth={0}
              expandSignal={
                expandSignal
              }
              collapseSignal={
                collapseSignal
              }
              searchQuery={
                normalizedSearchQuery
              }
              onCopyPath={
                handleCopyPath
              }
            />
          </ul>
        </div>
      )}

      {copyStatus !==
        "idle" && (
        <div
          role={
            copyStatus ===
            "error"
              ? "alert"
              : "status"
          }
          className={`mt-5 rounded-xl border px-4 py-3 ${
            copyStatus ===
            "success"
              ? "border-emerald-200 bg-emerald-50"
              : "border-red-200 bg-red-50"
          }`}
        >
          <p
            className={`text-sm font-semibold ${
              copyStatus ===
              "success"
                ? "text-emerald-950"
                : "text-red-950"
            }`}
          >
            {copyStatus ===
            "success"
              ? "JSON path copied"
              : "JSON path could not be copied"}
          </p>

          <p
            className={`mt-1 break-all font-mono text-xs leading-6 ${
              copyStatus ===
              "success"
                ? "text-emerald-800"
                : "text-red-800"
            }`}
          >
            {copiedPath}
          </p>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            💡
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              JSON path format
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Object properties use dot
              notation where possible.
              Array values use bracket
              indexes, such as{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
                root.tools[0].name
              </code>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}