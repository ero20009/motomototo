import type { Metadata, Viewport } from "next";
import { DM_Sans, Manrope } from "next/font/google";
import "./globals.css";
import SmoothScroll from "./components/SmoothScroll";
import ScrollProgress from "./components/ScrollProgress";

const SITE_URL = "https://motomototo.com.tr";
const SITE_NAME = "Motomototo";
const DESCRIPTION =
  "Motomototo'da satılık otomobil, SUV, ticari araç ve tarım traktörü ilanlarını keşfedin. Fiyat, kilometre ve konuma göre filtreleyin, güvenle iletişime geçin.";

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
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Motomototo | Güvenilir Araç İlanları Platformu",
    description: DESCRIPTION,
    images: [
      {
        url: "/og-banner.jpg",
        alt: "Motomototo araç ilanları platformu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Motomototo | Güvenilir Araç İlanları Platformu",
    description: DESCRIPTION,
    images: ["/og-banner.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  formatDetection: { telephone: false, email: false, address: false },
  other: {
    "og:updated_time": new Date().toISOString(),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

// Yapılandırılmış veri: Google'a kurumsal kimliği tanıtır.
// Telefon/adres/sosyal medya eklemek için sameAs ve contactPoint alanlarını doldurun.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      description: DESCRIPTION,
      areaServed: { "@type": "Country", name: "Türkiye" },
      // logo: `${SITE_URL}/logo.png`,
      // sameAs: ["https://www.instagram.com/...", "https://www.linkedin.com/company/..."],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "tr-TR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" className={`${body.variable} ${display.variable}`}>
      <body>
        <SmoothScroll />
        <ScrollProgress />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
