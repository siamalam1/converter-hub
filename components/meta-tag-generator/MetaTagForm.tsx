"use client";

import type {
  ChangeEvent,
  ReactNode,
} from "react";

import {
  META_TAG_APPLICATION_NAME_MAX_LENGTH,
  META_TAG_AUTHOR_MAX_LENGTH,
  META_TAG_CHARSET_OPTIONS,
  META_TAG_DESCRIPTION_LIMITS,
  META_TAG_GENERATOR_MAX_LENGTH,
  META_TAG_KEYWORDS_MAX_LENGTH,
  META_TAG_LANGUAGE_OPTIONS,
  META_TAG_REFERRER_POLICY_OPTIONS,
  META_TAG_ROBOTS_FOLLOW_OPTIONS,
  META_TAG_ROBOTS_IMAGE_PREVIEW_OPTIONS,
  META_TAG_ROBOTS_INDEX_OPTIONS,
  META_TAG_ROBOTS_SNIPPET_OPTIONS,
  META_TAG_ROBOTS_VIDEO_PREVIEW_OPTIONS,
  META_TAG_TITLE_LIMITS,
  META_TAG_VIEWPORT_OPTIONS,
} from "@/lib/seo/meta-tag-generator-constants";

import {
  getDescriptionLengthStatus,
  getRawKeywordList,
  getTitleLengthStatus,
} from "@/lib/seo/meta-tag-generator-utils";

import type {
  MetaRobotsFollowOption,
  MetaRobotsImagePreviewOption,
  MetaRobotsIndexOption,
  MetaRobotsOptions,
  MetaRobotsSnippetOption,
  MetaRobotsVideoPreviewOption,
  MetaTagFormData,
  MetaTagLengthStatus,
  MetaTagSelectOption,
} from "@/lib/seo/meta-tag-generator-types";

type MetaTagFormProps = {
  formData: MetaTagFormData;

  onFormDataChange: (
    nextFormData: MetaTagFormData,
  ) => void;

  disabled?: boolean;
};

type FormSectionProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

type CharacterStatusProps = {
  currentLength: number;
  recommendedMinimum: number;
  recommendedMaximum: number;
  maximum: number;
  status: MetaTagLengthStatus;
};

type SelectFieldProps<
  TValue extends string,
> = {
  id: string;
  label: string;
  description: string;
  value: TValue;
  options: MetaTagSelectOption<TValue>[];

  onChange: (
    value: TValue,
  ) => void;

  disabled: boolean;
};

type RobotBooleanOptionProps = {
  id: string;
  label: string;
  description: string;
  checked: boolean;

  onChange: (
    checked: boolean,
  ) => void;

  disabled: boolean;
};

function FormSection({
  eyebrow,
  title,
  description,
  children,
}: FormSectionProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          {eyebrow}
        </p>

        <h2 className="mt-1 text-lg font-semibold text-gray-950">
          {title}
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          {description}
        </p>
      </div>

      <div className="mt-6">
        {children}
      </div>
    </section>
  );
}

function RequiredMarker() {
  return (
    <span
      aria-hidden="true"
      className="ml-1 text-red-600"
    >
      *
    </span>
  );
}

function CharacterStatus({
  currentLength,
  recommendedMinimum,
  recommendedMaximum,
  maximum,
  status,
}: CharacterStatusProps) {
  const statusLabel = {
    missing:
      "Required",
    "too-short":
      "May be too short",
    optimal:
      "Recommended length",
    "too-long":
      "May be too long",
  }[status];

  const statusClassName = {
    missing:
      "text-red-700",
    "too-short":
      "text-amber-700",
    optimal:
      "text-emerald-700",
    "too-long":
      "text-red-700",
  }[status];

  return (
    <div className="mt-2 flex flex-col gap-1 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <p className={statusClassName}>
        <span className="font-semibold">
          {statusLabel}
        </span>

        {" · "}

        Recommended:{" "}
        {recommendedMinimum}–
        {recommendedMaximum} characters
      </p>

      <p
        className={
          currentLength > maximum
            ? "font-semibold text-red-700"
            : "text-gray-500"
        }
      >
        {currentLength.toLocaleString()} /{" "}
        {maximum.toLocaleString()}
      </p>
    </div>
  );
}

function SelectField<
  TValue extends string,
>({
  id,
  label,
  description,
  value,
  options,
  onChange,
  disabled,
}: SelectFieldProps<TValue>) {
  const selectedOption =
    options.find(
      (option) =>
        option.value === value,
    );

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-gray-950"
      >
        {label}
      </label>

      <p
        id={`${id}-description`}
        className="mt-1 text-sm leading-6 text-gray-600"
      >
        {description}
      </p>

      <select
        id={id}
        value={value}
        onChange={(event) => {
          onChange(
            event.target.value as TValue,
          );
        }}
        disabled={disabled}
        aria-describedby={`${id}-description ${id}-selected-description`}
        className="mt-3 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
      >
        {options.map(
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

      {selectedOption?.description && (
        <p
          id={`${id}-selected-description`}
          className="mt-2 text-xs leading-5 text-gray-500"
        >
          {
            selectedOption.description
          }
        </p>
      )}
    </div>
  );
}

function RobotBooleanOption({
  id,
  label,
  description,
  checked,
  onChange,
  disabled,
}: RobotBooleanOptionProps) {
  return (
    <label
      htmlFor={id}
      className={`flex items-start gap-3 rounded-2xl border p-4 transition ${
        checked
          ? "border-blue-300 bg-blue-50"
          : "border-gray-200 bg-white hover:border-blue-200"
      } ${
        disabled
          ? "cursor-not-allowed opacity-60"
          : "cursor-pointer"
      }`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          onChange(
            event.target.checked,
          );
        }}
        disabled={disabled}
        className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
      />

      <span>
        <span className="block text-sm font-semibold text-gray-950">
          {label}
        </span>

        <span className="mt-1 block text-sm leading-6 text-gray-600">
          {description}
        </span>
      </span>
    </label>
  );
}

export default function MetaTagForm({
  formData,
  onFormDataChange,
  disabled = false,
}: MetaTagFormProps) {
  const titleLength =
    formData.title.length;

  const descriptionLength =
    formData.description.length;

  const keywordCount =
    getRawKeywordList(
      formData.keywords,
    ).length;

  const titleStatus =
    getTitleLengthStatus(
      formData.title,
    );

  const descriptionStatus =
    getDescriptionLengthStatus(
      formData.description,
    );

  const updateField = <
    TField extends keyof Omit<
      MetaTagFormData,
      "robots"
    >,
  >(
    field: TField,
    value: MetaTagFormData[TField],
  ) => {
    onFormDataChange({
      ...formData,
      [field]:
        value,
    });
  };

  const updateRobots = (
    nextRobots:
      MetaRobotsOptions,
  ) => {
    onFormDataChange({
      ...formData,

      robots:
        nextRobots,
    });
  };

  const updateRobotField = <
    TField extends keyof MetaRobotsOptions,
  >(
    field: TField,
    value:
      MetaRobotsOptions[TField],
  ) => {
    updateRobots({
      ...formData.robots,
      [field]:
        value,
    });
  };

  const handleTextInputChange =
    (
      field: keyof Omit<
        MetaTagFormData,
        "robots"
      >,
    ) =>
    (
      event: ChangeEvent<
        HTMLInputElement |
        HTMLTextAreaElement
      >,
    ) => {
      updateField(
        field,
        event.target.value,
      );
    };

  return (
    <div className="space-y-6">
      <FormSection
        eyebrow="Essential metadata"
        title="Search title and description"
        description="Add the primary information search engines may use when presenting this page in search results."
      >
        <div className="grid gap-6">
          <div>
            <label
              htmlFor="meta-tag-title"
              className="block text-sm font-semibold text-gray-950"
            >
              Page title
              <RequiredMarker />
            </label>

            <p
              id="meta-tag-title-description"
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Write a unique and descriptive
              title for the page. Important
              words should appear naturally
              near the beginning.
            </p>

            <input
              id="meta-tag-title"
              type="text"
              value={formData.title}
              onChange={
                handleTextInputChange(
                  "title",
                )
              }
              disabled={disabled}
              maxLength={
                META_TAG_TITLE_LIMITS.maximum
              }
              required
              autoComplete="off"
              placeholder="Free Online Meta Tag Generator | AM Converter Tools"
              aria-describedby="meta-tag-title-description meta-tag-title-status"
              className="mt-3 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <div id="meta-tag-title-status">
              <CharacterStatus
                currentLength={
                  titleLength
                }
                recommendedMinimum={
                  META_TAG_TITLE_LIMITS.recommendedMinimum
                }
                recommendedMaximum={
                  META_TAG_TITLE_LIMITS.recommendedMaximum
                }
                maximum={
                  META_TAG_TITLE_LIMITS.maximum
                }
                status={
                  titleStatus
                }
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="meta-tag-description"
              className="block text-sm font-semibold text-gray-950"
            >
              Meta description
              <RequiredMarker />
            </label>

            <p
              id="meta-tag-description-description"
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Summarize the page clearly,
              explain its benefit and avoid
              repeating the title word for
              word.
            </p>

            <textarea
              id="meta-tag-description"
              value={
                formData.description
              }
              onChange={
                handleTextInputChange(
                  "description",
                )
              }
              disabled={disabled}
              maxLength={
                META_TAG_DESCRIPTION_LIMITS.maximum
              }
              required
              rows={5}
              placeholder="Generate optimized HTML meta tags, review title and description length, preview search results and copy production-ready code."
              aria-describedby="meta-tag-description-description meta-tag-description-status"
              className="mt-3 min-h-32 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-7 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <div id="meta-tag-description-status">
              <CharacterStatus
                currentLength={
                  descriptionLength
                }
                recommendedMinimum={
                  META_TAG_DESCRIPTION_LIMITS.recommendedMinimum
                }
                recommendedMaximum={
                  META_TAG_DESCRIPTION_LIMITS.recommendedMaximum
                }
                maximum={
                  META_TAG_DESCRIPTION_LIMITS.maximum
                }
                status={
                  descriptionStatus
                }
              />
            </div>
          </div>
        </div>
      </FormSection>

      <FormSection
        eyebrow="Content details"
        title="Keywords and authorship"
        description="Add optional descriptive details for the document. Keep keywords focused and directly relevant to the page."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label
              htmlFor="meta-tag-keywords"
              className="block text-sm font-semibold text-gray-950"
            >
              Keywords
            </label>

            <p
              id="meta-tag-keywords-description"
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Separate phrases using commas,
              semicolons or new lines.
              Duplicate values will be
              removed from generated output.
            </p>

            <textarea
              id="meta-tag-keywords"
              value={
                formData.keywords
              }
              onChange={
                handleTextInputChange(
                  "keywords",
                )
              }
              disabled={disabled}
              maxLength={
                META_TAG_KEYWORDS_MAX_LENGTH
              }
              rows={4}
              placeholder="meta tag generator, SEO metadata, HTML tags, search preview"
              aria-describedby="meta-tag-keywords-description meta-tag-keywords-status"
              className="mt-3 min-h-28 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-7 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <div
              id="meta-tag-keywords-status"
              className="mt-2 flex flex-col gap-1 text-xs text-gray-500 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            >
              <p>
                <span className="font-semibold text-gray-700">
                  {keywordCount.toLocaleString()}
                </span>{" "}
                keyword{" "}
                {keywordCount === 1
                  ? "entry"
                  : "entries"}
              </p>

              <p>
                {
                  formData.keywords.length
                }{" "}
                /{" "}
                {
                  META_TAG_KEYWORDS_MAX_LENGTH
                }{" "}
                characters
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="meta-tag-author"
              className="block text-sm font-semibold text-gray-950"
            >
              Author
            </label>

            <p
              id="meta-tag-author-description"
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Add the person,
              organization or editorial
              team responsible for the
              content.
            </p>

            <input
              id="meta-tag-author"
              type="text"
              value={
                formData.author
              }
              onChange={
                handleTextInputChange(
                  "author",
                )
              }
              disabled={disabled}
              maxLength={
                META_TAG_AUTHOR_MAX_LENGTH
              }
              autoComplete="name"
              placeholder="Author or organization name"
              aria-describedby="meta-tag-author-description"
              className="mt-3 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />
          </div>

          <div>
            <label
              htmlFor="meta-tag-canonical-url"
              className="block text-sm font-semibold text-gray-950"
            >
              Canonical URL
            </label>

            <p
              id="meta-tag-canonical-url-description"
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Use the preferred absolute
              HTTP or HTTPS URL for this
              page.
            </p>

            <input
              id="meta-tag-canonical-url"
              type="url"
              value={
                formData.canonicalUrl
              }
              onChange={
                handleTextInputChange(
                  "canonicalUrl",
                )
              }
              disabled={disabled}
              autoComplete="url"
              inputMode="url"
              placeholder="https://example.com/page"
              aria-describedby="meta-tag-canonical-url-description"
              className="mt-3 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        eyebrow="Document configuration"
        title="Language, encoding and viewport"
        description="Configure browser-facing document metadata used for text encoding, language interpretation and responsive rendering."
      >
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          <SelectField
            id="meta-tag-language"
            label="Document language"
            description="Choose the main language used by the page content."
            value={formData.language}
            options={
              META_TAG_LANGUAGE_OPTIONS
            }
            onChange={(value) => {
              updateField(
                "language",
                value,
              );
            }}
            disabled={disabled}
          />

          <SelectField
            id="meta-tag-charset"
            label="Character encoding"
            description="UTF-8 is recommended for most modern websites."
            value={formData.charset}
            options={
              META_TAG_CHARSET_OPTIONS
            }
            onChange={(value) => {
              updateField(
                "charset",
                value,
              );
            }}
            disabled={disabled}
          />

          <SelectField
            id="meta-tag-viewport"
            label="Viewport configuration"
            description="Choose how the page should scale across mobile and desktop screens."
            value={formData.viewport}
            options={
              META_TAG_VIEWPORT_OPTIONS
            }
            onChange={(value) => {
              updateField(
                "viewport",
                value,
              );
            }}
            disabled={disabled}
          />

          <div>
            <label
              htmlFor="meta-tag-theme-color"
              className="block text-sm font-semibold text-gray-950"
            >
              Theme color
            </label>

            <p
              id="meta-tag-theme-color-description"
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Set a browser-interface color
              for supported devices and
              installed web applications.
            </p>

            <div className="mt-3 flex gap-3">
              <input
                id="meta-tag-theme-color-picker"
                type="color"
                value={
                  formData.themeColor ||
                  "#ffffff"
                }
                onChange={(event) => {
                  updateField(
                    "themeColor",
                    event.target.value,
                  );
                }}
                disabled={disabled}
                aria-label="Choose theme color"
                className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-gray-300 bg-white p-1 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <input
                id="meta-tag-theme-color"
                type="text"
                value={
                  formData.themeColor
                }
                onChange={
                  handleTextInputChange(
                    "themeColor",
                  )
                }
                disabled={disabled}
                placeholder="#2563eb"
                pattern="^#[0-9A-Fa-f]{6}$"
                aria-describedby="meta-tag-theme-color-description"
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-3 py-2.5 font-mono text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="meta-tag-application-name"
              className="block text-sm font-semibold text-gray-950"
            >
              Application name
            </label>

            <p
              id="meta-tag-application-name-description"
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Add the website or web
              application name when
              relevant.
            </p>

            <input
              id="meta-tag-application-name"
              type="text"
              value={
                formData.applicationName
              }
              onChange={
                handleTextInputChange(
                  "applicationName",
                )
              }
              disabled={disabled}
              maxLength={
                META_TAG_APPLICATION_NAME_MAX_LENGTH
              }
              placeholder="AM Converter Tools"
              aria-describedby="meta-tag-application-name-description"
              className="mt-3 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />
          </div>

          <div>
            <label
              htmlFor="meta-tag-generator-name"
              className="block text-sm font-semibold text-gray-950"
            >
              Generator name
            </label>

            <p
              id="meta-tag-generator-name-description"
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Identify the software or
              system used to generate the
              page.
            </p>

            <input
              id="meta-tag-generator-name"
              type="text"
              value={
                formData.generator
              }
              onChange={
                handleTextInputChange(
                  "generator",
                )
              }
              disabled={disabled}
              maxLength={
                META_TAG_GENERATOR_MAX_LENGTH
              }
              placeholder="AM Converter Tools Meta Tag Generator"
              aria-describedby="meta-tag-generator-name-description"
              className="mt-3 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />
          </div>

          <div className="lg:col-span-2 xl:col-span-3">
            <SelectField
              id="meta-tag-referrer-policy"
              label="Referrer policy"
              description="Control how much referring-page information the browser sends during navigation and resource requests."
              value={
                formData.referrerPolicy
              }
              options={
                META_TAG_REFERRER_POLICY_OPTIONS
              }
              onChange={(value) => {
                updateField(
                  "referrerPolicy",
                  value,
                );
              }}
              disabled={disabled}
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        eyebrow="Crawler directives"
        title="Robots and search visibility"
        description="Control indexing, link following, cached copies, snippets and media previews. Use restrictive directives carefully."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <SelectField<MetaRobotsIndexOption>
            id="meta-robots-index"
            label="Indexing"
            description="Choose whether search engines may include this page in search results."
            value={
              formData.robots.index
            }
            options={
              META_TAG_ROBOTS_INDEX_OPTIONS
            }
            onChange={(value) => {
              updateRobotField(
                "index",
                value,
              );
            }}
            disabled={disabled}
          />

          <SelectField<MetaRobotsFollowOption>
            id="meta-robots-follow"
            label="Link following"
            description="Choose whether search engines may follow links found on the page."
            value={
              formData.robots.follow
            }
            options={
              META_TAG_ROBOTS_FOLLOW_OPTIONS
            }
            onChange={(value) => {
              updateRobotField(
                "follow",
                value,
              );
            }}
            disabled={disabled}
          />

          <SelectField<MetaRobotsSnippetOption>
            id="meta-robots-snippet"
            label="Search-result snippet"
            description="Control whether text snippets may appear in search results."
            value={
              formData.robots.snippet
            }
            options={
              META_TAG_ROBOTS_SNIPPET_OPTIONS
            }
            onChange={(value) => {
              updateRobotField(
                "snippet",
                value,
              );
            }}
            disabled={disabled}
          />

          <SelectField<MetaRobotsImagePreviewOption>
            id="meta-robots-image-preview"
            label="Image preview"
            description="Control the permitted size of image previews in search results."
            value={
              formData.robots.imagePreview
            }
            options={
              META_TAG_ROBOTS_IMAGE_PREVIEW_OPTIONS
            }
            onChange={(value) => {
              updateRobotField(
                "imagePreview",
                value,
              );
            }}
            disabled={disabled}
          />

          <SelectField<MetaRobotsVideoPreviewOption>
            id="meta-robots-video-preview"
            label="Video preview"
            description="Control whether video previews may appear in search results."
            value={
              formData.robots.videoPreview
            }
            options={
              META_TAG_ROBOTS_VIDEO_PREVIEW_OPTIONS
            }
            onChange={(value) => {
              updateRobotField(
                "videoPreview",
                value,
              );
            }}
            disabled={disabled}
          />
        </div>

        <div className="mt-7">
          <h3 className="text-sm font-semibold text-gray-950">
            Additional crawler controls
          </h3>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Toggle optional directives that
            affect cached copies, images and
            translated search-result
            versions.
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <RobotBooleanOption
              id="meta-robots-archive"
              label="Allow cached copies"
              description="Use archive instead of noarchive."
              checked={
                formData.robots.archive
              }
              onChange={(checked) => {
                updateRobotField(
                  "archive",
                  checked,
                );
              }}
              disabled={disabled}
            />

            <RobotBooleanOption
              id="meta-robots-image-index"
              label="Allow image indexing"
              description="Use imageindex instead of noimageindex."
              checked={
                formData.robots.imageIndex
              }
              onChange={(checked) => {
                updateRobotField(
                  "imageIndex",
                  checked,
                );
              }}
              disabled={disabled}
            />

            <RobotBooleanOption
              id="meta-robots-translate"
              label="Allow translated results"
              description="Use translate instead of notranslate."
              checked={
                formData.robots.translate
              }
              onChange={(checked) => {
                updateRobotField(
                  "translate",
                  checked,
                );
              }}
              disabled={disabled}
            />
          </div>
        </div>

        {formData.robots.index ===
          "noindex" && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="text-xl"
              >
                ⚠️
              </span>

              <div>
                <p className="text-sm font-semibold text-amber-950">
                  This page is configured
                  as noindex
                </p>

                <p className="mt-1 text-sm leading-6 text-amber-800">
                  Search engines are being
                  asked not to include the
                  page in search results.
                  Confirm that this is
                  intentional before
                  publishing.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Current robots directives
          </p>

          <code className="mt-2 block wrap-break-word font-mono text-sm leading-7 text-gray-800">
            {[
              formData.robots.index,
              formData.robots.follow,

              formData.robots.archive
                ? "archive"
                : "noarchive",

              formData.robots.imageIndex
                ? "imageindex"
                : "noimageindex",

              formData.robots.snippet,
              formData.robots.imagePreview,
              formData.robots.videoPreview,

              formData.robots.translate
                ? "translate"
                : "notranslate",
            ].join(", ")}
          </code>
        </div>
      </FormSection>
    </div>
  );
}
