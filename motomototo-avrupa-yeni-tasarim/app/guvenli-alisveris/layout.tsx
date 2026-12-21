import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Güvenli Alışveriş Kılavuzu",
  description:
    "Motomototo'da güvenli araç alım satımı için 6 altın kural: kapora göndermeyin, onaylı galeriyi seçin, ekspertiz yaptırın ve güvenli ödeme kullanın.",
  alternates: { canonical: "/guvenli-alisveris" },
  openGraph: {
    title: "Güvenli Alışveriş Kılavuzu | Motomototo",
    description:
      "Motomototo'da güvenli araç alım satımı için 6 altın kural.",
    url: "/guvenli-alisveris",
  },
};

export default function SafeShoppingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
