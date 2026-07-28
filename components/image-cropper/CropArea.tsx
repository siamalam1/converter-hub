"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import CropBox, { type CropRect } from "./CropBox";
import CropAspectRatio, {
  type CropAspectRatioValue,
} from "./CropAspectRatio";
import CropOverlay from "./CropOverlay";
import useCropDrag from "./hooks/useCropDrag";
import useCropResize from "./hooks/useCropResize";

function getAspectRatioValue(
  value: CropAspectRatioValue,
): number | null {
  switch (value) {
    case "1:1":
      return 1;

    case "4:3":
      return 4 / 3;

    case "16:9":
      return 16 / 9;

    case "3:2":
      return 3 / 2;

    case "free":
    default:
      return null;
  }
}

type CropAreaProps = {
  file: File;
  onCropChange: (crop: CropRect) => void;
};

export default function CropArea({
  file,
  onCropChange,
}: CropAreaProps)  {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const [containerSize, setContainerSize] = useState({
  width: 0,
  height: 0,
});

  const [naturalImageSize, setNaturalImageSize] = useState({
  width: 0,
  height: 0,
});

  const [aspectRatio, setAspectRatio] =
  useState<CropAspectRatioValue>("free");

  const imageUrl = useMemo(() => URL.createObjectURL(file), [file]);

  const initialCrop: CropRect = {
  x: 40,
  y: 40,
  width: 240,
  height: 180,
};

  const {
    crop,
    setCrop,
    isDragging,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useCropDrag({
    initialCrop,
    containerWidth: containerSize.width,
    containerHeight: containerSize.height,
  });
useEffect(() => {
  if (
    containerSize.width <= 0 ||
    containerSize.height <= 0 ||
    naturalImageSize.width <= 0 ||
    naturalImageSize.height <= 0
  ) {
    return;
  }

  const scaleX = naturalImageSize.width / containerSize.width;
  const scaleY = naturalImageSize.height / containerSize.height;

  onCropChange({
    x: Math.round(crop.x * scaleX),
    y: Math.round(crop.y * scaleY),
    width: Math.round(crop.width * scaleX),
    height: Math.round(crop.height * scaleY),
  });
}, [
  crop,
  containerSize.height,
  containerSize.width,
  naturalImageSize.height,
  naturalImageSize.width,
  onCropChange,
]);
  const {
    isResizing,
    handleResizePointerDown,
    handleResizePointerMove,
    handleResizePointerUp,
  } = useCropResize({
    crop,
    setCrop,
    containerWidth: containerSize.width,
    containerHeight: containerSize.height,
    minimumWidth: 50,
    minimumHeight: 50,
  });

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const updateContainerSize = () => {
      setContainerSize({
        width: container.clientWidth,
        height: container.clientHeight,
      });
    };

    updateContainerSize();

    const resizeObserver = new ResizeObserver(updateContainerSize);

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const handleCropPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const resizeStarted = handleResizePointerDown(event);

    if (!resizeStarted) {
      handlePointerDown(event);
    }
  };

  const handleCropPointerMove = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const resizeHandled = handleResizePointerMove(event);

    if (!resizeHandled) {
      handlePointerMove(event);
    }
  };

  const handleCropPointerUp = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const resizeFinished = handleResizePointerUp(event);

    if (!resizeFinished) {
      handlePointerUp(event);
    }
  };

  const handleImageLoad = () => {
  const image = imageRef.current;

  if (!image) {
    return;
  }

  setNaturalImageSize({
    width: image.naturalWidth,
    height: image.naturalHeight,
  });

  setContainerSize({
    width: image.clientWidth,
    height: image.clientHeight,
  });
};

  const handleResetCrop = () => {
    setCrop(initialCrop);
};

  const handleAspectRatioChange = (
  nextRatio: CropAspectRatioValue,
) => {
  setAspectRatio(nextRatio);

  const ratioValue = getAspectRatioValue(nextRatio);

  if (!ratioValue) {
    return;
  }

  setCrop((currentCrop) => {
    const maximumWidth = Math.max(
      50,
      containerSize.width - currentCrop.x,
    );

    const maximumHeight = Math.max(
      50,
      containerSize.height - currentCrop.y,
    );

    let nextWidth = Math.min(currentCrop.width, maximumWidth);
    let nextHeight = nextWidth / ratioValue;

    if (nextHeight > maximumHeight) {
      nextHeight = maximumHeight;
      nextWidth = nextHeight * ratioValue;
    }

    return {
      ...currentCrop,
      width: Math.max(50, nextWidth),
      height: Math.max(50, nextHeight),
    };
  });
};

  return (
    <section
      aria-label="Image crop editor"
      className="space-y-4"
    >
      <div className="flex w-full justify-center">
  <div
    ref={containerRef}
    className="relative inline-block max-w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-950 shadow-sm"
  >
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      ref={imageRef}
      src={imageUrl}
      alt="Selected image for cropping"
      draggable={false}
      onLoad={handleImageLoad}
      className="pointer-events-none block h-auto max-h-[650px] max-w-full select-none object-contain"
    />

    <CropOverlay />

    {containerSize.width > 0 && containerSize.height > 0 && (
      <CropBox
        crop={crop}
        isDragging={isDragging || isResizing}
        onPointerDown={handleCropPointerDown}
        onPointerMove={handleCropPointerMove}
        onPointerUp={handleCropPointerUp}
      />
    )}
  </div>
</div>

<div className="flex justify-center">
  <CropAspectRatio
    value={aspectRatio}
    onChange={handleAspectRatioChange}
    disabled={isDragging || isResizing}
  />
</div>

<div className="flex justify-center">
  <button
    type="button"
    onClick={handleResetCrop}
    disabled={isDragging || isResizing}
    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
  >
    Reset Crop
  </button>
</div>

      <p
        className="text-center text-sm text-gray-600"
        aria-live="polite"
      >
        {isResizing
          ? "Resize the crop selection using the handles."
          : isDragging
            ? "Move the crop selection to your preferred position."
            : "Drag the crop box or use its handles to adjust the selection."}
      </p>
    </section>
  );
}