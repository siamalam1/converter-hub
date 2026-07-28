"use client";

import {
  useMemo,
  useState,
} from "react";

import XmlTreeNode from "@/components/xml-formatter/XmlTreeNode";

import {
  XML_TREE_DEFAULT_EXPANDED_DEPTH,
  XML_TREE_INITIAL_VISIBLE_RESULTS,
  XML_TREE_MAX_RENDER_DEPTH,
} from "@/lib/xml/xml-formatter-constants";

import type {
  XmlTreeNodeType,
  XmlTreeSearchResult,
} from "@/lib/xml/xml-formatter-types";

type XmlTreeViewProps = {
  document: XMLDocument | null;
  disabled?: boolean;
};

type CopyStatus =
  | "idle"
  | "success"
  | "error";

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
const CDATA_SECTION_NODE = 4;
const PROCESSING_INSTRUCTION_NODE = 7;
const COMMENT_NODE = 8;
const DOCUMENT_NODE = 9;
const DOCUMENT_TYPE_NODE = 10;

function getMeaningfulChildNodes(
  node: Node,
): Node[] {
  return Array.from(
    node.childNodes,
  ).filter((childNode) => {
    if (
      childNode.nodeType ===
      TEXT_NODE
    ) {
      return (
        childNode.nodeValue
          ?.trim()
          .length ?? 0
      ) > 0;
    }

    return true;
  });
}

function getSameTypeSiblingIndex(
  node: Node,
): number {
  const parentNode =
    node.parentNode;

  if (!parentNode) {
    return 1;
  }

  const matchingSiblings =
    Array.from(
      parentNode.childNodes,
    ).filter((siblingNode) => {
      if (
        siblingNode.nodeType !==
        node.nodeType
      ) {
        return false;
      }

      if (
        node.nodeType ===
          ELEMENT_NODE ||
        node.nodeType ===
          PROCESSING_INSTRUCTION_NODE
      ) {
        return (
          siblingNode.nodeName ===
          node.nodeName
        );
      }

      return true;
    });

  const nodeIndex =
    matchingSiblings.findIndex(
      (siblingNode) =>
        siblingNode === node,
    );

  return nodeIndex >= 0
    ? nodeIndex + 1
    : 1;
}

function escapePathSegment(
  value: string,
): string {
  return value.replace(
    /\//gu,
    "\\/",
  );
}

function createNodePath({
  parentPath,
  node,
}: {
  parentPath: string;
  node: Node;
}): string {
  const normalizedParentPath =
    parentPath === "/"
      ? ""
      : parentPath;

  const siblingIndex =
    getSameTypeSiblingIndex(
      node,
    );

  switch (node.nodeType) {
    case ELEMENT_NODE:
      return `${normalizedParentPath}/${escapePathSegment(
        node.nodeName,
      )}[${siblingIndex}]`;

    case TEXT_NODE:
      return `${normalizedParentPath}/text()[${siblingIndex}]`;

    case CDATA_SECTION_NODE:
      return `${normalizedParentPath}/cdata()[${siblingIndex}]`;

    case COMMENT_NODE:
      return `${normalizedParentPath}/comment()[${siblingIndex}]`;

    case PROCESSING_INSTRUCTION_NODE:
      return `${normalizedParentPath}/processing-instruction(${escapePathSegment(
        node.nodeName,
      )})[${siblingIndex}]`;

    case DOCUMENT_TYPE_NODE:
      return `${normalizedParentPath}/doctype(${escapePathSegment(
        node.nodeName,
      )})`;

    default:
      return `${normalizedParentPath}/node()[${siblingIndex}]`;
  }
}

function getTreeNodeType(
  node: Node,
): XmlTreeNodeType {
  switch (node.nodeType) {
    case DOCUMENT_NODE:
      return "document";

    case ELEMENT_NODE:
      return "element";

    case TEXT_NODE:
      return "text";

    case CDATA_SECTION_NODE:
      return "cdata";

    case COMMENT_NODE:
      return "comment";

    case PROCESSING_INSTRUCTION_NODE:
      return "processing-instruction";

    case DOCUMENT_TYPE_NODE:
      return "document-type";

    default:
      return "text";
  }
}

function getSearchResultName(
  node: Node,
): string {
  switch (node.nodeType) {
    case DOCUMENT_NODE:
      return "XML Document";

    case ELEMENT_NODE:
      return node.nodeName;

    case TEXT_NODE:
      return "#text";

    case CDATA_SECTION_NODE:
      return "CDATA";

    case COMMENT_NODE:
      return "Comment";

    case PROCESSING_INSTRUCTION_NODE:
      return node.nodeName;

    case DOCUMENT_TYPE_NODE:
      return node.nodeName;

    default:
      return node.nodeName;
  }
}

function createPreview(
  value: string,
): string {
  const normalizedValue =
    value
      .replace(/\s+/gu, " ")
      .trim();

  if (
    normalizedValue.length <=
    100
  ) {
    return normalizedValue;
  }

  return `${normalizedValue.slice(
    0,
    100,
  )}…`;
}

function getSearchPreview(
  node: Node,
): string {
  if (
    node.nodeType ===
    ELEMENT_NODE
  ) {
    const element =
      node as Element;

    const attributePreview =
      Array.from(
        element.attributes,
      )
        .map(
          (attribute) =>
            `${attribute.name}="${attribute.value}"`,
        )
        .join(" ");

    const textPreview =
      createPreview(
        element.textContent ??
          "",
      );

    return [
      attributePreview,
      textPreview,
    ]
      .filter(
        (value) =>
          value.length > 0,
      )
      .join(" · ");
  }

  if (
    node.nodeType ===
    PROCESSING_INSTRUCTION_NODE
  ) {
    return createPreview(
      (
        node as ProcessingInstruction
      ).data,
    );
  }

  if (
    node.nodeType ===
    DOCUMENT_TYPE_NODE
  ) {
    const doctype =
      node as DocumentType;

    return createPreview(
      `${doctype.publicId} ${doctype.systemId}`,
    );
  }

  return createPreview(
    node.nodeValue ??
      node.textContent ??
      "",
  );
}

function collectExpandablePaths({
  node,
  path,
  depth,
  maximumDepth,
  paths,
}: {
  node: Node;
  path: string;
  depth: number;
  maximumDepth: number;
  paths: Set<string>;
}): void {
  if (
    depth >
    maximumDepth
  ) {
    return;
  }

  const childNodes =
    getMeaningfulChildNodes(
      node,
    );

  if (
    childNodes.length > 0
  ) {
    paths.add(path);
  }

  for (
    const childNode of
    childNodes
  ) {
    collectExpandablePaths({
      node:
        childNode,

      path:
        createNodePath({
          parentPath:
            path,

          node:
            childNode,
        }),

      depth:
        depth + 1,

      maximumDepth,
      paths,
    });
  }
}

function createDefaultExpandedPaths(
  document: XMLDocument,
): Set<string> {
  const paths =
    new Set<string>();

  collectExpandablePaths({
    node:
      document,

    path:
      "/",

    depth:
      0,

    maximumDepth:
      XML_TREE_DEFAULT_EXPANDED_DEPTH,

    paths,
  });

  return paths;
}

function createAllExpandedPaths(
  document: XMLDocument,
): Set<string> {
  const paths =
    new Set<string>();

  collectExpandablePaths({
    node:
      document,

    path:
      "/",

    depth:
      0,

    maximumDepth:
      XML_TREE_MAX_RENDER_DEPTH,

    paths,
  });

  return paths;
}

function collectSearchResults({
  node,
  path,
  results,
}: {
  node: Node;
  path: string;
  results: XmlTreeSearchResult[];
}): void {
  results.push({
    path,

    name:
      getSearchResultName(
        node,
      ),

    preview:
      getSearchPreview(
        node,
      ),

    type:
      getTreeNodeType(
        node,
      ),
  });

  if (
    node.nodeType ===
    ELEMENT_NODE
  ) {
    const element =
      node as Element;

    for (
      const attribute of
      Array.from(
        element.attributes,
      )
    ) {
      results.push({
        path:
          `${path}/@${escapePathSegment(
            attribute.name,
          )}`,

        name:
          attribute.name,

        preview:
          attribute.value,

        type:
          "attribute",
      });
    }
  }

  for (
    const childNode of
    getMeaningfulChildNodes(
      node,
    )
  ) {
    collectSearchResults({
      node:
        childNode,

      path:
        createNodePath({
          parentPath:
            path,

          node:
            childNode,
        }),

      results,
    });
  }
}

function getParentPaths(
  path: string,
): string[] {
  if (
    path === "/"
  ) {
    return ["/"];
  }

  const pathSegments =
    path
      .split("/")
      .filter(Boolean);

  const parentPaths = [
    "/",
  ];

  let currentPath = "";

  for (
    const segment of
    pathSegments
  ) {
    if (
      segment.startsWith("@")
    ) {
      break;
    }

    currentPath +=
      `/${segment}`;

    parentPaths.push(
      currentPath,
    );
  }

  return parentPaths;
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
      "Clipboard is unavailable.",
    );
  }

  const textarea =
    document.createElement(
      "textarea",
    );

  textarea.value =
    value;

  textarea.readOnly =
    true;

  textarea.style.position =
    "fixed";

  textarea.style.opacity =
    "0";

  textarea.style.pointerEvents =
    "none";

  document.body.appendChild(
    textarea,
  );

  textarea.select();

  const copied =
    document.execCommand(
      "copy",
    );

  document.body.removeChild(
    textarea,
  );

  if (!copied) {
    throw new Error(
      "Copy failed.",
    );
  }
}

export default function XmlTreeView({
  document,
  disabled = false,
}: XmlTreeViewProps) {
  const [
    expandedPaths,
    setExpandedPaths,
  ] = useState<Set<string>>(
    () =>
      document
        ? createDefaultExpandedPaths(
            document,
          )
        : new Set<string>(),
  );

  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");

  const [
    visibleResultCount,
    setVisibleResultCount,
  ] = useState(
    XML_TREE_INITIAL_VISIBLE_RESULTS,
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

  const allSearchItems =
    useMemo(() => {
      if (!document) {
        return [];
      }

      const results:
        XmlTreeSearchResult[] =
        [];

      collectSearchResults({
        node:
          document,

        path:
          "/",

        results,
      });

      return results;
    }, [document]);

  const filteredSearchResults =
    useMemo(() => {
      const normalizedQuery =
        searchQuery
          .trim()
          .toLocaleLowerCase();

      if (
        normalizedQuery.length ===
        0
      ) {
        return [];
      }

      return allSearchItems.filter(
        (result) =>
          result.name
            .toLocaleLowerCase()
            .includes(
              normalizedQuery,
            ) ||
          result.preview
            .toLocaleLowerCase()
            .includes(
              normalizedQuery,
            ) ||
          result.path
            .toLocaleLowerCase()
            .includes(
              normalizedQuery,
            ) ||
          result.type
            .toLocaleLowerCase()
            .includes(
              normalizedQuery,
            ),
      );
    }, [
      allSearchItems,
      searchQuery,
    ]);

  const visibleSearchResults =
    filteredSearchResults.slice(
      0,
      visibleResultCount,
    );

  const handleToggle = (
    path: string,
  ) => {
    if (disabled) {
      return;
    }

    setExpandedPaths(
      (currentPaths) => {
        const nextPaths =
          new Set(
            currentPaths,
          );

        if (
          nextPaths.has(path)
        ) {
          nextPaths.delete(
            path,
          );
        } else {
          nextPaths.add(
            path,
          );
        }

        return nextPaths;
      },
    );
  };

  const handleExpandAll =
    () => {
      if (
        disabled ||
        !document
      ) {
        return;
      }

      setExpandedPaths(
        createAllExpandedPaths(
          document,
        ),
      );
    };

  const handleCollapseAll =
    () => {
      if (disabled) {
        return;
      }

      setExpandedPaths(
        new Set<string>(),
      );
    };

  const handleResetTree =
    () => {
      if (
        disabled ||
        !document
      ) {
        return;
      }

      setExpandedPaths(
        createDefaultExpandedPaths(
          document,
        ),
      );

      setSearchQuery("");

      setVisibleResultCount(
        XML_TREE_INITIAL_VISIBLE_RESULTS,
      );

      setCopyStatus("idle");
      setCopiedPath("");
    };

  const handleSearchChange = (
    value: string,
  ) => {
    setSearchQuery(value);

    setVisibleResultCount(
      XML_TREE_INITIAL_VISIBLE_RESULTS,
    );
  };

  const handleSelectSearchResult = (
    path: string,
  ) => {
    if (disabled) {
      return;
    }

    const parentPaths =
      getParentPaths(path);

    setExpandedPaths(
      (currentPaths) => {
        const nextPaths =
          new Set(
            currentPaths,
          );

        for (
          const parentPath of
          parentPaths
        ) {
          nextPaths.add(
            parentPath,
          );
        }

        return nextPaths;
      },
    );
  };

  const handleCopyPath =
    async (
      path: string,
    ) => {
      if (disabled) {
        return;
      }

      try {
        await copyText(path);

        setCopiedPath(path);
        setCopyStatus(
          "success",
        );

        window.setTimeout(() => {
          setCopyStatus(
            "idle",
          );

          setCopiedPath("");
        }, 2500);
      } catch {
        setCopiedPath(path);
        setCopyStatus(
          "error",
        );

        window.setTimeout(() => {
          setCopyStatus(
            "idle",
          );

          setCopiedPath("");
        }, 2500);
      }
    };

  if (!document) {
    return (
      <section
        aria-labelledby="xml-tree-view-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-2xl">
            <span aria-hidden="true">
              🌳
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              XML tree view
            </p>

            <h2
              id="xml-tree-view-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              No XML tree available
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Process valid XML to explore
              its elements, attributes,
              text nodes, comments and other
              document structures.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="xml-tree-view-heading"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            XML tree view
          </p>

          <h2
            id="xml-tree-view-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Explore the XML document
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Expand XML nodes, inspect
            attributes and values, search
            the document and copy reusable
            XML paths.
          </p>
        </div>

        <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button
            type="button"
            onClick={
              handleExpandAll
            }
            disabled={disabled}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Expand all
          </button>

          <button
            type="button"
            onClick={
              handleCollapseAll
            }
            disabled={disabled}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Collapse all
          </button>

          <button
            type="button"
            onClick={
              handleResetTree
            }
            disabled={disabled}
            className="col-span-2 inline-flex min-h-10 items-center justify-center rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-1"
          >
            Reset tree
          </button>
        </div>
      </div>

      <div className="mt-6">
        <label
          htmlFor="xml-tree-search"
          className="text-sm font-semibold text-gray-950"
        >
          Search XML tree
        </label>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Search by element name,
          attribute, text value, node type
          or XML path.
        </p>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="xml-tree-search"
            type="search"
            value={
              searchQuery
            }
            onChange={(event) =>
              handleSearchChange(
                event.target.value,
              )
            }
            disabled={disabled}
            placeholder="Search element, attribute, value or path..."
            className="min-h-11 flex-1 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="button"
            onClick={() =>
              handleSearchChange(
                "",
              )
            }
            disabled={
              disabled ||
              searchQuery.length ===
                0
            }
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear search
          </button>
        </div>
      </div>

      {searchQuery.trim().length >
        0 && (
        <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-blue-950">
                Search results
              </p>

              <p className="mt-1 text-xs leading-5 text-blue-800">
                {
                  filteredSearchResults.length
                }{" "}
                matching nodes and
                attributes found.
              </p>
            </div>

            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-700">
              Showing{" "}
              {
                visibleSearchResults.length
              }
            </span>
          </div>

          {visibleSearchResults.length >
          0 ? (
            <div className="mt-4 space-y-2">
              {visibleSearchResults.map(
                (result) => (
                  <button
                    key={`${result.type}-${result.path}`}
                    type="button"
                    onClick={() =>
                      handleSelectSearchResult(
                        result.path,
                      )
                    }
                    disabled={
                      disabled
                    }
                    className="block w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-left transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-blue-800">
                        {
                          result.name
                        }
                      </span>

                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                        {
                          result.type
                        }
                      </span>
                    </div>

                    {result.preview.length >
                      0 && (
                      <p className="mt-1 wrap-break-word text-xs leading-5 text-gray-600">
                        {
                          result.preview
                        }
                      </p>
                    )}

                    <p className="mt-2 break-all font-mono text-[11px] leading-5 text-gray-500">
                      {result.path}
                    </p>
                  </button>
                ),
              )}

              {visibleSearchResults.length <
                filteredSearchResults.length && (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleResultCount(
                      (
                        currentCount,
                      ) =>
                        currentCount +
                        XML_TREE_INITIAL_VISIBLE_RESULTS,
                    )
                  }
                  disabled={disabled}
                  className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-blue-300 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Show more results
                </button>
              )}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-blue-200 bg-white px-4 py-4">
              <p className="text-sm font-semibold text-gray-950">
                No matching XML nodes
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Try another element,
                attribute, value, node type
                or path.
              </p>
            </div>
          )}
        </div>
      )}

      <div
        aria-live="polite"
        className="mt-4"
      >
        {copyStatus ===
          "success" && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-emerald-950">
              XML path copied
            </p>

            <p className="mt-1 break-all font-mono text-xs leading-6 text-emerald-800">
              {copiedPath}
            </p>
          </div>
        )}

        {copyStatus ===
          "error" && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-red-950">
              XML path could not be copied
            </p>

            <p className="mt-1 break-all font-mono text-xs leading-6 text-red-800">
              {copiedPath}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-4">
        <div className="min-w-lg">
          <ul className="space-y-3">
            <XmlTreeNode
              node={document}
              path="/"
              depth={0}
              expandedPaths={
                expandedPaths
              }
              onToggle={
                handleToggle
              }
              onCopyPath={
                (path) => {
                  void handleCopyPath(
                    path,
                  );
                }
              }
              searchQuery={
                searchQuery.trim()
              }
              disabled={
                disabled
              }
            />
          </ul>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
        <p className="text-sm font-semibold text-amber-950">
          XML path format
        </p>

        <p className="mt-1 text-sm leading-6 text-amber-800">
          Element positions use one-based
          indexes. Attribute paths use the
          @ prefix. These paths are designed
          for inspection and may not
          represent a complete
          namespace-aware XPath expression.
        </p>

        <div className="mt-3 space-y-2">
          <code className="block break-all rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-xs text-gray-800">
            /catalog[1]/product[1]/name[1]
          </code>

          <code className="block break-all rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-xs text-gray-800">
            /catalog[1]/product[1]/@id
          </code>
        </div>
      </div>
    </section>
  );
}