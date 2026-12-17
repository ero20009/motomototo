import type { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

export const revalidate = 3600; // Her 1 saatte bir otomatik güncellenir

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://motomototo.com.tr';

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  );

  // 1. Sitede gerçekten var olan ana rotalar
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/ilan-ver`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/kurumsal-basvuru`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  // 2. Supabase'deki tüm aktif araç ilanları (/ilan/[id])
  const { data: listings } = await supabase
    .from('listings')
    .select('id, created_at')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(5000);

  const listingRoutes: MetadataRoute.Sitemap = (listings || []).map((item) => ({
    url: `${baseUrl}/ilan/${item.id}`,
    lastModified: item.created_at ? new Date(item.created_at) : new Date(),
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  // 3. Supabase'deki onaylı kurumsal galeriler (/galeri/[slug])
  const { data: galleries } = await supabase
    .from('organizations')
    .select('slug, created_at')
    .eq('verification_status', 'approved')
    .limit(2000);

  const galleryRoutes: MetadataRoute.Sitemap = (galleries || []).map((org) => ({
    url: `${baseUrl}/galeri/${org.slug}`,
    lastModified: org.created_at ? new Date(org.created_at) : new Date(),
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  return [...staticRoutes, ...listingRoutes, ...galleryRoutes];
}
