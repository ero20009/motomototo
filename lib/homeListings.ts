import type { ListingCard } from "@/lib/listings";

/** Ana sayfa vitrini: sayfa başına ilan sayısı ve çekilecek alanlar. */
export const HOME_PAGE_SIZE = 24;

export const HOME_LISTING_COLUMNS =
  "id, listing_no, category, brand, model, year, mileage, fuel_type, transmission, price, currency, city, created_at, status, is_featured, featured_until, boost_score, organization_id";

type HomeRow = {
  id: string;
  listing_no?: number | null;
  category?: string | null;
  brand: string;
  model: string;
  year?: number | string | null;
  mileage?: number | string | null;
  fuel_type?: string | null;
  transmission?: string | null;
  price?: number | string | null;
  currency?: string | null;
  city?: string | null;
  created_at?: string | null;
  status?: string | null;
  is_featured?: boolean | null;
  featured_until?: string | null;
  boost_score?: number | null;
  organization_id?: string | null;
};

/**
 * Ana sayfa ilanlarını verilen aralıkta getirir.
 * Yalnızca kart için gereken alanlar seçilir; tüm tablo çekilmez.
 */
export async function fetchHomeListings(from: number, to: number): Promise<ListingCard[]> {
  /* Supabase istemcisi yalnızca sorgu anında yüklenir; ana sayfanın ilk paketine girmez. */
  const { supabase } = await import("@/lib/supabase");
  const { data, error } = await supabase
    .from("listings")
    .select(HOME_LISTING_COLUMNS)
    .eq("status", "active")
    .order("is_featured", { ascending: false })
    .order("boost_score", { ascending: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) console.error("listings sorgusu başarısız:", error.message);
  if (error || !data) return [];

  const rows = data as unknown as HomeRow[];
  const ids = rows.map((r) => r.id);

  const covers: Record<string, string> = {};
  if (ids.length > 0) {
    const { data: media, error: mErr } = await supabase
      .from("listing_media")
      .select("listing_id, storage_key, is_cover, sort_order")
      .in("listing_id", ids)
      .order("is_cover", { ascending: false })
      .order("sort_order", { ascending: true });
    if (mErr) console.error("listing_media sorgusu başarısız:", mErr.message);
    (media || []).forEach((m) => {
      const key = String(m.listing_id);
      if (!covers[key]) covers[key] = m.storage_key;
    });
  }

  const orgIds = Array.from(
    new Set(rows.map((r) => r.organization_id).filter(Boolean))
  ) as string[];
  const orgs: Record<string, { name?: string; verification_status?: string }> = {};
  if (orgIds.length > 0) {
    const { data: orgRows, error: oErr } = await supabase
      .from("organizations")
      .select("id, name, verification_status")
      .in("id", orgIds);
    if (oErr) console.error("organizations sorgusu başarısız:", oErr.message);
    (orgRows || []).forEach((o) => (orgs[String(o.id)] = o));
  }

  const mapped: (ListingCard & { _boost: number })[] = rows.map((r) => {
    const key = covers[String(r.id)];
    const image = key
      ? supabase.storage.from("listing-images").getPublicUrl(key).data.publicUrl
      : "/placeholder-car.svg";
    const org = r.organization_id ? orgs[String(r.organization_id)] : null;
    return {
      id: String(r.id),
      listingNo: r.listing_no ?? null,
      category: r.category || "Otomobil",
      brand: r.brand,
      model: r.model,
      year: Number(r.year) || 0,
      km: Math.round(Number(r.mileage || 0)).toLocaleString("tr-TR"),
      mileage: Math.round(Number(r.mileage || 0)),
      unit: r.category === "Tarım traktörü" ? "saat" : "km",
      fuel: r.fuel_type || "",
      gear: r.transmission || "",
      city: r.city || "",
      price: String(Math.round(Number(r.price) || 0)),
      currency: r.currency || "TRY",
      image,
      createdAt: r.created_at || "",
      status: r.status || "active",
      isFeatured:
        Boolean(r.is_featured) &&
        (!r.featured_until || new Date(r.featured_until) > new Date()),
      isCorporateVerified: org?.verification_status === "approved",
      orgName: org?.name || null,
      sellerType: r.organization_id ? "Galeri" : "Bireysel",
      _boost: Number(r.boost_score) || 0,
    };
  });

  mapped.sort(
    (a, b) =>
      Number(b.isFeatured) - Number(a.isFeatured) || b._boost - a._boost
  );

  return mapped.map(({ _boost, ...rest }) => {
    void _boost;
    return rest;
  });
}
