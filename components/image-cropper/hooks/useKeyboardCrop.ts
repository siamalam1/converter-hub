"use client";

import {
  useCallback,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

import type { CropRect } from "../CropBox";

type UseKeyboardCropOptions = {
  crop: CropRect;
  setCrop: (
    value: CropRect | ((currentCrop: CropRect) => CropRect),
  ) => void;
  containerWidth: number;
  containerHeight: number;
  aspectRatio?: number | null;
  disabled?: boolean;
  minimumWidth?: number;
  minimumHeight?: number;
};

export default function useKeyboardCrop({
  crop,
  setCrop,
  containerWidth,
  containerHeight,
  aspectRatio = null,
  disabled = false,
  minimumWidth = 50,
  minimumHeight = 50,
}: UseKeyboardCropOptions) {
  const handleCropKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (disabled) {
        return;
      }

      const isArrowKey =
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight" ||
        event.key === "ArrowUp" ||
        event.key === "ArrowDown";

      if (!isArrowKey) {
        return;
      }

      event.preventDefault();

      const step = event.shiftKey ? 10 : 1;

      if (event.altKey) {
        setCrop((currentCrop) => {
          let width = currentCrop.width;
          let height = currentCrop.height;

          if (
            event.key === "ArrowLeft" ||
            event.key === "ArrowRight"
          ) {
            width += event.key === "ArrowRight" ? step : -step;

            if (aspectRatio) {
              height = width / aspectRatio;
            }
          } else {
            height += event.key === "ArrowDown" ? step : -step;

            if (aspectRatio) {
              width = height * aspectRatio;
            }
          }

          const availableWidth = Math.max(
            0,
            containerWidth - currentCrop.x,
          );
          const availableHeight = Math.max(
            0,
            containerHeight - currentCrop.y,
          );

          if (aspectRatio) {
            const maximumWidth = Math.min(
              availableWidth,
              availableHeight * aspectRatio,
            );
            const minimumRatioWidth = Math.min(
              maximumWidth,
              Math.max(minimumWidth, minimumHeight * aspectRatio),
            );

            width = Math.min(
              maximumWidth,
              Math.max(minimumRatioWidth, width),
            );
            height = width / aspectRatio;
          } else {
            width = Math.min(
              availableWidth,
              Math.max(
                Math.min(minimumWidth, availableWidth),
                width,
              ),
            );
            height = Math.min(
              availableHeight,
              Math.max(
                Math.min(minimumHeight, availableHeight),
                height,
              ),
            );
          }

          return {
            ...currentCrop,
            width,
            height,
          };
        });

        return;
      }

      const deltaX =
        event.key === "ArrowLeft"
          ? -step
          : event.key === "ArrowRight"
            ? step
            : 0;

      const deltaY =
        event.key === "ArrowUp"
          ? -step
          : event.key === "ArrowDown"
            ? step
            : 0;

      setCrop({
        ...crop,
        x: Math.min(
          Math.max(0, crop.x + deltaX),
          Math.max(0, containerWidth - crop.width),
        ),
        y: Math.min(
          Math.max(0, crop.y + deltaY),
          Math.max(0, containerHeight - crop.height),
        ),
      });
    },
    [
      aspectRatio,
      containerHeight,
      containerWidth,
      crop,
      disabled,
      minimumHeight,
      minimumWidth,
      setCrop,
    ],
  );

  return {
    handleCropKeyDown,
  };
}
