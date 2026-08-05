"use client";

import ToolWorkspace from "@/components/consolidated/ToolWorkspace";
import ImageCropper from "@/components/image-cropper/ImageCropper";
import ImageResizer from "@/components/image-resizer/ImageResizer";

export default function ImageEditorWorkspace() {
  return <ToolWorkspace label="Organize" title="Image Editor" description="Resize or crop an image locally from one uncluttered workspace." tabs={[
    { id: "resize", label: "Resize image", description: "Change dimensions while preserving the aspect ratio when needed.", content: <ImageResizer /> },
    { id: "crop", label: "Crop image", description: "Crop freely or use a fixed aspect ratio with precise controls.", content: <ImageCropper /> },
  ]} />;
}
