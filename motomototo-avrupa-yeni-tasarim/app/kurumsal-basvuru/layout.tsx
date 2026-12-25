import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kurumsal Mağaza Başvurusu",
  description:
    "Galeriniz için Motomototo kurumsal hesabı açın: sınırsız ilan yayınlayın, mağaza sayfanızı oluşturun ve onaylı galeri rozetinizi kazanın. Hemen başvurun.",
  alternates: { canonical: "/kurumsal-basvuru" },
  openGraph: {
    title: "Kurumsal Mağaza Başvurusu | Motomototo",
    description:
      "Galeriniz için kurumsal hesap açın, onaylı galeri rozetini kazanın.",
    url: "/kurumsal-basvuru",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kurumsal Mağaza Başvurusu | Motomototo",
    description:
      "Galeriniz için kurumsal hesap açın, onaylı galeri rozetini kazanın.",
    images: ["/og-banner.jpg"],
  },
};

export default function CorporateApplicationLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
