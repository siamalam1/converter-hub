import { ImageResponse } from "next/og";

export const alt =
  "AM Converter Tools — practical online tools for images, PDFs, text, QR codes, SEO, units, and currencies";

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
            "linear-gradient(135deg, #0d1520 0%, #172033 50%, #172554 100%)",
          color: "#f8fafc",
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
            AM Converter Tools
          </div>

          <div
            style={{
              color: "#a9b7ca",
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
