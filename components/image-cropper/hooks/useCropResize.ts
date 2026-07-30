"use client";

import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import type { CropRect } from "../CropBox";

export type ResizeHandle =
  | "top-left"
  | "top"
  | "top-right"
  | "left"
  | "right"
  | "bottom-left"
  | "bottom"
  | "bottom-right";

type UseCropResizeOptions = {
  crop: CropRect;
  setCrop: (
    value: CropRect | ((currentCrop: CropRect) => CropRect),
  ) => void;
  containerWidth: number;
  containerHeight: number;
  minimumWidth?: number;
  minimumHeight?: number;
  aspectRatio?: number | null;
};

type ResizeStart = {
  pointerX: number;
  pointerY: number;
  crop: CropRect;
  handle: ResizeHandle;
};

function isResizeHandle(value: string | undefined): value is ResizeHandle {
  return (
    value === "top-left" ||
    value === "top" ||
    value === "top-right" ||
    value === "left" ||
    value === "right" ||
    value === "bottom-left" ||
    value === "bottom" ||
    value === "bottom-right"
  );
}

export default function useCropResize({
  crop,
  setCrop,
  containerWidth,
  containerHeight,
  minimumWidth = 50,
  minimumHeight = 50,
  aspectRatio = null,
}: UseCropResizeOptions) {
  const [isResizing, setIsResizing] = useState(false);

  const resizeStartRef = useRef<ResizeStart | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  const handleResizePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return false;
      }

      const target = event.target as HTMLElement;
      const handle = target.dataset.handle;

      if (!isResizeHandle(handle)) {
        return false;
      }

      event.preventDefault();
      event.stopPropagation();

      event.currentTarget.setPointerCapture(event.pointerId);

      activePointerIdRef.current = event.pointerId;

      resizeStartRef.current = {
        pointerX: event.clientX,
        pointerY: event.clientY,
        crop,
        handle,
      };

      setIsResizing(true);

      return true;
    },
    [crop],
  );

  const handleResizePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const resizeStart = resizeStartRef.current;

      if (
        !isResizing ||
        !resizeStart ||
        activePointerIdRef.current !== event.pointerId
      ) {
        return false;
      }

      event.preventDefault();
      event.stopPropagation();

      const deltaX = event.clientX - resizeStart.pointerX;
      const deltaY = event.clientY - resizeStart.pointerY;

      const originalCrop = resizeStart.crop;
      const selectedHandle = resizeStart.handle;

      if (
        aspectRatio &&
        Number.isFinite(aspectRatio) &&
        aspectRatio > 0
      ) {
        const rightEdge = originalCrop.x + originalCrop.width;
        const bottomEdge = originalCrop.y + originalCrop.height;
        const centerX = originalCrop.x + originalCrop.width / 2;
        const centerY = originalCrop.y + originalCrop.height / 2;
        const minimumRatioWidth = Math.max(
          minimumWidth,
          minimumHeight * aspectRatio,
        );
        const minimumRatioHeight = minimumRatioWidth / aspectRatio;

        const clampToAvailableSpace = (
          desiredValue: number,
          minimumValue: number,
          maximumValue: number,
        ) => {
          if (maximumValue <= 0) {
            return 0;
          }

          return Math.min(
            Math.max(
              desiredValue,
              Math.min(minimumValue, maximumValue),
            ),
            maximumValue,
          );
        };

        const chooseCornerWidth = (
          horizontalWidth: number,
          verticalWidth: number,
        ) =>
          Math.abs(horizontalWidth - originalCrop.width) >=
          Math.abs(verticalWidth - originalCrop.width)
            ? horizontalWidth
            : verticalWidth;

        let nextCrop: CropRect = originalCrop;

        if (selectedHandle === "right") {
          const maximumWidth = Math.min(
            containerWidth - originalCrop.x,
            2 *
              Math.min(centerY, containerHeight - centerY) *
              aspectRatio,
          );
          const width = clampToAvailableSpace(
            originalCrop.width + deltaX,
            minimumRatioWidth,
            maximumWidth,
          );
          const height = width / aspectRatio;

          nextCrop = {
            x: originalCrop.x,
            y: centerY - height / 2,
            width,
            height,
          };
        } else if (selectedHandle === "left") {
          const maximumWidth = Math.min(
            rightEdge,
            2 *
              Math.min(centerY, containerHeight - centerY) *
              aspectRatio,
          );
          const width = clampToAvailableSpace(
            originalCrop.width - deltaX,
            minimumRatioWidth,
            maximumWidth,
          );
          const height = width / aspectRatio;

          nextCrop = {
            x: rightEdge - width,
            y: centerY - height / 2,
            width,
            height,
          };
        } else if (selectedHandle === "bottom") {
          const maximumHeight = Math.min(
            containerHeight - originalCrop.y,
            (2 * Math.min(centerX, containerWidth - centerX)) /
              aspectRatio,
          );
          const height = clampToAvailableSpace(
            originalCrop.height + deltaY,
            minimumRatioHeight,
            maximumHeight,
          );
          const width = height * aspectRatio;

          nextCrop = {
            x: centerX - width / 2,
            y: originalCrop.y,
            width,
            height,
          };
        } else if (selectedHandle === "top") {
          const maximumHeight = Math.min(
            bottomEdge,
            (2 * Math.min(centerX, containerWidth - centerX)) /
              aspectRatio,
          );
          const height = clampToAvailableSpace(
            originalCrop.height - deltaY,
            minimumRatioHeight,
            maximumHeight,
          );
          const width = height * aspectRatio;

          nextCrop = {
            x: centerX - width / 2,
            y: bottomEdge - height,
            width,
            height,
          };
        } else {
          const isLeftHandle =
            selectedHandle === "top-left" ||
            selectedHandle === "bottom-left";
          const isTopHandle =
            selectedHandle === "top-left" ||
            selectedHandle === "top-right";

          const horizontalWidth = isLeftHandle
            ? originalCrop.width - deltaX
            : originalCrop.width + deltaX;
          const verticalWidth =
            (isTopHandle
              ? originalCrop.height - deltaY
              : originalCrop.height + deltaY) * aspectRatio;
          const desiredWidth = chooseCornerWidth(
            horizontalWidth,
            verticalWidth,
          );
          const horizontalBoundary = isLeftHandle
            ? rightEdge
            : containerWidth - originalCrop.x;
          const verticalBoundary = isTopHandle
            ? bottomEdge
            : containerHeight - originalCrop.y;
          const maximumWidth = Math.min(
            horizontalBoundary,
            verticalBoundary * aspectRatio,
          );
          const width = clampToAvailableSpace(
            desiredWidth,
            minimumRatioWidth,
            maximumWidth,
          );
          const height = width / aspectRatio;

          nextCrop = {
            x: isLeftHandle ? rightEdge - width : originalCrop.x,
            y: isTopHandle ? bottomEdge - height : originalCrop.y,
            width,
            height,
          };
        }

        setCrop(nextCrop);
        return true;
      }

      let nextX = originalCrop.x;
      let nextY = originalCrop.y;
      let nextWidth = originalCrop.width;
      let nextHeight = originalCrop.height;

      const rightEdge = originalCrop.x + originalCrop.width;
      const bottomEdge = originalCrop.y + originalCrop.height;

      if (
        selectedHandle === "left" ||
        selectedHandle === "top-left" ||
        selectedHandle === "bottom-left"
      ) {
        nextX = Math.min(
          Math.max(0, originalCrop.x + deltaX),
          rightEdge - minimumWidth,
        );

        nextWidth = rightEdge - nextX;
      }

      if (
        selectedHandle === "right" ||
        selectedHandle === "top-right" ||
        selectedHandle === "bottom-right"
      ) {
        nextWidth = Math.min(
          Math.max(minimumWidth, originalCrop.width + deltaX),
          containerWidth - originalCrop.x,
        );
      }

      if (
        selectedHandle === "top" ||
        selectedHandle === "top-left" ||
        selectedHandle === "top-right"
      ) {
        nextY = Math.min(
          Math.max(0, originalCrop.y + deltaY),
          bottomEdge - minimumHeight,
        );

        nextHeight = bottomEdge - nextY;
      }

      if (
        selectedHandle === "bottom" ||
        selectedHandle === "bottom-left" ||
        selectedHandle === "bottom-right"
      ) {
        nextHeight = Math.min(
          Math.max(minimumHeight, originalCrop.height + deltaY),
          containerHeight - originalCrop.y,
        );
      }

      setCrop({
        x: nextX,
        y: nextY,
        width: nextWidth,
        height: nextHeight,
      });

      return true;
    },
    [
      containerHeight,
      containerWidth,
      aspectRatio,
      isResizing,
      minimumHeight,
      minimumWidth,
      setCrop,
    ],
  );

  const handleResizePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== event.pointerId) {
        return false;
      }

      event.preventDefault();
      event.stopPropagation();

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      activePointerIdRef.current = null;
      resizeStartRef.current = null;

      setIsResizing(false);

      return true;
    },
    [],
  );

  return {
    isResizing,
    handleResizePointerDown,
    handleResizePointerMove,
    handleResizePointerUp,
  };
}
