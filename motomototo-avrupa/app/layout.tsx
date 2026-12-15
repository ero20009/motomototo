import type { Metadata, Viewport } from "next";
import { DM_Sans, Manrope } from "next/font/google";
import "./globals.css";

const SITE_URL = "https://motomototo.com.tr";
const SITE_NAME = "Motomototo";
const DESCRIPTION =
  "Motomototo'da satılık otomobil, SUV ve ticari araç ilanlarını keşfedin, karşılaştırın ve satıcılarla güvenle iletişime geçin.";

// Türkçe karakterler (ğ, ş, ı, İ) için latin-ext şart.
// Fontlar derleme sırasında indirilip kendi domaininizden sunulur: ek istek ve render engeli yok.
const body = DM_Sans({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-body",
});
const display = Manrope({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Motomototo | Güvenilir Araç İlanları Platformu",
    template: "%s | Motomototo",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "satılık araç",
    "araç ilanları",
    "otomobil ilanları",
    "sıfır ve ikinci el araç",
    "SUV ilanları",
    "ticari araç ilanları",
    "Motomototo",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
