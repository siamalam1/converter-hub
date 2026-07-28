"use client";

export default function CropGrid() {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      {/* Vertical Lines */}

      <div className="absolute left-1/3 top-0 h-full w-px bg-white/70" />

      <div className="absolute left-2/3 top-0 h-full w-px bg-white/70" />

      {/* Horizontal Lines */}

      <div className="absolute left-0 top-1/3 h-px w-full bg-white/70" />

      <div className="absolute left-0 top-2/3 h-px w-full bg-white/70" />
    </div>
  );
}