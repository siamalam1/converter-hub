"use client";

type PreviewCardProps = {
  file: File;
};

export default function PreviewCard({ file }: PreviewCardProps) {
  const imageUrl = URL.createObjectURL(file);

  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Image Preview
      </h3>

      <div className="mt-6 flex justify-center">
        <img
          src={imageUrl}
          alt={file.name}
          className="max-h-96 rounded-xl border object-contain"
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-gray-100 p-4">
          <p className="text-sm text-gray-500">File Name</p>
          <p className="mt-1 font-semibold break-all">
            {file.name}
          </p>
        </div>

        <div className="rounded-xl bg-gray-100 p-4">
          <p className="text-sm text-gray-500">File Type</p>
          <p className="mt-1 font-semibold">
            {file.type}
          </p>
        </div>

        <div className="rounded-xl bg-gray-100 p-4">
          <p className="text-sm text-gray-500">File Size</p>
          <p className="mt-1 font-semibold">
            {(file.size / 1024).toFixed(2)} KB
          </p>
        </div>
      </div>
    </div>
  );
}
