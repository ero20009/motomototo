import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "İlan Ver",
  description:
    "Motomototo'da ücretsiz araç ilanı verin. Fotoğraflarınız otomatik olarak optimize edilir ve ilanınız hemen yayınlanır.",
  robots: { index: false, follow: true },
};

export default function CreateListingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
