"use client";

const HANDLE_CLASS =
  "absolute h-4 w-4 rounded-full border-2 border-white bg-blue-600 shadow pointer-events-auto";

export default function CropHandles() {
  return (
    <>
      {/* Top Left */}
      <div
        className={`${HANDLE_CLASS} -left-2 -top-2 cursor-nwse-resize`}
        data-handle="top-left"
      />

      {/* Top */}
      <div
        className={`${HANDLE_CLASS} left-1/2 -top-2 -translate-x-1/2 cursor-ns-resize`}
        data-handle="top"
      />

      {/* Top Right */}
      <div
        className={`${HANDLE_CLASS} -right-2 -top-2 cursor-nesw-resize`}
        data-handle="top-right"
      />

      {/* Left */}
      <div
        className={`${HANDLE_CLASS} left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize`}
        data-handle="left"
      />

      {/* Right */}
      <div
        className={`${HANDLE_CLASS} right-0 top-1/2 translate-x-1/2 -translate-y-1/2 cursor-ew-resize`}
        data-handle="right"
      />

      {/* Bottom Left */}
      <div
        className={`${HANDLE_CLASS} -bottom-2 -left-2 cursor-nesw-resize`}
        data-handle="bottom-left"
      />

      {/* Bottom */}
      <div
        className={`${HANDLE_CLASS} bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-ns-resize`}
        data-handle="bottom"
      />

      {/* Bottom Right */}
      <div
        className={`${HANDLE_CLASS} -bottom-2 -right-2 cursor-nwse-resize`}
        data-handle="bottom-right"
      />
    </>
  );
}