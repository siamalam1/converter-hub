"use client";

type ResizeButtonProps = {
  loading: boolean;
  onClick: () => void;
};

export default function ResizeButton({
  loading,
  onClick,
}: ResizeButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="mt-8 w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? "Resizing..." : "Resize Image"}
    </button>
  );
}