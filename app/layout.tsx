import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://popp1ns-endless-project-atlas.indigo-iris-5804.chatgpt.site",
  ),
  title: "POPP1NS — Faith's Endless Project Atlas",
  description:
    "A source-backed world of Faith Cheltenham's projects, Codex activity, websites, and collaboration paths.",
  openGraph: {
    title: "POPP1NS — Faith's Endless Project Atlas",
    description: "A bag with no bottom. A world with receipts.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "POPP1NS — Faith's Endless Project Atlas",
    description: "A bag with no bottom. A world with receipts.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#071522",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
