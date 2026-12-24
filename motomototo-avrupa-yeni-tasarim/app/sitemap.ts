import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 3600;

const baseUrl = "https://motomototo.com.tr";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );

  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "hourly", priority: 1.0 },
    { url: `${baseUrl}/kurumsal-basvuru`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/guvenli-alisveris`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/kvkk`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/hakkimizda`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/iletisim`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/sikca-sorulan-sorular`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/ilan-yayin-kurallari`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/uyelik-sozlesmesi`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/kullanim-kosullari`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/cerez-politikasi`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const { data: listings } = await supabase
    .from("listings")
    .select("id, created_at")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1000);

  const listingRoutes: MetadataRoute.Sitemap = (listings || []).map((item: any) => ({
    url: `${baseUrl}/ilan/${item.id}`,
    ...(item.created_at ? { lastModified: new Date(item.created_at) } : {}),
    changeFrequency: "daily",
    priority: 0.9,
  }));

  return [...staticRoutes, ...listingRoutes];
}
