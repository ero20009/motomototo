import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/kurumsal-panel", "/mesajlar", "/ilan-ver", "/api/"],
      },
    ],
    sitemap: "https://motomototo.com.tr/sitemap.xml",
  };
}
