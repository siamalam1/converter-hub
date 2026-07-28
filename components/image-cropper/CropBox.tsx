"use client";

import type { PointerEventHandler } from "react";

import CropGrid from "./CropGrid";
import CropHandles from "./CropHandles";

export type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type CropBoxProps = {
  crop: CropRect;
  isDragging?: boolean;
  onPointerDown: PointerEventHandler<HTMLDivElement>;
  onPointerMove: PointerEventHandler<HTMLDivElement>;
  onPointerUp: PointerEventHandler<HTMLDivElement>;
};

export default function CropBox({
  crop,
  isDragging = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: CropBoxProps) {
  return (
    <div
      role="group"
      tabIndex={0}
      aria-label="Image crop selection"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`absolute touch-none border-2 border-white shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      style={{
        left: crop.x,
        top: crop.y,
        width: crop.width,
        height: crop.height,
      }}
    >
      <CropGrid />
      <CropHandles />

      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-md bg-black/70 px-2 py-1 text-xs font-medium text-white">
        {Math.round(crop.width)} × {Math.round(crop.height)} px
      </div>
    </div>
  );
}