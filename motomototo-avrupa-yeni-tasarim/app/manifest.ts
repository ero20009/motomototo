import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Motomototo | Güvenilir Araç İlanları Platformu",
    short_name: "Motomototo",
    description:
      "Motomototo'da satılık otomobil, SUV ve ticari araç ilanlarını keşfedin, karşılaştırın ve satıcılarla güvenle iletişime geçin.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#142c4b",
    lang: "tr",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
