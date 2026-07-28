"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import type { CropRect } from "../CropBox";

type UseCropDragOptions = {
  initialCrop: CropRect;
  containerWidth: number;
  containerHeight: number;
};

type DragStartPosition = {
  pointerX: number;
  pointerY: number;
  cropX: number;
  cropY: number;
};

function clampCropToContainer(
  crop: CropRect,
  containerWidth: number,
  containerHeight: number,
): CropRect {
  if (containerWidth <= 0 || containerHeight <= 0) {
    return crop;
  }

  const width = Math.min(crop.width, containerWidth);
  const height = Math.min(crop.height, containerHeight);

  const maxX = Math.max(0, containerWidth - width);
  const maxY = Math.max(0, containerHeight - height);

  return {
    x: Math.min(Math.max(0, crop.x), maxX),
    y: Math.min(Math.max(0, crop.y), maxY),
    width,
    height,
  };
}

export default function useCropDrag({
  initialCrop,
  containerWidth,
  containerHeight,
}: UseCropDragOptions) {
  const [cropState, setCropState] = useState<CropRect>(initialCrop);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<DragStartPosition | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  const crop = useMemo(
    () =>
      clampCropToContainer(
        cropState,
        containerWidth,
        containerHeight,
      ),
    [cropState, containerWidth, containerHeight],
  );

  const setCrop = useCallback(
    (
      value:
        | CropRect
        | ((currentCrop: CropRect) => CropRect),
    ) => {
      setCropState((currentCrop) => {
        const safeCurrentCrop = clampCropToContainer(
          currentCrop,
          containerWidth,
          containerHeight,
        );

        const nextCrop =
          typeof value === "function"
            ? value(safeCurrentCrop)
            : value;

        return clampCropToContainer(
          nextCrop,
          containerWidth,
          containerHeight,
        );
      });
    },
    [containerWidth, containerHeight],
  );

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return;
      }

      const target = event.target as HTMLElement;

      if (target.closest("[data-handle]")) {
        return;
      }

      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);

      activePointerIdRef.current = event.pointerId;

      dragStartRef.current = {
        pointerX: event.clientX,
        pointerY: event.clientY,
        cropX: crop.x,
        cropY: crop.y,
      };

      setIsDragging(true);
    },
    [crop.x, crop.y],
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const dragStart = dragStartRef.current;

      if (
        !isDragging ||
        !dragStart ||
        activePointerIdRef.current !== event.pointerId
      ) {
        return;
      }

      event.preventDefault();

      const deltaX = event.clientX - dragStart.pointerX;
      const deltaY = event.clientY - dragStart.pointerY;

      const maxX = Math.max(
        0,
        containerWidth - crop.width,
      );

      const maxY = Math.max(
        0,
        containerHeight - crop.height,
      );

      const nextX = Math.min(
        Math.max(0, dragStart.cropX + deltaX),
        maxX,
      );

      const nextY = Math.min(
        Math.max(0, dragStart.cropY + deltaY),
        maxY,
      );

      setCropState((currentCrop) => ({
        ...currentCrop,
        x: nextX,
        y: nextY,
      }));
    },
    [
      containerHeight,
      containerWidth,
      crop.height,
      crop.width,
      isDragging,
    ],
  );

  const handlePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== event.pointerId) {
        return;
      }

      if (
        event.currentTarget.hasPointerCapture(event.pointerId)
      ) {
        event.currentTarget.releasePointerCapture(
          event.pointerId,
        );
      }

      activePointerIdRef.current = null;
      dragStartRef.current = null;

      setIsDragging(false);
    },
    [],
  );

  return {
    crop,
    setCrop,
    isDragging,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}