import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kullanıcı Paneli",
  description: "İlanlarınız, favorileriniz, mesajlarınız ve ilan istatistikleriniz.",
  robots: { index: false, follow: false },
};

export default function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
