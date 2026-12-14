tsx

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Motomototo",
  description: "Motomototo web sitesi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
