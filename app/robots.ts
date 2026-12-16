import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/giris-yap', '/kayit-ol', '/hesabim', '/admin', '/api/'],
      },
    ],
    sitemap: 'https://motomototo.com.tr',
  };
}
