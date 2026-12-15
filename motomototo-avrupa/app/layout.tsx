
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Motomototo | Türkiye'nin Otomobil Pazaryeri",
  description: "Aradığınız otomobili kolayca bulun, ilanları keşfedin ve satıcılarla güvenle iletişime geçin.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body style={{ margin: 0, backgroundColor: "#f6f5f2", color: "#16181d", fontFamily: "system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
