import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/ilan-ver", "/giris", "/admin", "/panel", "/mesajlar", "/api/"],
      },
    ],
    sitemap: "https://motomototo.com.tr/sitemap.xml",
  };
}
