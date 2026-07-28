"use client";

import {
  useMemo,
} from "react";

import {
  XML_TREE_MAX_RENDER_DEPTH,
} from "@/lib/xml/xml-formatter-constants";

type XmlTreeNodeProps = {
  node: Node;
  path: string;
  depth: number;

  expandedPaths: ReadonlySet<string>;

  onToggle: (
    path: string,
  ) => void;

  onCopyPath: (
    path: string,
  ) => void;

  searchQuery?: string;
  disabled?: boolean;
};

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
const CDATA_SECTION_NODE = 4;
const PROCESSING_INSTRUCTION_NODE = 7;
const COMMENT_NODE = 8;
const DOCUMENT_NODE = 9;
const DOCUMENT_TYPE_NODE = 10;

function normalizePreviewText(
  value: string,
  maximumLength = 120,
): string {
  const normalizedValue =
    value
      .replace(/\s+/gu, " ")
      .trim();

  if (
    normalizedValue.length <=
    maximumLength
  ) {
    return normalizedValue;
  }

  return `${normalizedValue.slice(
    0,
    maximumLength,
  )}…`;
}

function escapePathSegment(
  value: string,
): string {
  return value.replace(
    /\//gu,
    "\\/",
  );
}

function getNodeTypeLabel(
  node: Node,
): string {
  switch (node.nodeType) {
    case DOCUMENT_NODE:
      return "Document";

    case ELEMENT_NODE:
      return "Element";

    case TEXT_NODE:
      return "Text";

    case CDATA_SECTION_NODE:
      return "CDATA";

    case COMMENT_NODE:
      return "Comment";

    case PROCESSING_INSTRUCTION_NODE:
      return "Processing instruction";

    case DOCUMENT_TYPE_NODE:
      return "DOCTYPE";

    default:
      return "Node";
  }
}

function getNodeIcon(
  node: Node,
): string {
  switch (node.nodeType) {
    case DOCUMENT_NODE:
      return "📄";

    case ELEMENT_NODE:
      return "🏷️";

    case TEXT_NODE:
      return "📝";

    case CDATA_SECTION_NODE:
      return "📦";

    case COMMENT_NODE:
      return "💬";

    case PROCESSING_INSTRUCTION_NODE:
      return "⚙️";

    case DOCUMENT_TYPE_NODE:
      return "📜";

    default:
      return "•";
  }
}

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
        ELEMENT_NODE
      ) {
        return (
          siblingNode.nodeName ===
          node.nodeName
        );
      }

      if (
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

function createChildPath({
  parentPath,
  childNode,
}: {
  parentPath: string;
  childNode: Node;
}): string {
  const siblingIndex =
    getSameTypeSiblingIndex(
      childNode,
    );

  const normalizedParentPath =
    parentPath === "/"
      ? ""
      : parentPath;

  switch (childNode.nodeType) {
    case ELEMENT_NODE:
      return `${normalizedParentPath}/${escapePathSegment(
        childNode.nodeName,
      )}[${siblingIndex}]`;

    case TEXT_NODE:
      return `${normalizedParentPath}/text()[${siblingIndex}]`;

    case CDATA_SECTION_NODE:
      return `${normalizedParentPath}/cdata()[${siblingIndex}]`;

    case COMMENT_NODE:
      return `${normalizedParentPath}/comment()[${siblingIndex}]`;

    case PROCESSING_INSTRUCTION_NODE:
      return `${normalizedParentPath}/processing-instruction(${escapePathSegment(
        childNode.nodeName,
      )})[${siblingIndex}]`;

    case DOCUMENT_TYPE_NODE:
      return `${normalizedParentPath}/doctype(${escapePathSegment(
        childNode.nodeName,
      )})`;

    default:
      return `${normalizedParentPath}/node()[${siblingIndex}]`;
  }
}

function getNodePrimaryLabel(
  node: Node,
): string {
  switch (node.nodeType) {
    case DOCUMENT_NODE:
      return "XML Document";

    case ELEMENT_NODE:
      return `<${node.nodeName}>`;

    case TEXT_NODE:
      return "#text";

    case CDATA_SECTION_NODE:
      return "<![CDATA[]]>";

    case COMMENT_NODE:
      return "<!-- comment -->";

    case PROCESSING_INSTRUCTION_NODE:
      return `<?${node.nodeName}?>`;

    case DOCUMENT_TYPE_NODE:
      return `<!DOCTYPE ${node.nodeName}>`;

    default:
      return node.nodeName;
  }
}

function getNodePreview(
  node: Node,
): string {
  switch (node.nodeType) {
    case DOCUMENT_NODE:
      return "Parsed XML document";

    case ELEMENT_NODE: {
      const element =
        node as Element;

      const attributeCount =
        element.attributes.length;

      const childCount =
        getMeaningfulChildNodes(
          element,
        ).length;

      return `${attributeCount.toLocaleString()} attributes, ${childCount.toLocaleString()} child nodes`;
    }

    case TEXT_NODE:
    case CDATA_SECTION_NODE:
    case COMMENT_NODE:
      return normalizePreviewText(
        node.nodeValue ?? "",
      );

    case PROCESSING_INSTRUCTION_NODE: {
      const instruction =
        node as ProcessingInstruction;

      return normalizePreviewText(
        instruction.data,
      );
    }

    case DOCUMENT_TYPE_NODE: {
      const doctype =
        node as DocumentType;

      const identifiers = [
        doctype.publicId,
        doctype.systemId,
      ].filter(
        (value) =>
          value.trim().length >
          0,
      );

      return identifiers.length > 0
        ? identifiers.join(" · ")
        : "Document type declaration";
    }

    default:
      return normalizePreviewText(
        node.textContent ?? "",
      );
  }
}

function includesSearchQuery({
  value,
  query,
}: {
  value: string;
  query: string;
}): boolean {
  if (query.length === 0) {
    return false;
  }

  return value
    .toLocaleLowerCase()
    .includes(
      query.toLocaleLowerCase(),
    );
}

function XmlAttributeList({
  element,
  elementPath,
  searchQuery,
  onCopyPath,
  disabled,
}: {
  element: Element;
  elementPath: string;
  searchQuery: string;

  onCopyPath: (
    path: string,
  ) => void;

  disabled: boolean;
}) {
  const attributes =
    Array.from(
      element.attributes,
    );

  if (attributes.length === 0) {
    return null;
  }

  return (
    <div className="mt-2 space-y-2">
      {attributes.map(
        (attribute) => {
          const attributePath =
            `${elementPath}/@${escapePathSegment(
              attribute.name,
            )}`;

          const isHighlighted =
            includesSearchQuery({
              value:
                `${attribute.name} ${attribute.value} ${attributePath}`,

              query:
                searchQuery,
            });

          return (
            <div
              key={
                attributePath
              }
              className={`flex min-w-max items-start gap-3 rounded-lg border px-3 py-2 ${
                isHighlighted
                  ? "border-amber-300 bg-amber-50"
                  : "border-violet-200 bg-violet-50"
              }`}
            >
              <span
                aria-hidden="true"
                className="mt-0.5"
              >
                🔖
              </span>

              <div className="min-w-0 flex-1 font-mono text-xs leading-6">
                <span className="font-semibold text-violet-800">
                  {attribute.name}
                </span>

                <span className="text-gray-500">
                  =
                </span>

                <span className="break-all text-emerald-700">
                  &quot;
                  {attribute.value}
                  &quot;
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onCopyPath(
                    attributePath,
                  )
                }
                disabled={disabled}
                className="inline-flex min-h-8 shrink-0 items-center justify-center rounded-lg border border-violet-200 bg-white px-2.5 text-xs font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label={`Copy XML path ${attributePath}`}
              >
                Copy path
              </button>
            </div>
          );
        },
      )}
    </div>
  );
}

export default function XmlTreeNode({
  node,
  path,
  depth,
  expandedPaths,
  onToggle,
  onCopyPath,
  searchQuery = "",
  disabled = false,
}: XmlTreeNodeProps) {
  const childNodes =
    useMemo(
      () =>
        getMeaningfulChildNodes(
          node,
        ),
      [node],
    );

  const expandable =
    childNodes.length > 0;

  const isExpanded =
    expandedPaths.has(path);

  const primaryLabel =
    getNodePrimaryLabel(
      node,
    );

  const preview =
    getNodePreview(node);

  const isHighlighted =
    includesSearchQuery({
      value:
        `${primaryLabel} ${preview} ${path} ${getNodeTypeLabel(
          node,
        )}`,

      query:
        searchQuery,
    });

  const hasReachedDepthLimit =
    depth >=
    XML_TREE_MAX_RENDER_DEPTH;

  const element =
    node.nodeType ===
    ELEMENT_NODE
      ? (node as Element)
      : null;

  return (
    <li className="min-w-max">
      <div
        className={`rounded-xl border px-3 py-3 transition ${
          isHighlighted
            ? "border-amber-300 bg-amber-50 ring-2 ring-amber-100"
            : "border-gray-200 bg-white hover:border-blue-200 hover:bg-blue-50/40"
        }`}
      >
        <div className="flex items-start gap-3">
          {expandable &&
          !hasReachedDepthLimit ? (
            <button
              type="button"
              onClick={() =>
                onToggle(path)
              }
              disabled={disabled}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-bold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              aria-expanded={
                isExpanded
              }
              aria-label={
                isExpanded
                  ? `Collapse ${primaryLabel}`
                  : `Expand ${primaryLabel}`
              }
            >
              {isExpanded
                ? "−"
                : "+"}
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-gray-400"
            >
              •
            </span>
          )}

          <span
            aria-hidden="true"
            className="mt-1 text-lg"
          >
            {getNodeIcon(node)}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <code className="break-all font-mono text-sm font-semibold text-blue-800">
                {primaryLabel}
              </code>

              <span className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                {getNodeTypeLabel(
                  node,
                )}
              </span>

              {expandable && (
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                  {childNodes.length.toLocaleString()}{" "}
                  children
                </span>
              )}
            </div>

            {preview.length > 0 && (
              <p className="mt-1 max-w-4xl wrap-break-word text-xs leading-6 text-gray-600">
                {preview}
              </p>
            )}

            <p className="mt-2 break-all font-mono text-[11px] leading-5 text-gray-500">
              {path}
            </p>

            {element && (
              <XmlAttributeList
                element={element}
                elementPath={path}
                searchQuery={
                  searchQuery
                }
                onCopyPath={
                  onCopyPath
                }
                disabled={
                  disabled
                }
              />
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onCopyPath(path)
            }
            disabled={disabled}
            className="inline-flex min-h-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white px-2.5 text-xs font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={`Copy XML path ${path}`}
          >
            Copy path
          </button>
        </div>

        {hasReachedDepthLimit &&
          expandable && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3">
            <p className="text-xs font-semibold text-amber-950">
              Maximum tree depth reached
            </p>

            <p className="mt-1 text-xs leading-5 text-amber-800">
              Deeper nodes are hidden to
              protect browser performance.
            </p>
          </div>
        )}
      </div>

      {expandable &&
        isExpanded &&
        !hasReachedDepthLimit && (
          <ul className="ml-5 mt-3 space-y-3 border-l border-gray-300 pl-5">
            {childNodes.map(
              (
                childNode,
                childIndex,
              ) => {
                const childPath =
                  createChildPath({
                    parentPath:
                      path,

                    childNode,
                  });

                return (
                  <XmlTreeNode
                    key={`${childPath}-${childIndex}`}
                    node={
                      childNode
                    }
                    path={
                      childPath
                    }
                    depth={
                      depth + 1
                    }
                    expandedPaths={
                      expandedPaths
                    }
                    onToggle={
                      onToggle
                    }
                    onCopyPath={
                      onCopyPath
                    }
                    searchQuery={
                      searchQuery
                    }
                    disabled={
                      disabled
                    }
                  />
                );
              },
            )}
          </ul>
        )}
    </li>
  );
}