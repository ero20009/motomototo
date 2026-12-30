import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Güvenli Alım Satım Kılavuzu",
  description:
    "Motomototo'da güvenli araç alım satımı için altı temel kural: kapora göndermeyin, onaylı galeriyi seçin, ekspertiz yaptırın ve güvenli ödeme kullanın.",
  alternates: { canonical: "/guvenli-alisveris" },
  openGraph: {
    title: "Güvenli Alım Satım Kılavuzu | Motomototo",
    description:
      "Motomototo'da güvenli araç alım satımı için altı temel kural.",
    url: "/guvenli-alisveris",
  },
  twitter: {
    card: "summary_large_image",
    title: "Güvenli Alım Satım Kılavuzu | Motomototo",
    description:
      "Motomototo'da güvenli araç alım satımı için altı temel kural.",
    images: ["/og-banner.jpg"],
  },
};

export default function SafeShoppingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
