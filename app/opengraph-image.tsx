import { ImageResponse } from "next/og";

export const alt =
  "ConverterHub — practical online tools for images, PDFs, text, QR codes, SEO, units, and currencies";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "linear-gradient(135deg, #eff6ff 0%, #ffffff 48%, #e0e7ff 100%)",
          color: "#111827",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          padding: "64px",
          width: "100%",
        }}
      >
        <div
          style={{
            alignItems: "center",
            display: "flex",
            flexDirection: "column",
            textAlign: "center",
          }}
        >
          <div
            style={{
              background: "#2563eb",
              borderRadius: "24px",
              color: "#ffffff",
              display: "flex",
              fontSize: "42px",
              fontWeight: 800,
              letterSpacing: "-1px",
              padding: "18px 26px",
            }}
          >
            CH
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "76px",
              fontWeight: 800,
              letterSpacing: "-3px",
              marginTop: "28px",
            }}
          >
            ConverterHub
          </div>

          <div
            style={{
              color: "#4b5563",
              display: "flex",
              fontSize: "30px",
              marginTop: "18px",
            }}
          >
            Images · PDFs · Text · QR · SEO · Converters
          </div>
        </div>
      </div>
    ),
    size,
  );
}
