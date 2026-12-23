import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Giriş Yap ve Üye Ol",
  description:
    "Motomototo hesabınıza giriş yapın veya ücretsiz üye olun. Ücretsiz ilan verin, favorilerinizi kaydedin ve satıcılarla güvenle iletişime geçin.",
  robots: { index: false, follow: true },
};

export default function LoginLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
