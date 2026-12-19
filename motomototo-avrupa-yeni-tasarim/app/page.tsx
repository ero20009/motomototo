import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import HomeClient from "./HomeClient";

export const revalidate = 60;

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
    .select(
      "*, organizations(name, slug, verification_status), listing_media(storage_key, is_cover)"
    )
    .eq("status", "active")
    .order("is_featured", { ascending: false })
    .order("boost_score", { ascending: false })
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((r: any) => {
    const cover =
      r.listing_media?.find((m: any) => m.is_cover) || r.listing_media?.[0];
    const image = cover
      ? supabase.storage.from("listing-images").getPublicUrl(cover.storage_key)
          .data.publicUrl
      : "/placeholder-car.svg";
    return {
      id: String(r.id),
      user_id: r.user_id,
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
      isCorporateVerified: r.organizations?.verification_status === "approved",
      orgName: r.organizations?.name || null,
      orgSlug: r.organizations?.slug || null,
    };
  });
}

export default async function Page() {
  const listings = await getListings();
  return <HomeClient initialListings={listings} />;
}


