import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AM Converter Tools",
    short_name: "AM Converter Tools",
    description:
      "Self-hosted file conversion and consolidated browser utilities.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#101722",
    theme_color: "#101722",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
      {
        src: "/favicon.ico",
        sizes: "16x16 32x32 48x48 256x256",
        type: "image/x-icon",
      },
    ],
  };
}
