import type { Metadata } from "next";
import { Suspense } from "react";
import HomeClient from "./HomeClient";
import { fetchHomeListings, HOME_PAGE_SIZE } from "@/lib/homeListings";

export const revalidate = 15;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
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
