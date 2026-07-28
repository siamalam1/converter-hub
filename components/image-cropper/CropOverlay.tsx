"use client";

type CropOverlayProps = {
  visible?: boolean;
};

export default function CropOverlay({
  visible = true,
}: CropOverlayProps) {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 bg-black/45"
      aria-hidden="true"
    />
  );
}