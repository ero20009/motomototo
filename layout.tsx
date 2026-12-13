import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Motomototo",
  description: "Türkiye'nin araç ilan pazaryeri",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
