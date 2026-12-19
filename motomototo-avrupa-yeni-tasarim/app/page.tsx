import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { fetchActiveListings } from "../lib/listings";

export const revalidate = 60;

// openGraph'ı burada tanımlamıyoruz: sayfa düzeyinde tanımlanırsa
// layout'taki openGraph (görsel, başlık) tamamen ezilir.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Page() {
  const listings = await fetchActiveListings();
  return <HomeClient initialListings={listings} />;
}
