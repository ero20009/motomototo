import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import ListingDetailClient, {
  type FullListingDetail,
  type SellerInfo,
} from "./ListingDetailClient";
import type { SimilarListing } from "@/lib/listings";
import { normalizeVehicleCondition, type VehicleConditionData } from "@/lib/vehicleCondition";
import { normalizeListingDetails, type ListingDetailsData } from "@/lib/listingDetails";

const SITE_URL = "https://motomototo.com.tr";

export const revalidate = 60;

const SELECT = `
  id, listing_no, user_id, category, brand, model, year, mileage, fuel_type, transmission, price, currency, city, created_at,
  organization_id, status,
  listing_media ( id, storage_key, sort_order, is_cover )
`;

const getListing = cache(async (id: string) => {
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

  /* Satıcı bilgisi: kurumsal kayıt varsa galeri adı ve onay durumu */
  let seller: SellerInfo = { type: "Bireysel", name: "Bireysel satıcı", verified: false };
  if (listing.organization_id) {
    seller = { type: "Galeri", name: "Galeri", verified: false };
    const { data: org, error: orgErr } = await supabase
      .from("organizations")
      .select("name, verification_status")
      .eq("id", listing.organization_id)
      .maybeSingle();
    if (!orgErr && org) {
      seller = {
        type: "Galeri",
        name: org.name || "Galeri",
        verified: org.verification_status === "approved",
      };
    }
  } else if (listing.user_id) {
    const { data: prof, error: profErr } = await supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("id", listing.user_id)
      .maybeSingle();
    if (!profErr && prof) {
      seller = {
        type: "Bireysel",
        name: prof.full_name || "Bireysel satıcı",
        verified: false,
      };
    }
  }

  /* Benzer ilanlar: aynı kategori, mevcut ilan hariç */
  let similar: SimilarListing[] = [];
  const { data: simRows, error: simErr } = await supabase
    .from("listings")
    .select("id, category, brand, model, year, mileage, city, price, currency")
    .eq("status", "active")
    .eq("category", listing.category)
    .neq("id", listing.id)
    .order("created_at", { ascending: false })
    .limit(6);

  if (!simErr && simRows && simRows.length > 0) {
    const simIds = simRows.map((r) => r.id);
    const covers: Record<string, string> = {};
    const { data: simMedia } = await supabase
      .from("listing_media")
      .select("listing_id, storage_key, is_cover, sort_order")
      .in("listing_id", simIds)
      .order("sort_order", { ascending: true });
    (simMedia || []).forEach((m) => {
      const key = String(m.listing_id);
      if (!covers[key] || m.is_cover) covers[key] = m.storage_key;
    });
    similar = simRows.map((r) => {
      const key = covers[String(r.id)];
      return {
        id: String(r.id),
        brand: r.brand,
        model: r.model,
        year: Number(r.year) || 0,
        km: Math.round(Number(r.mileage || 0)).toLocaleString("tr-TR"),
        unit: r.category === "Tarım traktörü" ? "saat" : "km",
        city: r.city || "",
        price: Number(r.price) || 0,
        currency: r.currency || "TRY",
        image: key
          ? supabase.storage.from("listing-images").getPublicUrl(key).data.publicUrl
          : "/placeholder-car.svg",
      };
    });
  }

  /* Araç durumu ve araç bilgileri (tablo/kolon yoksa sessizce geç) */
  let condition: VehicleConditionData | null = null;
  let details: ListingDetailsData | null = null;
  const { data: condRow, error: condErr } = await supabase
    .from("listing_vehicle_info")
    .select("parts, expertise, details")
    .eq("listing_id", listing.id)
    .maybeSingle();
  if (!condErr) {
    if (condRow) {
      condition = normalizeVehicleCondition(condRow);
      details = normalizeListingDetails((condRow as { details?: unknown }).details);
    }
  } else {
    /* details kolonu henüz eklenmediyse eski sorguyla devam et */
    const { data: legacyRow, error: legacyErr } = await supabase
      .from("listing_vehicle_info")
      .select("parts, expertise")
      .eq("listing_id", listing.id)
      .maybeSingle();
    if (!legacyErr && legacyRow) condition = normalizeVehicleCondition(legacyRow);
  }

  return { listing, media, seller, similar, condition, details };
});

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await getListing(id);
  if (!result) return { title: "İlan bulunamadı", robots: { index: false } };

  const { listing } = result;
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

  const { listing, media, seller, similar, condition, details } = result;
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
      <ListingDetailClient
        listing={listing}
        media={media}
        seller={seller}
        similar={similar}
        condition={condition}
        details={details}
      />
    </>
  );
}
