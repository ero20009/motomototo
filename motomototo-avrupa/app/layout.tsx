import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Motomototo | Türkiye'nin Otomobil Pazaryeri",
  description: "Aradığınız otomobili kolayca bulun, ilanları keşfedin ve satıcılarla güvenle iletişime geçin.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}

 
