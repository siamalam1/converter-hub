"use client";

import Image from "next/image";

import {
  useEffect,
  useState,
} from "react";

type PreviewCardProps = {
  file: File;
};

function PreviewImage({
  file,
}: PreviewCardProps) {
  const [imageUrl] = useState(
    () => URL.createObjectURL(file),
  );

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  return (
    <Image
      src={imageUrl}
      alt={file.name}
      fill
      unoptimized
      sizes="(max-width: 768px) 100vw, 896px"
      className="object-contain"
    />
  );
}

export default function PreviewCard({ file }: PreviewCardProps) {
  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Image Preview
      </h3>

      <div className="relative mt-6 h-96 overflow-hidden rounded-xl border bg-gray-50">
        <PreviewImage
          key={`${file.name}-${file.size}-${file.lastModified}`}
          file={file}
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
