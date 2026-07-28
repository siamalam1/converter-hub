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

      let nextX = originalCrop.x;
      let nextY = originalCrop.y;
      let nextWidth = originalCrop.width;
      let nextHeight = originalCrop.height;

      const rightEdge = originalCrop.x + originalCrop.width;
      const bottomEdge = originalCrop.y + originalCrop.height;

      if (
        resizeStart.handle === "left" ||
        resizeStart.handle === "top-left" ||
        resizeStart.handle === "bottom-left"
      ) {
        nextX = Math.min(
          Math.max(0, originalCrop.x + deltaX),
          rightEdge - minimumWidth,
        );

        nextWidth = rightEdge - nextX;
      }

      if (
        resizeStart.handle === "right" ||
        resizeStart.handle === "top-right" ||
        resizeStart.handle === "bottom-right"
      ) {
        nextWidth = Math.min(
          Math.max(minimumWidth, originalCrop.width + deltaX),
          containerWidth - originalCrop.x,
        );
      }

      if (
        resizeStart.handle === "top" ||
        resizeStart.handle === "top-left" ||
        resizeStart.handle === "top-right"
      ) {
        nextY = Math.min(
          Math.max(0, originalCrop.y + deltaY),
          bottomEdge - minimumHeight,
        );

        nextHeight = bottomEdge - nextY;
      }

      if (
        resizeStart.handle === "bottom" ||
        resizeStart.handle === "bottom-left" ||
        resizeStart.handle === "bottom-right"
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