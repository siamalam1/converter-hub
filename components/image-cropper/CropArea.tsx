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
import useKeyboardCrop from "./hooks/useKeyboardCrop";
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

function fitCropToAspectRatio(
  crop: CropRect,
  ratio: number,
  containerWidth: number,
  containerHeight: number,
): CropRect {
  if (
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    !Number.isFinite(ratio) ||
    ratio <= 0
  ) {
    return crop;
  }

  const x = Math.min(
    Math.max(0, crop.x),
    Math.max(0, containerWidth - 1),
  );
  const y = Math.min(
    Math.max(0, crop.y),
    Math.max(0, containerHeight - 1),
  );
  const availableWidth = containerWidth - x;
  const availableHeight = containerHeight - y;
  const maximumWidth = Math.min(
    availableWidth,
    availableHeight * ratio,
  );
  const preferredMinimumWidth = Math.max(50, 50 * ratio);
  const width = Math.min(
    maximumWidth,
    Math.max(crop.width, Math.min(preferredMinimumWidth, maximumWidth)),
  );

  return {
    x,
    y,
    width,
    height: width / ratio,
  };
}

type CropAreaProps = {
  file: File;
  onCropChange: (crop: CropRect) => void;
  disabled?: boolean;
};

export default function CropArea({
  file,
  onCropChange,
  disabled = false,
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
  const selectedAspectRatio =
    getAspectRatioValue(aspectRatio);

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
  const scaledX = Math.min(
    naturalImageSize.width - 1,
    Math.max(0, Math.round(crop.x * scaleX)),
  );
  const scaledY = Math.min(
    naturalImageSize.height - 1,
    Math.max(0, Math.round(crop.y * scaleY)),
  );
  const scaledRight = Math.min(
    naturalImageSize.width,
    Math.max(
      scaledX + 1,
      Math.round((crop.x + crop.width) * scaleX),
    ),
  );
  const scaledBottom = Math.min(
    naturalImageSize.height,
    Math.max(
      scaledY + 1,
      Math.round((crop.y + crop.height) * scaleY),
    ),
  );

  onCropChange({
    x: scaledX,
    y: scaledY,
    width: scaledRight - scaledX,
    height: scaledBottom - scaledY,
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
    aspectRatio: selectedAspectRatio,
  });

  const {
    handleCropKeyDown,
  } = useKeyboardCrop({
    crop,
    setCrop,
    containerWidth: containerSize.width,
    containerHeight: containerSize.height,
    aspectRatio: selectedAspectRatio,
    disabled,
    minimumWidth: 50,
    minimumHeight: 50,
  });

  useEffect(() => {
    if (!selectedAspectRatio) {
      return;
    }

    setCrop((currentCrop) =>
      fitCropToAspectRatio(
        currentCrop,
        selectedAspectRatio,
        containerSize.width,
        containerSize.height,
      ),
    );
  }, [
    containerSize.height,
    containerSize.width,
    selectedAspectRatio,
    setCrop,
  ]);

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
    setCrop(
      selectedAspectRatio
        ? fitCropToAspectRatio(
            initialCrop,
            selectedAspectRatio,
            containerSize.width,
            containerSize.height,
          )
        : initialCrop,
    );
};

  const handleAspectRatioChange = (
  nextRatio: CropAspectRatioValue,
) => {
  setAspectRatio(nextRatio);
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
        onKeyDown={handleCropKeyDown}
        disabled={disabled}
      />
    )}
  </div>
</div>

<div className="flex justify-center">
  <CropAspectRatio
    value={aspectRatio}
    onChange={handleAspectRatioChange}
    disabled={disabled || isDragging || isResizing}
  />
</div>

<div className="flex justify-center">
  <button
    type="button"
    onClick={handleResetCrop}
    disabled={disabled || isDragging || isResizing}
    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
  >
    Reset Crop
  </button>
</div>

      <p
        id="crop-keyboard-instructions"
        className="text-center text-sm text-gray-600"
        aria-live="polite"
      >
        {isResizing
          ? "Resize the crop selection using the handles."
          : isDragging
            ? "Move the crop selection to your preferred position."
            : "Drag the crop box or use its handles. With keyboard focus, use Arrow keys to move, Shift plus Arrow for larger steps, or Alt plus Arrow to resize."}
      </p>
    </section>
  );
}
