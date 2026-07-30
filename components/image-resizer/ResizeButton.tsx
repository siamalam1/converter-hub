"use client";

type ResizeButtonProps = {
  loading: boolean;
  onClick: () => void;
  disabled?: boolean;
};

export default function ResizeButton({
  loading,
  onClick,
  disabled = false,
}: ResizeButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className="mt-8 w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? "Resizing..." : "Resize Image"}
    </button>
  );
}
