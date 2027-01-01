import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Şifre sıfırlama",
  description: "Motomototo hesabınızın şifresini sıfırlayın.",
  robots: { index: false, follow: true },
};

export default function ResetLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
