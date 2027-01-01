import type { Metadata } from "next";
import { Suspense } from "react";
import HomeClient from "./HomeClient";
import { fetchHomeListings, HOME_PAGE_SIZE } from "@/lib/homeListings";

export const revalidate = 15;

export const metadata: Metadata = {
  title: "Motomototo | Güvenilir Araç İlanları Platformu",
  description:
    "Motomototo'da satılık otomobil, SUV, ticari araç ve tarım traktörü ilanlarını keşfedin. Fiyat, kilometre ve konuma göre filtreleyin, güvenle iletişime geçin.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Motomototo",
    url: "/",
    title: "Motomototo | Güvenilir Araç İlanları Platformu",
    description:
      "Motomototo'da satılık otomobil, SUV, ticari araç ve tarım traktörü ilanlarını keşfedin. Fiyat, kilometre ve konuma göre filtreleyin, güvenle iletişime geçin.",
    images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Motomototo" }],
  },
};

export default async function Page() {
  let listings: Awaited<ReturnType<typeof fetchHomeListings>> = [];
  try {
    listings = await fetchHomeListings(0, HOME_PAGE_SIZE - 1);
  } catch {
    listings = [];
  }
  /* Yalnızca gerçek yayın ilanları gösterilir; örnek/demo ilan yoktur. */
  return (
    <Suspense fallback={null}>
      <HomeClient initialListings={listings} />
    </Suspense>
  );
}
