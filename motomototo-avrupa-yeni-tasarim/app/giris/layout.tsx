import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Giriş Yap ve Üye Ol",
  description:
    "Motomototo hesabınıza giriş yapın veya ücretsiz üye olun. İlan verin, favorilerinizi kaydedin ve satıcılarla iletişime geçin.",
  robots: { index: false, follow: true },
};

export default function LoginLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
