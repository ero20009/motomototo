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

/* İlanlar istek anında üretilir ve 60 saniye önbellekte tutulur. */
export async function generateStaticParams() {
  return [];
}

const SELECT_BASE = `
  id, listing_no, user_id, category, brand, model, year, mileage, fuel_type, transmission, price, currency, city, created_at,
  organization_id, status,
  listing_media ( id, storage_key, sort_order, is_cover )
`;
const SELECT_WITH_DESCRIPTION = `
  id, listing_no, user_id, category, brand, model, description, year, mileage, fuel_type, transmission, price, currency, city, created_at,
  organization_id, status,
  listing_media ( id, storage_key, sort_order, is_cover )
`;

type ListingResult =
  | {
      status: "ok";
      listing: FullListingDetail;
      media: { id: string; url: string }[];
      seller: SellerInfo;
      similar: SimilarListing[];
      condition: VehicleConditionData | null;
      details: ListingDetailsData | null;
      sellerRating: number | null;
      sellerRatingCount: number;
    }
  | { status: "not_found" }
  | { status: "error"; message: string };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const getListing = cache(async (id: string): Promise<ListingResult> => {
  /* Geçersiz kimlik veritabanı hatası vermesin; ilan yok sayılır (404). */
  if (!UUID_RE.test(id)) return { status: "not_found" };

  const first = await supabase
    .from("listings")
    .select(SELECT_WITH_DESCRIPTION)
    .eq("id", id)
    .maybeSingle();

  let row: unknown = first.data;
  let error = first.error;

  /* description sütunu henüz eklenmediyse eski sorguyla devam et */
  if (error && /description/i.test(error.message || "")) {
    const retry = await supabase
      .from("listings")
      .select(SELECT_BASE)
      .eq("id", id)
      .maybeSingle();
    row = retry.data;
    error = retry.error;
  }

  if (error) {
    console.error("İlan sorgusu başarısız:", error.message);
    return { status: "error", message: error.message };
  }
  if (!row) return { status: "not_found" };

  const listing = row as FullListingDetail;
  /* Kapak fotoğrafı her zaman ilk sırada; kalanlar kendi sırasına göre */
  const media = [...(listing.listing_media || [])]
    .sort(
      (a, b) =>
        Number(Boolean(b.is_cover)) - Number(Boolean(a.is_cover)) ||
        (a.sort_order ?? 0) - (b.sort_order ?? 0)
    )
    .map((m) => ({
      id: m.id,
      url: supabase.storage.from("listing-images").getPublicUrl(m.storage_key)
        .data.publicUrl,
    }));

  /* Satıcı, benzer ilanlar ve araç bilgisi birbirinden bağımsız: aynı anda çalıştır */
  const loadSeller = async (): Promise<SellerInfo> => {
    let seller: SellerInfo = { type: "Bireysel", name: "Bireysel satıcı", verified: false };
    const { data: sellerRows, error: sellerErr } = await supabase.rpc("get_listing_seller", {
      p_listing_id: listing.id,
    });
    if (sellerErr) console.error("Satıcı bilgisi alınamadı:", sellerErr.message);
    if (!sellerErr && sellerRows) {
      const row = (Array.isArray(sellerRows) ? sellerRows[0] : sellerRows) as
        | { seller_type?: string; seller_name?: string; verified?: boolean }
        | undefined;
      if (row) {
        seller = {
          type: row.seller_type === "Galeri" ? "Galeri" : "Bireysel",
          name: row.seller_name || "Bireysel satıcı",
          verified: Boolean(row.verified),
        };
      }
    }
    return seller;
  };

  const loadSimilar = async (): Promise<SimilarListing[]> => {
    const { data: simRows, error: simErr } = await supabase
      .from("listings")
      .select("id, category, brand, model, year, mileage, city, price, currency")
      .eq("status", "active")
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .eq("category", listing.category)
      .neq("id", listing.id)
      .order("created_at", { ascending: false })
      .limit(6);
    if (simErr || !simRows || simRows.length === 0) return [];

    const simIds = simRows.map((r) => r.id);
    const covers: Record<string, string> = {};
    const { data: simMedia } = await supabase
      .from("listing_media")
      .select("listing_id, storage_key, is_cover, sort_order")
      .in("listing_id", simIds)
      .order("is_cover", { ascending: false })
      .order("sort_order", { ascending: true });
    (simMedia || []).forEach((m) => {
      const key = String(m.listing_id);
      if (!covers[key]) covers[key] = m.storage_key;
    });
    return simRows.map((r) => {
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
  };

  const loadCondition = async (): Promise<{
    condition: VehicleConditionData | null;
    details: ListingDetailsData | null;
  }> => {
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
    return { condition, details };
  };

  const loadRating = async (): Promise<{ avg: number | null; count: number }> => {
    if (!listing.user_id) return { avg: null, count: 0 };
    const { data } = await supabase
      .from("seller_ratings")
      .select("score")
      .eq("seller_id", listing.user_id);
    const scores = (data || []).map((r: { score: number }) => r.score);
    if (scores.length === 0) return { avg: null, count: 0 };
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    return { avg: Math.round(avg * 10) / 10, count: scores.length };
  };

  const [seller, similar, condData, ratingData] = await Promise.all([
    loadSeller(),
    loadSimilar(),
    loadCondition(),
    loadRating(),
  ]);

  return {
    status: "ok",
    listing,
    media,
    seller,
    similar,
    condition: condData.condition,
    details: condData.details,
    sellerRating: ratingData.avg,
    sellerRatingCount: ratingData.count,
  };
});

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await getListing(id);
  if (result.status === "error") {
    return { title: "İlan yüklenemedi", robots: { index: false } };
  }
  if (result.status === "not_found") {
    return { title: "İlan bulunamadı", robots: { index: false } };
  }

  const { listing } = result;
  const isHours = listing.category === "Tarım traktörü";
  const unit = isHours ? "saat" : "km";
  const currencySign = listing.currency === "EUR" ? "€" : "₺";
  const title = `${listing.year} ${listing.brand} ${listing.model} - ${listing.city}`;
  const generatedDescription = `${listing.year} model ${listing.brand} ${listing.model}, ${Number(listing.mileage).toLocaleString("tr-TR")} ${unit}, ${listing.fuel_type}, ${listing.transmission}. Konum: ${listing.city}. Fiyat: ${Number(listing.price).toLocaleString("tr-TR")} ${currencySign}.`;
  const ownDescription = (listing.description || "").replace(/\s+/g, " ").trim();
  const description = ownDescription
    ? ownDescription.length > 160
      ? `${ownDescription.slice(0, 157).trimEnd()}…`
      : ownDescription
    : generatedDescription;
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
  if (result.status === "error") {
    throw new Error(`İlan bilgisi yüklenemedi: ${result.message}`);
  }
  if (result.status === "not_found") notFound();

  const { listing, media, seller, similar, condition, details, sellerRating, sellerRatingCount } = result;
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
        sellerRating={sellerRating}
        sellerRatingCount={sellerRatingCount}
      />
    </>
  );
}
