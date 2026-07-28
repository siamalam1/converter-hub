"use client";

import {
  useId,
  useState,
} from "react";

import {
  OPEN_GRAPH_ARTICLE_SECTION_MAX_LENGTH,
  OPEN_GRAPH_ARTICLE_TAG_MAX_LENGTH,
  OPEN_GRAPH_MAX_ARTICLE_AUTHORS,
  OPEN_GRAPH_MAX_ARTICLE_TAGS,
  OPEN_GRAPH_PROFILE_NAME_MAX_LENGTH,
  OPEN_GRAPH_PROFILE_USERNAME_MAX_LENGTH,
} from "@/lib/seo/open-graph-generator-constants";

import {
  normalizeOpenGraphUrl,
  normalizeOpenGraphWhitespace,
} from "@/lib/seo/open-graph-generator-utils";

import type {
  OpenGraphArticleData,
  OpenGraphProfileData,
  OpenGraphType,
} from "@/lib/seo/open-graph-generator-types";

type OpenGraphArticleFieldsProps = {
  openGraphType: OpenGraphType;
  articleData: OpenGraphArticleData;
  profileData: OpenGraphProfileData;
  onArticleDataChange: (
    nextArticleData: OpenGraphArticleData,
  ) => void;
  onProfileDataChange: (
    nextProfileData: OpenGraphProfileData,
  ) => void;
  disabled?: boolean;
};

type CharacterStatusProps = {
  currentLength: number;
  maximumLength: number;
};

function CharacterStatus({
  currentLength,
  maximumLength,
}: CharacterStatusProps) {
  return (
    <p
      className={`mt-2 text-xs ${
        currentLength > 0
          ? "text-emerald-700"
          : "text-gray-500"
      }`}
    >
      {currentLength.toLocaleString()} /{" "}
      {maximumLength.toLocaleString()}{" "}
      characters
    </p>
  );
}

export default function OpenGraphArticleFields({
  openGraphType,
  articleData,
  profileData,
  onArticleDataChange,
  onProfileDataChange,
  disabled = false,
}: OpenGraphArticleFieldsProps) {
  const componentId =
    useId();

  const publishedTimeId =
    `${componentId}-published-time`;

  const modifiedTimeId =
    `${componentId}-modified-time`;

  const expirationTimeId =
    `${componentId}-expiration-time`;

  const authorUrlId =
    `${componentId}-author-url`;

  const articleSectionId =
    `${componentId}-article-section`;

  const articleTagId =
    `${componentId}-article-tag`;

  const profileFirstNameId =
    `${componentId}-profile-first-name`;

  const profileLastNameId =
    `${componentId}-profile-last-name`;

  const profileUsernameId =
    `${componentId}-profile-username`;

  const profileGenderId =
    `${componentId}-profile-gender`;

  const [
    authorUrlInput,
    setAuthorUrlInput,
  ] =
    useState("");

  const [
    articleTagInput,
    setArticleTagInput,
  ] =
    useState("");

  const isArticleType =
    openGraphType === "article";

  const isProfileType =
    openGraphType === "profile";

  const hasReachedAuthorLimit =
    articleData.authorUrls.length >=
    OPEN_GRAPH_MAX_ARTICLE_AUTHORS;

  const hasReachedTagLimit =
    articleData.tags.length >=
    OPEN_GRAPH_MAX_ARTICLE_TAGS;

  const normalizedAuthorUrl =
    normalizeOpenGraphUrl(
      authorUrlInput,
    );

  const normalizedArticleTag =
    normalizeOpenGraphWhitespace(
      articleTagInput,
    );

  const hasDuplicateAuthor =
    Boolean(
      normalizedAuthorUrl &&
        articleData.authorUrls.some(
          (authorUrl) =>
            normalizeOpenGraphUrl(
              authorUrl,
            ).toLowerCase() ===
            normalizedAuthorUrl.toLowerCase(),
        ),
    );

  const hasDuplicateTag =
    Boolean(
      normalizedArticleTag &&
        articleData.tags.some(
          (tag) =>
            normalizeOpenGraphWhitespace(
              tag,
            ).toLowerCase() ===
            normalizedArticleTag.toLowerCase(),
        ),
    );

  const updateArticleData = (
    partialData: Partial<OpenGraphArticleData>,
  ) => {
    onArticleDataChange({
      ...articleData,
      ...partialData,
    });
  };

  const updateProfileData = (
    partialData: Partial<OpenGraphProfileData>,
  ) => {
    onProfileDataChange({
      ...profileData,
      ...partialData,
    });
  };

  const handleAddAuthor = () => {
    if (
      disabled ||
      !normalizedAuthorUrl ||
      hasReachedAuthorLimit ||
      hasDuplicateAuthor
    ) {
      return;
    }

    updateArticleData({
      authorUrls: [
        ...articleData.authorUrls,
        normalizedAuthorUrl,
      ],
    });

    setAuthorUrlInput(
      "",
    );
  };

  const handleRemoveAuthor = (
    authorIndex: number,
  ) => {
    if (disabled) {
      return;
    }

    updateArticleData({
      authorUrls:
        articleData.authorUrls.filter(
          (
            _authorUrl,
            index,
          ) =>
            index !==
            authorIndex,
        ),
    });
  };

  const handleAddArticleTag = () => {
    if (
      disabled ||
      !normalizedArticleTag ||
      normalizedArticleTag.length >
        OPEN_GRAPH_ARTICLE_TAG_MAX_LENGTH ||
      hasReachedTagLimit ||
      hasDuplicateTag
    ) {
      return;
    }

    updateArticleData({
      tags: [
        ...articleData.tags,
        normalizedArticleTag,
      ],
    });

    setArticleTagInput(
      "",
    );
  };

  const handleRemoveArticleTag = (
    tagIndex: number,
  ) => {
    if (disabled) {
      return;
    }

    updateArticleData({
      tags:
        articleData.tags.filter(
          (
            _tag,
            index,
          ) =>
            index !==
            tagIndex,
        ),
    });
  };

  const handleAuthorKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      event.key !== "Enter"
    ) {
      return;
    }

    event.preventDefault();

    handleAddAuthor();
  };

  const handleArticleTagKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      event.key !== "Enter"
    ) {
      return;
    }

    event.preventDefault();

    handleAddArticleTag();
  };

  return (
    <section
      aria-labelledby="open-graph-type-specific-fields-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Type-specific metadata
        </p>

        <h2
          id="open-graph-type-specific-fields-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Article and profile fields
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          The available metadata changes
          according to the selected Open Graph
          content type.
        </p>
      </div>

      {isArticleType && (
        <div className="mt-6 space-y-7">
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-950">
              Article metadata enabled
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              These values generate properties
              from the article namespace because
              og:type is currently set to
              article.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div>
              <label
                htmlFor={publishedTimeId}
                className="text-sm font-semibold text-gray-900"
              >
                Published time
              </label>

              <input
                id={publishedTimeId}
                type="datetime-local"
                value={
                  articleData.publishedTime
                }
                onChange={(event) => {
                  updateArticleData({
                    publishedTime:
                      event.target.value,
                  });
                }}
                disabled={disabled}
                className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Generates
                article:published_time.
              </p>
            </div>

            <div>
              <label
                htmlFor={modifiedTimeId}
                className="text-sm font-semibold text-gray-900"
              >
                Modified time
              </label>

              <input
                id={modifiedTimeId}
                type="datetime-local"
                value={
                  articleData.modifiedTime
                }
                onChange={(event) => {
                  updateArticleData({
                    modifiedTime:
                      event.target.value,
                  });
                }}
                disabled={disabled}
                className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Use only for meaningful content
                updates.
              </p>
            </div>

            <div>
              <label
                htmlFor={expirationTimeId}
                className="text-sm font-semibold text-gray-900"
              >
                Expiration time
              </label>

              <input
                id={expirationTimeId}
                type="datetime-local"
                value={
                  articleData.expirationTime
                }
                onChange={(event) => {
                  updateArticleData({
                    expirationTime:
                      event.target.value,
                  });
                }}
                disabled={disabled}
                className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Optional for content with a
                planned expiration date.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <label
                  htmlFor={authorUrlId}
                  className="text-sm font-semibold text-gray-900"
                >
                  Article author URLs
                </label>

                <p className="mt-1 text-xs leading-5 text-gray-600">
                  Add absolute URLs for author
                  profile pages.
                </p>
              </div>

              <span className="shrink-0 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
                {articleData.authorUrls.length.toLocaleString()}{" "}
                /{" "}
                {OPEN_GRAPH_MAX_ARTICLE_AUTHORS.toLocaleString()}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                id={authorUrlId}
                type="url"
                value={
                  authorUrlInput
                }
                onChange={(event) => {
                  setAuthorUrlInput(
                    event.target.value,
                  );
                }}
                onKeyDown={
                  handleAuthorKeyDown
                }
                disabled={
                  disabled ||
                  hasReachedAuthorLimit
                }
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="https://example.com/authors/editor"
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <button
                type="button"
                onClick={
                  handleAddAuthor
                }
                disabled={
                  disabled ||
                  hasReachedAuthorLimit ||
                  !normalizedAuthorUrl ||
                  hasDuplicateAuthor
                }
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span aria-hidden="true">
                  +
                </span>

                Add author
              </button>
            </div>

            {hasDuplicateAuthor && (
              <p className="mt-3 text-sm font-medium text-amber-700">
                This author URL has already
                been added.
              </p>
            )}

            {articleData.authorUrls.length >
            0 ? (
              <div className="mt-4 space-y-2">
                {articleData.authorUrls.map(
                  (
                    authorUrl,
                    authorIndex,
                  ) => (
                    <div
                      key={`${authorUrl}-${authorIndex}`}
                      className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-3"
                    >
                      <code className="min-w-0 flex-1 break-all font-mono text-xs leading-5 text-gray-700">
                        {authorUrl}
                      </code>

                      <button
                        type="button"
                        onClick={() => {
                          handleRemoveAuthor(
                            authorIndex,
                          );
                        }}
                        disabled={disabled}
                        aria-label={`Remove author URL ${authorUrl}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span aria-hidden="true">
                          ×
                        </span>
                      </button>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
                No article author has been
                added.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={articleSectionId}
              className="text-sm font-semibold text-gray-900"
            >
              Article section
            </label>

            <input
              id={articleSectionId}
              type="text"
              value={
                articleData.section
              }
              onChange={(event) => {
                updateArticleData({
                  section:
                    event.target.value,
                });
              }}
              maxLength={
                OPEN_GRAPH_ARTICLE_SECTION_MAX_LENGTH
              }
              disabled={disabled}
              placeholder="Technology"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <CharacterStatus
              currentLength={
                articleData.section.length
              }
              maximumLength={
                OPEN_GRAPH_ARTICLE_SECTION_MAX_LENGTH
              }
            />
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <label
                  htmlFor={articleTagId}
                  className="text-sm font-semibold text-gray-900"
                >
                  Article tags
                </label>

                <p className="mt-1 text-xs leading-5 text-gray-600">
                  Add relevant topics or
                  keywords individually.
                </p>
              </div>

              <span className="shrink-0 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">
                {articleData.tags.length.toLocaleString()}{" "}
                /{" "}
                {OPEN_GRAPH_MAX_ARTICLE_TAGS.toLocaleString()}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                id={articleTagId}
                type="text"
                value={
                  articleTagInput
                }
                onChange={(event) => {
                  setArticleTagInput(
                    event.target.value,
                  );
                }}
                onKeyDown={
                  handleArticleTagKeyDown
                }
                maxLength={
                  OPEN_GRAPH_ARTICLE_TAG_MAX_LENGTH
                }
                disabled={
                  disabled ||
                  hasReachedTagLimit
                }
                placeholder="Open Graph"
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <button
                type="button"
                onClick={
                  handleAddArticleTag
                }
                disabled={
                  disabled ||
                  hasReachedTagLimit ||
                  !normalizedArticleTag ||
                  hasDuplicateTag
                }
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span aria-hidden="true">
                  +
                </span>

                Add tag
              </button>
            </div>

            {hasDuplicateTag && (
              <p className="mt-3 text-sm font-medium text-amber-700">
                This article tag has already
                been added.
              </p>
            )}

            {articleData.tags.length >
            0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {articleData.tags.map(
                  (
                    tag,
                    tagIndex,
                  ) => (
                    <div
                      key={`${tag}-${tagIndex}`}
                      className="inline-flex min-h-10 items-center overflow-hidden rounded-full border border-blue-200 bg-white"
                    >
                      <span className="px-3 py-2 text-xs font-semibold text-blue-800">
                        {tag}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          handleRemoveArticleTag(
                            tagIndex,
                          );
                        }}
                        disabled={disabled}
                        aria-label={`Remove article tag ${tag}`}
                        className="inline-flex h-10 w-10 items-center justify-center border-l border-blue-200 text-blue-700 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span aria-hidden="true">
                          ×
                        </span>
                      </button>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
                No article tag has been added.
              </p>
            )}
          </div>
        </div>
      )}

      {isProfileType && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4">
            <p className="text-sm font-semibold text-violet-950">
              Profile metadata enabled
            </p>

            <p className="mt-1 text-sm leading-6 text-violet-800">
              These values generate properties
              from the profile namespace because
              og:type is currently set to
              profile.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <label
                htmlFor={profileFirstNameId}
                className="text-sm font-semibold text-gray-900"
              >
                First name
              </label>

              <input
                id={profileFirstNameId}
                type="text"
                value={
                  profileData.firstName
                }
                onChange={(event) => {
                  updateProfileData({
                    firstName:
                      event.target.value,
                  });
                }}
                maxLength={
                  OPEN_GRAPH_PROFILE_NAME_MAX_LENGTH
                }
                disabled={disabled}
                autoComplete="given-name"
                placeholder="Alex"
                className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <CharacterStatus
                currentLength={
                  profileData.firstName.length
                }
                maximumLength={
                  OPEN_GRAPH_PROFILE_NAME_MAX_LENGTH
                }
              />
            </div>

            <div>
              <label
                htmlFor={profileLastNameId}
                className="text-sm font-semibold text-gray-900"
              >
                Last name
              </label>

              <input
                id={profileLastNameId}
                type="text"
                value={
                  profileData.lastName
                }
                onChange={(event) => {
                  updateProfileData({
                    lastName:
                      event.target.value,
                  });
                }}
                maxLength={
                  OPEN_GRAPH_PROFILE_NAME_MAX_LENGTH
                }
                disabled={disabled}
                autoComplete="family-name"
                placeholder="Morgan"
                className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <CharacterStatus
                currentLength={
                  profileData.lastName.length
                }
                maximumLength={
                  OPEN_GRAPH_PROFILE_NAME_MAX_LENGTH
                }
              />
            </div>

            <div>
              <label
                htmlFor={profileUsernameId}
                className="text-sm font-semibold text-gray-900"
              >
                Username
              </label>

              <input
                id={profileUsernameId}
                type="text"
                value={
                  profileData.username
                }
                onChange={(event) => {
                  updateProfileData({
                    username:
                      event.target.value,
                  });
                }}
                maxLength={
                  OPEN_GRAPH_PROFILE_USERNAME_MAX_LENGTH
                }
                disabled={disabled}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="alexmorgan"
                className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <CharacterStatus
                currentLength={
                  profileData.username.length
                }
                maximumLength={
                  OPEN_GRAPH_PROFILE_USERNAME_MAX_LENGTH
                }
              />
            </div>

            <div>
              <label
                htmlFor={profileGenderId}
                className="text-sm font-semibold text-gray-900"
              >
                Gender
              </label>

              <input
                id={profileGenderId}
                type="text"
                value={
                  profileData.gender
                }
                onChange={(event) => {
                  updateProfileData({
                    gender:
                      event.target.value,
                  });
                }}
                maxLength={
                  OPEN_GRAPH_PROFILE_NAME_MAX_LENGTH
                }
                disabled={disabled}
                placeholder="Optional profile value"
                className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Generates the optional
                profile:gender property.
              </p>
            </div>
          </div>
        </div>
      )}

      {!isArticleType &&
        !isProfileType && (
          <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-200 text-2xl">
              <span aria-hidden="true">
                🧩
              </span>
            </div>

            <h3 className="mt-4 text-base font-semibold text-gray-950">
              No additional fields for this type
            </h3>

            <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
              The selected type is{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-gray-800">
                {openGraphType}
              </code>
              . Article fields appear for the
              article type, while profile fields
              appear for the profile type.
            </p>
          </div>
        )}

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-xl"
          >
            ℹ️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Type-specific output
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Article metadata is generated only
              when og:type is article. Profile
              metadata is generated only when
              og:type is profile. Values stored
              in inactive sections remain in the
              form but are excluded from the
              generated HTML.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}