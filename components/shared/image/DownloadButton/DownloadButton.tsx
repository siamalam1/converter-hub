type DownloadButtonProps = {
  file: File;
};

export default function DownloadButton({
  file,
}: DownloadButtonProps) {
  function handleDownload() {
    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = file.name;

    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-8 flex justify-end">
      <button
        type="button"
        onClick={handleDownload}
        className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
      >
        Download Image
      </button>
    </div>
  );
}