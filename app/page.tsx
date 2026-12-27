import type { Metadata } from "next";
import { Suspense } from "react";
import HomeClient from "./HomeClient";
import { fetchHomeListings, HOME_PAGE_SIZE } from "@/lib/homeListings";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Page() {
  const listings = await fetchHomeListings(0, HOME_PAGE_SIZE - 1);
  /* Yalnızca gerçek yayın ilanları gösterilir; örnek/demo ilan yoktur. */
  return (
    <Suspense fallback={null}>
      <HomeClient initialListings={listings} />
    </Suspense>
  );
}
