"use client";

import type {
  ChangeEvent,
} from "react";

import {
  ROBOTS_TXT_MAX_COMMENT_LENGTH,
  ROBOTS_TXT_MAX_HOST_LENGTH,
  ROBOTS_TXT_MAX_SITEMAP_URLS,
} from "@/lib/seo/robots-txt-generator-constants";

import type {
  RobotsTxtGlobalSettings,
} from "@/lib/seo/robots-txt-generator-types";

type RobotsTxtGlobalSettingsProps = {
  settings: RobotsTxtGlobalSettings;

  onSettingsChange: (
    nextSettings: RobotsTxtGlobalSettings,
  ) => void;

  disabled?: boolean;
};

export default function RobotsTxtGlobalSettings({
  settings,
  onSettingsChange,
  disabled = false,
}: RobotsTxtGlobalSettingsProps) {
  const hasReachedSitemapLimit =
    settings.sitemapUrls.length >=
    ROBOTS_TXT_MAX_SITEMAP_URLS;

  const handleHostChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    onSettingsChange({
      ...settings,
      host:
        event.target.value,
    });
  };

  const handleHeaderCommentChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    onSettingsChange({
      ...settings,
      headerComment:
        event.target.value,
    });
  };

  const handleFooterCommentChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    onSettingsChange({
      ...settings,
      footerComment:
        event.target.value,
    });
  };

  const handleSitemapChange = ({
    sitemapIndex,
    value,
  }: {
    sitemapIndex: number;
    value: string;
  }) => {
    onSettingsChange({
      ...settings,

      sitemapUrls:
        settings.sitemapUrls.map(
          (sitemapUrl, index) =>
            index === sitemapIndex
              ? value
              : sitemapUrl,
        ),
    });
  };

  const handleAddSitemap = () => {
    if (
      disabled ||
      hasReachedSitemapLimit
    ) {
      return;
    }

    onSettingsChange({
      ...settings,

      sitemapUrls: [
        ...settings.sitemapUrls,
        "",
      ],
    });
  };

  const handleRemoveSitemap = (
    sitemapIndex: number,
  ) => {
    if (disabled) {
      return;
    }

    const nextSitemapUrls =
      settings.sitemapUrls.filter(
        (_, index) =>
          index !== sitemapIndex,
      );

    onSettingsChange({
      ...settings,

      sitemapUrls:
        nextSitemapUrls.length > 0
          ? nextSitemapUrls
          : [""],
    });
  };

  return (
    <section
      aria-labelledby="robots-global-settings-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Global directives
        </p>

        <h2
          id="robots-global-settings-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Global robots.txt settings
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Add Sitemap and Host directives,
          plus optional comments that appear
          before or after the crawler groups.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        <section
          aria-labelledby="robots-sitemaps-heading"
          className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3
                id="robots-sitemaps-heading"
                className="text-base font-semibold text-gray-950"
              >
                Sitemap URLs
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Add complete HTTP or HTTPS
                URLs for XML sitemap files.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddSitemap}
              disabled={
                disabled ||
                hasReachedSitemapLimit
              }
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                +
              </span>

              Add Sitemap
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {settings.sitemapUrls.map(
              (
                sitemapUrl,
                sitemapIndex,
              ) => {
                const sitemapInputId =
                  `robots-sitemap-${sitemapIndex}`;

                return (
                  <div
                    key={sitemapInputId}
                    className="rounded-2xl border border-gray-200 bg-white p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="min-w-0 flex-1">
                        <label
                          htmlFor={
                            sitemapInputId
                          }
                          className="text-sm font-semibold text-gray-900"
                        >
                          Sitemap URL{" "}
                          {sitemapIndex + 1}
                        </label>

                        <input
                          id={sitemapInputId}
                          type="url"
                          value={sitemapUrl}
                          onChange={(
                            event,
                          ) => {
                            handleSitemapChange({
                              sitemapIndex,

                              value:
                                event.target
                                  .value,
                            });
                          }}
                          disabled={disabled}
                          placeholder="https://example.com/sitemap.xml"
                          autoCapitalize="off"
                          autoCorrect="off"
                          spellCheck={false}
                          className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 font-mono text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          handleRemoveSitemap(
                            sitemapIndex,
                          );
                        }}
                        disabled={disabled}
                        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span aria-hidden="true">
                          🗑️
                        </span>

                        Remove
                      </button>
                    </div>
                  </div>
                );
              },
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-gray-600">
              Empty Sitemap fields are
              ignored during generation.
            </p>

            <p className="text-xs font-medium text-gray-500">
              {settings.sitemapUrls.length}/
              {ROBOTS_TXT_MAX_SITEMAP_URLS}
            </p>
          </div>

          {hasReachedSitemapLimit && (
            <p className="mt-3 text-sm font-medium text-amber-700">
              The maximum of{" "}
              {ROBOTS_TXT_MAX_SITEMAP_URLS}{" "}
              Sitemap entries has been
              reached.
            </p>
          )}
        </section>

        <section
          aria-labelledby="robots-host-heading"
          className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
        >
          <h3
            id="robots-host-heading"
            className="text-base font-semibold text-gray-950"
          >
            Host directive
          </h3>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Host is supported inconsistently
            by crawlers. Leave this field
            empty unless the directive is
            specifically required.
          </p>

          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="robots-host"
                className="text-sm font-semibold text-gray-900"
              >
                Preferred hostname
              </label>

              <span className="text-xs text-gray-500">
                {settings.host.length}/
                {ROBOTS_TXT_MAX_HOST_LENGTH}
              </span>
            </div>

            <input
              id="robots-host"
              type="text"
              value={settings.host}
              onChange={handleHostChange}
              disabled={disabled}
              maxLength={
                ROBOTS_TXT_MAX_HOST_LENGTH
              }
              placeholder="example.com"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              className="mt-2 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 font-mono text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p className="mt-2 text-xs leading-5 text-gray-600">
              Enter only the hostname, such
              as{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
                example.com
              </code>
              . Protocols and paths will be
              removed during normalization.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="robots-comments-heading"
          className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
        >
          <h3
            id="robots-comments-heading"
            className="text-base font-semibold text-gray-950"
          >
            File comments
          </h3>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Comments help humans understand
            the file but do not change
            crawler behavior.
          </p>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="robots-header-comment"
                  className="text-sm font-semibold text-gray-900"
                >
                  Header comment
                </label>

                <span className="text-xs text-gray-500">
                  {
                    settings.headerComment
                      .length
                  }
                  /
                  {
                    ROBOTS_TXT_MAX_COMMENT_LENGTH
                  }
                </span>
              </div>

              <textarea
                id="robots-header-comment"
                value={
                  settings.headerComment
                }
                onChange={
                  handleHeaderCommentChange
                }
                disabled={disabled}
                maxLength={
                  ROBOTS_TXT_MAX_COMMENT_LENGTH
                }
                rows={5}
                placeholder="Search crawler configuration"
                className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm leading-6 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <p className="mt-2 text-xs leading-5 text-gray-600">
                Appears before the first
                crawler group.
              </p>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="robots-footer-comment"
                  className="text-sm font-semibold text-gray-900"
                >
                  Footer comment
                </label>

                <span className="text-xs text-gray-500">
                  {
                    settings.footerComment
                      .length
                  }
                  /
                  {
                    ROBOTS_TXT_MAX_COMMENT_LENGTH
                  }
                </span>
              </div>

              <textarea
                id="robots-footer-comment"
                value={
                  settings.footerComment
                }
                onChange={
                  handleFooterCommentChange
                }
                disabled={disabled}
                maxLength={
                  ROBOTS_TXT_MAX_COMMENT_LENGTH
                }
                rows={5}
                placeholder="Optional publishing note"
                className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm leading-6 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />

              <p className="mt-2 text-xs leading-5 text-gray-600">
                Appears after Host and
                Sitemap directives.
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="text-xl"
          >
            💡
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Sitemap directives are global
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-800">
              Sitemap and Host lines are
              generated after all crawler
              groups. They do not belong to
              a specific User-agent group.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}