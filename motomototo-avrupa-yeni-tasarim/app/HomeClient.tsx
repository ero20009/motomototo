"use client";
import React, { useMemo, useState } from "react";

const h = React.createElement;

export default function HomeClient({ initialListings = [] }: { initialListings?: any[] }) {
  const [cat, setCat] = useState("Tümü");
  const [city, setCity] = useState("");
  const [q, setQ] = useState("");
  const [favs, setFavs] = useState<string[]>([]);

  const categories = [
    { name: "Otomobil", sub: "Binek araçlar" },
    { name: "SUV & 4x4", sub: "Arazi & SUV" },
    { name: "Motosiklet", sub: "Motosiklet" },
    { name: "Ticari Araç", sub: "Hafif & Ağır" },
    { name: "Karavan", sub: "Motokaravan" },
    { name: "Tarım traktörü", sub: "Traktör & İş" },
    { name: "Tümü", sub: "Tüm kategoriler" },
  ];

  const list = useMemo(() => {
    return (initialListings || []).filter((i) => {
      const okCat = cat === "Tümü" || i.category === cat;
      const okCity = !city || (i.city || "").toLowerCase().includes(city.toLowerCase());
      const okQ = !q || `${i.brand} ${i.model} ${i.city} ${i.year}`.toLowerCase().includes(q.toLowerCase());
      return okCat && okCity && okQ;
    });
  }, [initialListings, cat, city, q]);

  const toggleFav = (id: string) => {
    setFavs((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  return h(React.Fragment, null,
    h("div", { className: "topline" },
      h("div", { className: "wrap topline-inner" },
        h("span", null, "Türkiye’nin güvenilir araç ilan platformu"),
        h("div", null,
          h("a", { href: "/guvenli-alisveris" }, "Güvenli alışveriş"),
          h("a", { href: "/kurumsal-basvuru" }, "Kurumsal başvuru"),
          h("span", null, "TR")
        )
      )
    ),
    h("header", { className: "header" },
      h("div", { className: "wrap nav" },
        h("a", { className: "logo", href: "/" },
          h("span", { className: "logo-mark" }, "M"),
          h("span", null, "MOTO", h("span", { className: "logo-oto" }, "MOTO"), "TO", h("small", null, "ARAÇ PAZARYERİ"))
        ),
        h("nav", null,
          h("a", { className: "active", href: "#ilanlar" }, "Araç bul"),
          h("a", { href: "#kategoriler" }, "Kategoriler"),
          h("a", { href: "/kurumsal-basvuru" }, "Kurumsal"),
          h("a", { href: "/guvenli-alisveris" }, "Güvenli alışveriş")
        ),
        h("div", { className: "nav-actions" },
          h("a", { href: "/giris", className: "login" }, "Giriş yap"),
          h("a", { href: "/ilan-ver", className: "sell" }, "+ Ücretsiz ilan ver")
        )
      )
    ),
    h("main", null,
      h("section", { className: "hero" },
        h("div", { className: "wrap hero-inner" },
          h("div", { className: "hero-copy" },
            h("div", { className: "eyebrow" }, h("span", null), "YENİ NESİL ARAÇ İLAN PLATFORMU"),
            h("h1", null, "Doğru araç,", h("br", null), h("em", null, "doğru yerde.")),
            h("p", null, "Türkiye genelindeki bireysel ve kurumsal araç ilanlarını tek platformda inceleyin, karşılaştırın ve satıcılarla güvenle iletişime geçin."),
            h("div", { className: "hero-points" },
              h("span", null, "✓ Şeffaf ilan bilgileri"),
              h("span", null, "✓ Doğrulanmış satıcılar"),
              h("span", null, "✓ Ücretsiz ilan verme")
            )
          ),
          h("div", { className: "hero-visual" },
            h("div", { className: "hero-glow" }),
            h("img", { src: "https://unsplash.com", alt: "Motomototo Vitrin" }),
            h("div", { className: "hero-stamp" },
              h("b", null, "GÜVENLİ PAZARYERİ"),
              h("span", null, "TÜRKİYE GENELİ İLANLAR")
            )
          )
        )
      ),
      h("div", { className: "wrap search-wrap" },
        h("div", { className: "search-panel" },
          h("div", { className: "search-heading" },
            h("div", null, h("b", null, "Hızlı Araç Arama"), h("span", null, "Marka, model, kategori ve şehre göre anında filtreleyin")),
            h("span", { className: "search-type" }, `${list.length} AKTİF İLAN`)
          ),
          h("div", { className: "search-fields" },
            h("label", { className: "field" },
              h("span", null, "KATEGORİ"),
              h("select", { value: cat, onChange: (e: any) => setCat(e.target.value) },
                categories.map((c) => h("option", { key: c.name, value: c.name }, c.name))
              )
            ),
            h("label", { className: "field" },
              h("span", null, "MARKA / MODEL / YIL"),
              h("input", { placeholder: "Örn. BMW 320i, Passat, 2023...", value: q, onChange: (e: any) => setQ(e.target.value) })
            ),
            h("label", { className: "field" },
              h("span", null, "ŞEHİR"),
              h("input", { placeholder: "Örn. İstanbul, Ankara...", value: city, onChange: (e: any) => setCity(e.target.value) })
            ),
            h("button", { type: "button", className: "search-btn", onClick: () => { setCat("Tümü"); setCity(""); setQ(""); } }, "Sıfırla")
          ),
          h("div", { className: "search-bottom" },
            h("span", null, "Popüler: ", h("b", null, "Otomobil · SUV & 4x4 · Motosiklet")),
            h("span", null, "Komisyonsuz doğrudan iletişim")
          )
        )
      ),
      h("section", { className: "wrap categories", id: "kategoriler" },
        h("div", { className: "section-mini-head" },
          h("div", null,
            h("div", { className: "eyebrow dark" }, h("span", null), "KATEGORİLER"),
            h("h2", null, "Araç ", h("em", null, "kategorileri"))
          ),
          h("a", { className: "all-link", href: "#ilanlar" }, "Tüm ilanları gör →")
        ),
        h("div", { className: "category-grid" },
          categories.map((c) =>
            h("button", {
              key: c.name,
              type: "button",
              onClick: () => setCat(c.name),
              className: "category-card",
              style: cat === c.name ? { borderColor: "#e34d42", background: "#fff5f5" } : undefined
            },
              h("div", { className: "category-icon" }, "🚗"),
              h("b", null, c.name),
              h("small", null, c.sub)
            )
          )
        )
      ),
      h("section", { className: "wrap trust-row" },
        h("div", null, h("span", { className: "trust-icon" }, "✓"), h("div", null, h("b", null, "Şeffaf ilanlar"), h("small", null, "Fiyat, kilometre ve araç bilgileri net"))),
        h("div", null, h("span", { className: "trust-icon" }, "⌕"), h("div", null, h("b", null, "Hızlı arama"), h("small", null, "Marka, model ve şehre göre filtreleyin"))),
        h("div", null, h("span", { className: "trust-icon" }, "★"), h("div", null, h("b", null, "Kurumsal vitrin"), h("small", null, "Galeriler için profesyonel mağaza sayfası"))),
        h("div", null, h("span", { className: "trust-icon" }, "♥"), h("div", null, h("b", null, "Favori listesi"), h("small", null, "Beğendiğiniz ilanları kaydedin")))
      ),
      h("section", { className: "wrap listings", id: "ilanlar" },
        h("div", { className: "section-head" },
          h("div", null,
            h("div", { className: "eyebrow dark" }, h("span", null), "VİTRİN"),
            h("h2", null, "Öne çıkan ", h("em", null, "araç ilanları")),
            h("p", null, "Güncel bireysel ve kurumsal ilanlar")
          )
        ),
        h("div", { className: "listing-tools" },
          h("span", null, `Toplam ${list.length} ilan gösteriliyor`),
          h("div", null,
            h("span", { className: "currency" }, "Para Birimi: TL"),
            h("button", { type: "button", className: "filter", onClick: () => { setCat("Tümü"); setCity(""); setQ(""); } }, "Tümünü Göster")
          )
        ),
        h("div", { className: "listing-layout" },
          list.length === 0
            ? h("div", { style: { border: "1px solid #e7ebf0", borderRadius: "10px", padding: "48px 20px", textAlign: "center", background: "#f8fafc" } },
                h("p", { style: { color: "#526174", marginBottom: "14px", fontWeight: 600 } }, "Şu an bu kriterlere uygun aktif ilan bulunmuyor."),
                h("a", { href: "/ilan-ver", className: "sell", style: { display: "inline-flex" } }, "+ İlk İlanı Sen Ver")
              )
            : h("div", { className: "car-grid" },
                list.map((i) =>
                  h("div", { key: i.id, className: "car-card" },
                    h("div", { className: "car-image" },
                      h("img", { src: i.image || "/placeholder-car.svg", alt: `${i.brand} ${i.model}` }),
                      i.isFeatured && h("span", { className: "car-tag" }, "VİTRİN"),
                      h("button", { type: "button", className: favs.includes(i.id) ? "fav saved" : "fav", onClick: () => toggleFav(i.id) }, favs.includes(i.id) ? "♥" : "♡")
                    ),
                    h("div", { className: "car-info" },
                      h("div", { className: "car-brand" }, `${i.category} · ${i.city || "Türkiye"}`),
                      h("h3", null, h("a", { href: `/ilan/${i.id}` }, `${i.brand} ${i.model}`)),
                      h("div", { className: "specs" },
                        h("span", null, `${i.year}`),
                        h("span", null, `${i.km} ${i.unit}`)
                      ),
                      h("div", { className: "specs second" },
                        h("span", null, `${i.fuel || "-"}`),
                        h("span", null, `${i.gear || "-"}`)
                      ),
                      h("div", { className: "car-foot" },
                        h("b", null, `${Number(i.price || 0).toLocaleString("tr-TR")} TL`),
                        h("span", null, i.orgName || "Bireysel")
                      )
                    )
                  )
                )
              ),
                h("aside", { className: "seller-card" },
            h("h3", null, "Aracınızı kolayca ", h("em", null, "satın.")),
            h("a", { href: "/ilan-ver", className: "seller-button", style: { textDecoration: "none", marginBottom: "10px" } }, "Ücretsiz ilan ver →"),
            h("a", { href: "/kurumsal-basvuru", className: "seller-button", style: { textDecoration: "none" } }, "Kurumsal mağaza aç")
          )
        )
      )
    ),
    h("footer", { id: "yardim" },
      h("div", { className: "wrap footer-bottom" },
        h("span", null, "© 2026 Motomototo"),
        h("span", null, "Türkiye · TL")
      )
    )
  );
}




 

    

