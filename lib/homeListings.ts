import type { ListingCard } from "@/lib/listings";

/** Ana sayfa vitrini: sayfa başına ilan sayısı ve çekilecek alanlar. */
export const HOME_PAGE_SIZE = 24;

export type HomeFilters = {
  category?: string;
  brand?: string;
  model?: string;
  province?: string;
  district?: string;
  q?: string;
  ids?: string[];
  currency?: string;
  priceMin?: string;
  priceMax?: string;
  yearMin?: string;
  yearMax?: string;
  kmMin?: string;
  kmMax?: string;
  fuel?: string;
  gear?: string;
  seller?: string;
};

export type HomeSort =
  | "default"
  | "price_asc"
  | "price_desc"
  | "year_desc"
  | "year_asc"
  | "km_asc"
  | "newest";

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
export async function fetchHomeListings(
  from: number,
  to: number,
  filters: HomeFilters = {},
  sort: HomeSort = "default"
): Promise<ListingCard[]> {
  /* Supabase istemcisi yalnızca sorgu anında yüklenir; ana sayfanın ilk paketine girmez. */
  const { supabase } = await import("@/lib/supabase");
  let q = supabase
    .from("listings")
    .select(HOME_LISTING_COLUMNS)
    .in("status", ["active", "sold"])
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

  if (filters.ids) {
    if (filters.ids.length === 0) return [];
    q = q.in("id", filters.ids);
  }

  if (filters.category && filters.category !== "Tümü") q = q.eq("category", filters.category);
  if (filters.brand) q = q.eq("brand", filters.brand);
  if (filters.model) q = q.eq("model", filters.model);
  if (filters.province) q = q.ilike("city", `${filters.province}%`);
  if (filters.district) q = q.ilike("city", `%${filters.district}%`);
  if (filters.currency) q = q.eq("currency", filters.currency);
  if (filters.fuel) q = q.eq("fuel_type", filters.fuel);
  if (filters.gear) q = q.eq("transmission", filters.gear);
  if (filters.seller === "Galeri") q = q.not("organization_id", "is", null);
  if (filters.seller === "Bireysel") q = q.is("organization_id", null);

  const pMin = filters.priceMin?.trim() ? Number(filters.priceMin) : null;
  const pMax = filters.priceMax?.trim() ? Number(filters.priceMax) : null;
  if (pMin !== null && Number.isFinite(pMin)) q = q.gte("price", pMin);
  if (pMax !== null && Number.isFinite(pMax)) q = q.lte("price", pMax);
  const yMin = filters.yearMin?.trim() ? Number(filters.yearMin) : null;
  const yMax = filters.yearMax?.trim() ? Number(filters.yearMax) : null;
  if (yMin !== null && Number.isFinite(yMin)) q = q.gte("year", yMin);
  if (yMax !== null && Number.isFinite(yMax)) q = q.lte("year", yMax);
  const kMin = filters.kmMin?.trim() ? Number(filters.kmMin) : null;
  const kMax = filters.kmMax?.trim() ? Number(filters.kmMax) : null;
  if (kMin !== null && Number.isFinite(kMin)) q = q.gte("mileage", kMin);
  if (kMax !== null && Number.isFinite(kMax)) q = q.lte("mileage", kMax);

  const needle = filters.q?.trim();
  if (needle) {
    const safe = needle.replace(/[,()]/g, " ").replace(/\s+/g, " ").trim();
    if (safe) {
      const parts = [`brand.ilike.%${safe}%`, `model.ilike.%${safe}%`, `city.ilike.%${safe}%`, `category.ilike.%${safe}%`, `fuel_type.ilike.%${safe}%`, `transmission.ilike.%${safe}%`];
      if (/^\d+$/.test(safe)) {
        parts.push(`year.eq.${safe}`);
        parts.push(`listing_no.eq.${safe}`);
      }
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(safe)) {
        parts.push(`id.eq.${safe}`);
      }
      q = q.or(parts.join(","));
    }
  }

  if (sort === "price_asc") q = q.order("price", { ascending: true });
  else if (sort === "price_desc") q = q.order("price", { ascending: false });
  else if (sort === "year_desc") q = q.order("year", { ascending: false });
  else if (sort === "year_asc") q = q.order("year", { ascending: true });
  else if (sort === "km_asc") q = q.order("mileage", { ascending: true });
  else if (sort === "newest") q = q.order("created_at", { ascending: false });
  else {
    q = q.order("is_featured", { ascending: false }).order("boost_score", { ascending: false }).order("created_at", { ascending: false });
  }

  const { data, error } = await q.range(from, to);

  if (error) {
    console.error("listings sorgusu başarısız:", error.message);
    throw new Error(error.message);
  }
  if (!data) return [];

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

  if (sort === "price_asc" || sort === "price_desc") {
    mapped.sort((a, b) => {
      const pa = Number(a.price) || 0;
      const pb = Number(b.price) || 0;
      return sort === "price_asc" ? pa - pb : pb - pa;
    });
  } else if (sort === "newest") {
    mapped.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  } else {
    mapped.sort(
      (a, b) =>
        Number(b.isFeatured) - Number(a.isFeatured) || b._boost - a._boost
    );
  }

  return mapped.map(({ _boost, ...rest }) => {
    void _boost;
    return rest;
  });
}
