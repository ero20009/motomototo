import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 3600;

const baseUrl = "https://motomototo.com.tr";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "hourly", priority: 1.0 },
    { url: `${baseUrl}/kurumsal-basvuru`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/guvenli-alisveris`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/kvkk`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const { data: listings } = await supabase
    .from("listings")
    .select("id, created_at, updated_at")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1000);

  const listingRoutes: MetadataRoute.Sitemap = (listings || []).map((item: any) => {
    const modified = item.updated_at || item.created_at;
    return {
      url: `${baseUrl}/ilan/${item.id}`,
      ...(modified ? { lastModified: new Date(modified) } : {}),
      changeFrequency: "daily",
      priority: 0.9,
    };
  });

  const { data: galleries } = await supabase
    .from("organizations")
    .select("slug, created_at")
    .eq("verification_status", "approved")
    .limit(1000);

  const galleryRoutes: MetadataRoute.Sitemap = (galleries || [])
    .filter((org: any) => org.slug)
    .map((org: any) => ({
      url: `${baseUrl}/galeri/${org.slug}`,
      ...(org.created_at ? { lastModified: new Date(org.created_at) } : {}),
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  return [...staticRoutes, ...listingRoutes, ...galleryRoutes];
}

