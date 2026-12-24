import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import HomeClient from "./HomeClient";
import DemoNote from "./components/DemoNote";
import { DEMO_LISTINGS } from "@/lib/demoListings";
import type { ListingCard } from "@/lib/listings";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

async function getListings(): Promise<ListingCard[]> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );

  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) console.error("listings sorgusu başarısız:", error.message);
  if (error || !data) return [];

  const ids = data.map((r: any) => r.id);

  const covers: Record<string, string> = {};
  if (ids.length > 0) {
    const { data: media, error: mErr } = await supabase
      .from("listing_media")
      .select("listing_id, storage_key, is_cover, sort_order")
      .in("listing_id", ids)
      .order("sort_order", { ascending: true });
    if (mErr) console.error("listing_media sorgusu başarısız:", mErr.message);
    (media || []).forEach((m: any) => {
      const key = String(m.listing_id);
      if (!covers[key] || m.is_cover) covers[key] = m.storage_key;
    });
  }

  const orgIds = Array.from(
    new Set(data.map((r: any) => r.organization_id).filter(Boolean))
  );
  const orgs: Record<string, any> = {};
  if (orgIds.length > 0) {
    const { data: orgRows, error: oErr } = await supabase
      .from("organizations")
      .select("id, name, verification_status")
      .in("id", orgIds);
    if (oErr) console.error("organizations sorgusu başarısız:", oErr.message);
    (orgRows || []).forEach((o: any) => (orgs[o.id] = o));
  }

  const mapped: (ListingCard & { _boost: number })[] = data.map((r: any) => {
    const key = covers[String(r.id)];
    const image = key
      ? supabase.storage.from("listing-images").getPublicUrl(key).data
          .publicUrl
      : "/placeholder-car.svg";
    const org = r.organization_id ? orgs[r.organization_id] : null;
    return {
      id: String(r.id),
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

  return mapped.map(({ _boost, ...rest }) => rest);
}

export default async function Page() {
  const listings = await getListings();
  /* Veritabanında yayında ilan yoksa tasarım önizlemesi için örnek BMW ilanları gösterilir. */
  const usingDemo = listings.length === 0;
  return (
    <>
      {usingDemo && <DemoNote />}
      <HomeClient initialListings={usingDemo ? DEMO_LISTINGS : listings} />
    </>
  );
}
