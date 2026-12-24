import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "İlan Ver",
  description:
    "Motomototo'da ücretsiz araç ilanı verin. Araç fotoğraflarınız otomatik olarak optimize edilir ve ilanınız yayına alınır; alıcılara doğrudan ulaşın.",
  robots: { index: false, follow: true },
};

export default function CreateListingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
