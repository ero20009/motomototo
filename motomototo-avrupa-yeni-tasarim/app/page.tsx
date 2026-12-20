import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import HomeClient from "./HomeClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

async function getListings() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );

  const { data, error } = await supabase
    .from("listings")
    .select("*, listing_media(storage_key, is_cover)")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) console.error("listings sorgusu başarısız:", error.message);
  if (error || !data) return [];

  // Kurumsal bilgiler ayrı çekilir; başarısız olursa ilanlar yine görünür
  const orgIds = Array.from(
    new Set(data.map((r: any) => r.organization_id).filter(Boolean))
  );
  const orgs: Record<string, any> = {};
  if (orgIds.length > 0) {
    const { data: orgRows, error: orgErr } = await supabase
      .from("organizations")
      .select("id, name, verification_status")
      .in("id", orgIds);
    if (orgErr) console.error("organizations sorgusu başarısız:", orgErr.message);
    (orgRows || []).forEach((o: any) => (orgs[o.id] = o));
  }

  const mapped = data.map((r: any) => {
    const cover =
      r.listing_media?.find((m: any) => m.is_cover) || r.listing_media?.[0];
    const image = cover
      ? supabase.storage.from("listing-images").getPublicUrl(cover.storage_key)
          .data.publicUrl
      : "/placeholder-car.svg";
    const org = r.organization_id ? orgs[r.organization_id] : null;
    return {
      id: String(r.id),
      category: r.category || "Otomobil",
      brand: r.brand,
      model: r.model,
      year: r.year,
      km: Math.round(Number(r.mileage || 0)).toLocaleString("tr-TR"),
      unit: r.category === "Tarım traktörü" ? "saat" : "km",
      fuel: r.fuel_type,
      gear: r.transmission,
      city: r.city,
      price: String(Math.round(Number(r.price) || 0)),
      image,
      isFeatured: Boolean(r.is_featured),
      isCorporateVerified: org?.verification_status === "approved",
      orgName: org?.name || null,
      _boost: Number(r.boost_score) || 0,
    };
  });

  // Öne çıkanlar ve yükseltilmiş ilanlar üstte, sonra yeniden eskiye
  mapped.sort(
    (a: any, b: any) =>
      Number(b.isFeatured) - Number(a.isFeatured) || b._boost - a._boost
  );
  return mapped.map(({ _boost, ...rest }: any) => rest);
}

export default async function Page() {
  const listings = await getListings();
  return <HomeClient initialListings={listings} />;
}
