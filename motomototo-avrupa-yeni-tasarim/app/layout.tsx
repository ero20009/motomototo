import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Motomototo | Hayalinizdeki aracı bulun",
  description: "Türkiye'nin yeni nesil otomobil ilan platformu. Araçları keşfedin, karşılaştırın ve güvenle iletişime geçin.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
