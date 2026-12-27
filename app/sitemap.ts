import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

export const revalidate = 3600;

const baseUrl = "https://motomototo.com.tr";
const PAGE_SIZE = 1000;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  const listingRoutes: MetadataRoute.Sitemap = [];
  let from = 0;
  while (true) {
    const { data } = await supabase
      .from("listings")
      .select("id, created_at")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
    if (!data || data.length === 0) break;
    for (const item of data) {
      listingRoutes.push({
        url: `${baseUrl}/ilan/${item.id}`,
        ...(item.created_at ? { lastModified: new Date(item.created_at) } : {}),
        changeFrequency: "daily",
        priority: 0.9,
      });
    }
    if (data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return [...staticRoutes, ...listingRoutes];
}
