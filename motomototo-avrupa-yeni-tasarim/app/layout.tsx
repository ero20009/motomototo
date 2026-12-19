import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://motomototo.com.tr";
const DESCRIPTION =
  "Türkiye ve Avrupa'dan onaylı otomobil, motosiklet ve ticari araç ilanlarını keşfedin. Güvenle araç alın veya ücretsiz ilan verin.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Motomototo | Türkiye ve Avrupa Araç Alım Satım İlanları",
    template: "%s | Motomototo",
  },
  description: DESCRIPTION,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Motomototo",
    title: "Motomototo | Türkiye ve Avrupa Araç Alım Satım İlanları",
    description: DESCRIPTION,
    images: [
      {
        url: "/og-banner.jpg",
        width: 1200,
        height: 630,
        alt: "Motomototo Araç Alım Satım Pazaryeri",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Motomototo | Türkiye ve Avrupa Araç Alım Satım İlanları",
    description: DESCRIPTION,
    images: ["/og-banner.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Motomototo",
        description: "Türkiye ve Avrupa araç alım satım pazaryeri",
        inLanguage: "tr-TR",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Motomototo",
        url: SITE_URL,
        image: `${SITE_URL}/og-banner.jpg`,
        areaServed: [
          { "@type": "Country", name: "Türkiye" },
          { "@type": "Place", name: "Avrupa" },
        ],
      },
    ],
  };

  return (
    <html lang="tr">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
