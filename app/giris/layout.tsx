import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Giriş Yap ve Üye Ol",
  description:
    "Motomototo hesabınıza giriş yapın veya ücretsiz üye olun. Ücretsiz ilan verin, favorilerinizi kaydedin ve satıcılarla güvenle iletişime geçin.",
  robots: { index: false, follow: true },
  twitter: {
    card: "summary_large_image",
    title: "Giriş Yap ve Üye Ol | Motomototo",
    description:
      "Motomototo hesabınıza giriş yapın veya ücretsiz üye olun. Ücretsiz ilan verin, favorilerinizi kaydedin.",
    images: ["/og-banner.jpg"],
  },
};

export default function LoginLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
