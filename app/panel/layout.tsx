import type { Metadata } from "next";
import "./panel.css";

export const metadata: Metadata = {
  title: "Kullanıcı Paneli",
  description: "İlanlarınız, favorileriniz, mesajlarınız ve ilan istatistikleriniz.",
  robots: { index: false, follow: false },
  twitter: {
    card: "summary_large_image",
    title: "Kullanıcı Paneli | Motomototo",
    description: "İlanlarınız, favorileriniz, mesajlarınız ve ilan istatistikleriniz.",
    images: ["/og-banner.jpg"],
  },
};

export default function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
