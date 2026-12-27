import type { Metadata } from "next";
import "./mesajlar.css";

export const metadata: Metadata = {
  title: "Mesajlarım",
  description: "Motomototo ilan mesajlarınız.",
  robots: { index: false, follow: false },
  twitter: {
    card: "summary_large_image",
    title: "Mesajlarım | Motomototo",
    description: "Motomototo ilan mesajlarınız.",
    images: ["/og-banner.jpg"],
  },
};

export default function MessagesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
