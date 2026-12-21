import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import ListingDetailClient, {
  type FullListingDetail,
} from "./ListingDetailClient";

const SITE_URL = "https://motomototo.com.tr";

export const revalidate = 60;

const SELECT = `
  id, category, brand, model, year, mileage, fuel_type, transmission, price, currency, city, created_at,
  listing_media ( id, storage_key, sort_order, is_cover )
`;

const getListing = cache(async (id: string) => {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );

  const { data, error } = await supabase
    .from("listings")
    .select(SELECT)
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();

  if (error || !data) return null;

  const listing = data as unknown as FullListingDetail;
  const media = [...(listing.listing_media || [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((m) => ({
      id: m.id,
      url: supabase.storage.from("listing-images").getPublicUrl(m.storage_key)
        .data.publicUrl,
    }));

  return { listing, media };
});

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await getListing(id);
  if (!result) return { title: "İlan bulunamadı", robots: { index: false } };

  const { listing, media } = result;
  const isHours = listing.category === "Tarım traktörü";
  const unit = isHours ? "saat" : "km";
  const currencySign = listing.currency === "EUR" ? "€" : "₺";
  const title = `${listing.year} ${listing.brand} ${listing.model} - ${listing.city}`;
  const description = `${listing.year} model ${listing.brand} ${listing.model}, ${Number(listing.mileage).toLocaleString("tr-TR")} ${unit}, ${listing.fuel_type}, ${listing.transmission}. ${listing.city}'da ${Number(listing.price).toLocaleString("tr-TR")} ${currencySign}.`;
  // Sosyal paylaşım için ilan fotoğrafından üretilen 1200x630 JPG görsel.
  // WebP fotoğrafları bazı platformlarda görünmediği için bu rota JPEG döndürür.
  const image = `/ilan/${listing.id}/image`;

  return {
    title,
    description,
    alternates: { canonical: `/ilan/${listing.id}` },
    openGraph: {
      type: "website",
      locale: "tr_TR",
      siteName: "Motomototo",
      url: `/ilan/${listing.id}`,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, type: "image/jpeg", alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params;
  const result = await getListing(id);
  if (!result) notFound();

  const { listing, media } = result;
  const url = `${SITE_URL}/ilan/${listing.id}`;
  const isHours = listing.category === "Tarım traktörü";
  const price = Number(listing.price) || 0;
  const mileage = Number(listing.mileage) || 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    "@id": `${url}#vehicle`,
    url,
    name: `${listing.year} ${listing.brand} ${listing.model}`,
    ...(media.length > 0 ? { image: media.map((m) => m.url) } : {}),
    brand: { "@type": "Brand", name: listing.brand },
    model: listing.model,
    vehicleModelDate: String(listing.year),
    fuelType: listing.fuel_type,
    vehicleTransmission: listing.transmission,
    ...(!isHours && mileage > 0
      ? {
          mileageFromOdometer: {
            "@type": "QuantitativeValue",
            value: mileage,
            unitCode: "KMT",
          },
        }
      : {}),
    ...(price > 0
      ? {
          offers: {
            "@type": "Offer",
            url,
            price,
            priceCurrency: listing.currency === "EUR" ? "EUR" : "TRY",
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ListingDetailClient listing={listing} media={media} />
    </>
  );
}
