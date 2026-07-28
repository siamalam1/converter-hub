"use client";

type CompressPdfButtonProps = {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
};

export default function CompressPdfButton({
  onClick,
  disabled = false,
  isLoading = false,
}: CompressPdfButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className="inline-flex min-h-11 min-w-44 items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
    >
      {isLoading ? "Compressing PDF..." : "Compress PDF"}
    </button>
  );
}