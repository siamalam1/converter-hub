"use client";

type CropButtonProps = {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
};

export default function CropButton({
  onClick,
  disabled = false,
  isLoading = false,
}: CropButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
    >
      {isLoading ? "Cropping..." : "Crop Image"}
    </button>
  );
}