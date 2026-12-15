
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.motomototo.com.tr"),
  title: { default: "Motomototo | Araç İlanları", template: "%s | Motomototo" },
  description: "Türkiye’nin otomobil, motosiklet, ticari araç ve karavan ilan pazaryeri.",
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


