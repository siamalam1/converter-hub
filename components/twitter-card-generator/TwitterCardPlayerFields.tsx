"use client";

import {
  TWITTER_CARD_MAX_URL_LENGTH,
  TWITTER_CARD_PLAYER_MAX_HEIGHT,
  TWITTER_CARD_PLAYER_MAX_WIDTH,
  TWITTER_CARD_PLAYER_MIN_HEIGHT,
  TWITTER_CARD_PLAYER_MIN_WIDTH,
  TWITTER_CARD_PLAYER_STREAM_TYPE_OPTIONS,
  TWITTER_CARD_RECOMMENDED_PLAYER_HEIGHT,
  TWITTER_CARD_RECOMMENDED_PLAYER_WIDTH,
} from "@/lib/seo/twitter-card-generator-constants";

import type {
  TwitterCardPlayerData,
  TwitterCardType,
} from "@/lib/seo/twitter-card-generator-types";

type TwitterCardPlayerFieldsProps = {
  cardType: TwitterCardType;
  playerData: TwitterCardPlayerData;
  onPlayerDataChange: (
    value: TwitterCardPlayerData,
  ) => void;
  disabled?: boolean;
};

export default function TwitterCardPlayerFields({
  cardType,
  playerData,
  onPlayerDataChange,
  disabled = false,
}: TwitterCardPlayerFieldsProps) {
  if (cardType !== "player") {
    return (
      <section
        aria-labelledby="twitter-player-fields-heading"
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-200 text-2xl">
            <span aria-hidden="true">
              ▶
            </span>
          </div>

          <h2
            id="twitter-player-fields-heading"
            className="mt-4 text-lg font-semibold text-gray-950"
          >
            Player Card metadata inactive
          </h2>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-gray-600">
            Select the Player card type to add
            embedded audio or video player metadata.
          </p>
        </div>
      </section>
    );
  }

  const updatePlayerData = <
    TField extends keyof TwitterCardPlayerData,
  >(
    field: TField,
    value: TwitterCardPlayerData[TField],
  ) => {
    onPlayerDataChange({
      ...playerData,
      [field]: value,
    });
  };

  const applyRecommendedDimensions = () => {
    onPlayerDataChange({
      ...playerData,
      width: String(
        TWITTER_CARD_RECOMMENDED_PLAYER_WIDTH,
      ),
      height: String(
        TWITTER_CARD_RECOMMENDED_PLAYER_HEIGHT,
      ),
    });
  };

  const clearPlayerData = () => {
    onPlayerDataChange({
      url: "",
      width: String(
        TWITTER_CARD_RECOMMENDED_PLAYER_WIDTH,
      ),
      height: String(
        TWITTER_CARD_RECOMMENDED_PLAYER_HEIGHT,
      ),
      streamUrl: "",
      streamContentType: "",
    });
  };

  const completedFieldCount = [
    playerData.url,
    playerData.width,
    playerData.height,
    playerData.streamUrl,
    playerData.streamContentType,
  ].filter(
    (value) =>
      value.trim().length > 0,
  ).length;

  return (
    <section
      aria-labelledby="twitter-player-fields-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Player Card metadata
            </p>

            <h2
              id="twitter-player-fields-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Embedded media player
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Add a secure player URL, dimensions and
              optional direct media stream information.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex min-h-9 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              {completedFieldCount.toLocaleString()}
              {" / 5 fields"}
            </span>

            <button
              type="button"
              onClick={clearPlayerData}
              disabled={disabled}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear player
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        <div>
          <label
            htmlFor="twitter-player-url"
            className="block text-sm font-semibold text-gray-900"
          >
            Player URL
            <span
              aria-hidden="true"
              className="ml-1 text-red-600"
            >
              *
            </span>
          </label>

          <input
            id="twitter-player-url"
            type="url"
            value={playerData.url}
            onChange={(event) => {
              updatePlayerData(
                "url",
                event.target.value,
              );
            }}
            disabled={disabled}
            maxLength={
              TWITTER_CARD_MAX_URL_LENGTH
            }
            placeholder="https://example.com/player/video"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="url"
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
            <span>
              The embedded player URL must use HTTPS.
            </span>

            <span>
              {playerData.url.length.toLocaleString()}
              {" / "}
              {TWITTER_CARD_MAX_URL_LENGTH.toLocaleString()}
            </span>
          </div>
        </div>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Player dimensions
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Enter the width and height of the
                embedded player in pixels.
              </p>
            </div>

            <button
              type="button"
              onClick={
                applyRecommendedDimensions
              }
              disabled={disabled}
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Use recommended size
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="twitter-player-width"
                className="block text-sm font-medium text-gray-800"
              >
                Width
                <span
                  aria-hidden="true"
                  className="ml-1 text-red-600"
                >
                  *
                </span>
              </label>

              <div className="relative mt-2">
                <input
                  id="twitter-player-width"
                  type="number"
                  min={
                    TWITTER_CARD_PLAYER_MIN_WIDTH
                  }
                  max={
                    TWITTER_CARD_PLAYER_MAX_WIDTH
                  }
                  step="1"
                  value={playerData.width}
                  onChange={(event) => {
                    updatePlayerData(
                      "width",
                      event.target.value,
                    );
                  }}
                  disabled={disabled}
                  placeholder={String(
                    TWITTER_CARD_RECOMMENDED_PLAYER_WIDTH,
                  )}
                  inputMode="numeric"
                  className="min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                />

                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-medium text-gray-500">
                  px
                </span>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Allowed:{" "}
                {TWITTER_CARD_PLAYER_MIN_WIDTH.toLocaleString()}
                {"–"}
                {TWITTER_CARD_PLAYER_MAX_WIDTH.toLocaleString()}
                {" px"}
              </p>
            </div>

            <div>
              <label
                htmlFor="twitter-player-height"
                className="block text-sm font-medium text-gray-800"
              >
                Height
                <span
                  aria-hidden="true"
                  className="ml-1 text-red-600"
                >
                  *
                </span>
              </label>

              <div className="relative mt-2">
                <input
                  id="twitter-player-height"
                  type="number"
                  min={
                    TWITTER_CARD_PLAYER_MIN_HEIGHT
                  }
                  max={
                    TWITTER_CARD_PLAYER_MAX_HEIGHT
                  }
                  step="1"
                  value={playerData.height}
                  onChange={(event) => {
                    updatePlayerData(
                      "height",
                      event.target.value,
                    );
                  }}
                  disabled={disabled}
                  placeholder={String(
                    TWITTER_CARD_RECOMMENDED_PLAYER_HEIGHT,
                  )}
                  inputMode="numeric"
                  className="min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                />

                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-medium text-gray-500">
                  px
                </span>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Allowed:{" "}
                {TWITTER_CARD_PLAYER_MIN_HEIGHT.toLocaleString()}
                {"–"}
                {TWITTER_CARD_PLAYER_MAX_HEIGHT.toLocaleString()}
                {" px"}
              </p>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="twitter-player-stream-url"
            className="block text-sm font-semibold text-gray-900"
          >
            Stream URL
          </label>

          <input
            id="twitter-player-stream-url"
            type="url"
            value={playerData.streamUrl}
            onChange={(event) => {
              updatePlayerData(
                "streamUrl",
                event.target.value,
              );
            }}
            disabled={disabled}
            maxLength={
              TWITTER_CARD_MAX_URL_LENGTH
            }
            placeholder="https://cdn.example.com/video.mp4"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="url"
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Optional secure URL pointing directly to the
            playable audio or video file.
          </p>
        </div>

        <div>
          <label
            htmlFor="twitter-player-stream-content-type"
            className="block text-sm font-semibold text-gray-900"
          >
            Stream content type
          </label>

          <select
            id="twitter-player-stream-content-type"
            value={
              playerData.streamContentType
            }
            onChange={(event) => {
              updatePlayerData(
                "streamContentType",
                event.target.value,
              );
            }}
            disabled={disabled}
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            <option value="">
              Select a content type
            </option>

            {TWITTER_CARD_PLAYER_STREAM_TYPE_OPTIONS.map(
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

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Select the MIME type that matches the
            direct media stream.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-950">
            Player Card security requirement
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-800">
            Twitter Player Cards require secure HTTPS
            URLs. The player page should also work
            correctly inside an embedded frame.
          </p>
        </div>
      </div>
    </section>
  );
}