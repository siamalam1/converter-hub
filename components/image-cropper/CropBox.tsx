"use client";

import type {
  KeyboardEventHandler,
  PointerEventHandler,
} from "react";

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
  onKeyDown: KeyboardEventHandler<HTMLDivElement>;
  disabled?: boolean;
};

export default function CropBox({
  crop,
  isDragging = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onKeyDown,
  disabled = false,
}: CropBoxProps) {
  return (
    <div
      role="group"
      tabIndex={disabled ? -1 : 0}
      aria-label="Image crop selection"
      aria-describedby="crop-keyboard-instructions"
      aria-disabled={disabled}
      onPointerDown={disabled ? undefined : onPointerDown}
      onPointerMove={disabled ? undefined : onPointerMove}
      onPointerUp={disabled ? undefined : onPointerUp}
      onPointerCancel={disabled ? undefined : onPointerUp}
      onKeyDown={onKeyDown}
      className={`absolute touch-none border-2 border-white shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${disabled ? "pointer-events-none opacity-70" : ""}`}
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
