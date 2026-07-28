"use client";

type ResultCardProps = {
  originalFile: File;
  processedFile: File;

  title?: string;
};

export default function ResultCard({
  originalFile,
  processedFile,
  title = "Completed Successfully ✅",
}: ResultCardProps) {
  const saved =
    (
      ((originalFile.size - processedFile.size) /
        originalFile.size) *
      100
    ).toFixed(1);

  return (
    <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-6">
      <h3 className="text-xl font-semibold text-green-700">
        {title}
      </h3>

      <div className="mt-5 space-y-2 text-gray-700">
        <p>
          <strong>Original:</strong>{" "}
          {(originalFile.size / 1024).toFixed(2)} KB
        </p>

        <p>
          <strong>Processed:</strong>{" "}
          {(processedFile.size / 1024).toFixed(2)} KB
        </p>

        <p className="font-semibold text-green-700">
          Saved: {saved}%
        </p>
      </div>
    </div>
  );
}