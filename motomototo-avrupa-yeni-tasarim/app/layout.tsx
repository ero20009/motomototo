import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://motomototo.com.tr"),
  title: {
    default: "Motomototo | Türkiye ve Avrupa İkinci El & Sıfır Araç İlanları",
    template: "%s | Motomototo",
  },
  description:
    "Türkiye ve Avrupa'dan binlerce onaylı otomobil, motosiklet, ticari araç ve karavan ilanını keşfedin. Güvenli alışveriş ve ücretsiz ilan verme avantajıyla aracınızı hemen alın veya satın.",
  alternates: {
    canonical: "/",
    languages: {
      "tr-TR": "/",
    },
  },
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
    url: "https://motomototo.com.tr",
    siteName: "Motomototo",
    title: "Motomototo | Türkiye ve Avrupa Araç Alım Satım Pazaryeri",
    description:
      "Türkiye ve Avrupa'dan binlerce onaylı otomobil, motosiklet, ticari araç ve karavan ilanını keşfedin. Güvenli alışveriş ve ücretsiz ilan verme avantajıyla aracınızı kolayca alın veya satın.",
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
    title: "Motomototo | Türkiye ve Avrupa Araç Alım Satım Pazaryeri",
    description:
      "Türkiye ve Avrupa'dan binlerce onaylı araç ilanını keşfedin. Güvenli alışveriş ve ücretsiz ilan verme avantajıyla aracınızı alın veya satın.",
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
        "@id": "https://motomototo.com.tr",
        url: "https://motomototo.com.tr",
        name: "Motomototo",
        description: "Türkiye ve Avrupa araç alım satım pazaryeri",
        inLanguage: "tr-TR",
        potentialAction: {
          "@type": "SearchAction",
          target: "https://motomototo.com.tr{search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "AutoDealer",
        "@id": "https://motomototo.com.tr",
        name: "Motomototo",
        url: "https://motomototo.com.tr",
        logo: "https://motomototo.com.tr",
        image: "https://motomototo.com.tr",
        address: {
          "@type": "PostalAddress",
          addressCountry: "TR",
        },
        areaServed: ["TR", "EU"],
      },
    ],
  };

  return (
    <html lang="tr">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
