import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loop & Co. | Handmade for everyday joy",
  description:
    "Discover handmade crochet bags, flower bouquets and keychains from Loop & Co., a fictional accessories brand.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
