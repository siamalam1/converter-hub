import type { Metadata } from "next";

const PAGE_PATH = "/text-tools/character-counter";
const PAGE_TITLE = "Character Counter";
const PAGE_DESCRIPTION =
  "Count visible characters, characters without whitespace, words, and lines as you type.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_PATH,
  },
  openGraph: {
    type: "website",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_PATH,
    siteName: "AM Converter Tools",
  },
  twitter: {
    card: "summary",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default function CharacterCounterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
