import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mesajlarım",
  description: "Motomototo ilan mesajlarınız.",
  robots: { index: false, follow: false },
};

export default function MessagesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
