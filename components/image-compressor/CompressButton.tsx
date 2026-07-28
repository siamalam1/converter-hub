type CompressButtonProps = {
  onClick: () => void;
  loading: boolean;
};

export default function CompressButton({
  onClick,
  loading,
}: CompressButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="mt-8 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {loading ? "Compressing..." : "Compress Image"}
    </button>
  );
}