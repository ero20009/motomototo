import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "İlan Ver",
  description:
    "Motomototo'da ücretsiz araç ilanı verin. Araç fotoğraflarınız otomatik olarak optimize edilir ve ilanınız hemen yayına alınır; alıcılara anında ulaşın.",
  robots: { index: false, follow: true },
};

export default function CreateListingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
