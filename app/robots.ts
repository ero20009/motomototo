import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/ilan/', '/galeri/', '/kurumsal-basvuru'],
        disallow: ['/giris-yap', '/kayit-ol', '/hesabim', '/kurumsal-panel', '/admin', '/api/'],
      },
    ],
    sitemap: 'https://motomototo.com.tr',
  };
}
