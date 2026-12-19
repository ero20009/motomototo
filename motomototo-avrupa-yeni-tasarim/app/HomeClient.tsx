"use client";
import React, { useMemo, useState } from "react";

const h = React.createElement;

export default function HomeClient({ initialListings = [] }: { initialListings?: any[] }) {
  const [cat, setCat] = useState("Tümü");
  const [city, setCity] = useState("");
  const [q, setQ] = useState("");
  const cats = ["Tümü", "Otomobil", "SUV & 4x4", "Motosiklet", "Ticari Araç", "Karavan", "Tarım traktörü"];

  const list = useMemo(() => {
    return (initialListings || []).filter((i) => {
      const okCat = cat === "Tümü" || i.category === cat;
      const okCity = !city || (i.city || "").toLowerCase().includes(city.toLowerCase());
      const okQ = !q || `${i.brand} ${i.model} ${i.city} ${i.year}`.toLowerCase().includes(q.toLowerCase());
      return okCat && okCity && okQ;
    });
  }, [initialListings, cat, city, q]);

  return h(React.Fragment, null,
    h("div", { className: "topline" },
      h("div", { className: "wrap topline-inner" },
        h("span", null, "Türkiye’nin araç ilan platformu"),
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
          h("span", null, "MOTOMOTOTO", h("small", null, "ARAÇ PAZARYERİ"))
        ),
        h("nav", null,
          h("a", { className: "active", href: "#ilanlar" }, "Araç bul"),
          h("a", { href: "#ilanlar" }, "Vitrin ilanları"),
          h("a", { href: "/kurumsal-basvuru" }, "Kurumsal"),
          h("a", { href: "/guvenli-alisveris" }, "Nasıl çalışır?")
        ),
        h("div", { className: "nav-actions" },
          h("a", { href: "/giris", className: "login" }, "Giriş yap"),
          h("a", { href: "/ilan-ver", className: "sell" }, "+ Ücretsiz ilan ver")
        )
      )
    ),
    h("main", { id: "icerik" },
      h("section", { className: "hero" },
        h("div", { className: "hero-bg" },
          h("img", { src: "https://unsplash.com", alt: "", style: { width: "100%", height: "100%", objectFit: "cover" } })
        ),
        h("div", { className: "wrap hero-content" },
          h("div", { className: "eyebrow" }, h("span", null), " YENİ NESİL ARAÇ İLAN PLATFORMU"),
          h("h1", null, "Doğru araç,", h("br", null), h("em", null, "doğru yerde.")),
          h("p", null, "Türkiye genelindeki araç ilanlarını tek platformda inceleyin, karşılaştırın ve satıcılarla güvenle iletişime geçin."),
          h("div", { className: "hero-note" }, "Şeffaf ilan. Kolay arama. Güvenli iletişim.")
        ),
        h("div", { className: "wrap search-wrap" },
          h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "10px", background: "#fff", padding: "14px", borderRadius: "14px", boxShadow: "0 10px 30px rgba(0,0,0,0.15)" } },
            h("input", { placeholder: "Marka, model veya yıl...", value: q, onChange: (e: any) => setQ(e.target.value), style: { padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0", color: "#0f172a" } }),
            h("input", { placeholder: "Şehir (İstanbul, Ankara...)", value: city, onChange: (e: any) => setCity(e.target.value), style: { padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0", color: "#0f172a" } }),
            h("button", { onClick: () => { setCat("Tümü"); setCity(""); setQ(""); }, style: { padding: "12px", borderRadius: "8px", border: "none", background: "#e11d48", color: "#fff", fontWeight: 700, cursor: "pointer" } }, "Filtreleri Temizle")
          )
        )
      ),
      h("section", { className: "wrap", id: "ilanlar", style: { padding: "40px 16px" } },
        h("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" } },
          cats.map((c) => h("button", { key: c, onClick: () => setCat(c), style: { padding: "8px 16px", borderRadius: "99px", border: "1px solid #cbd5e1", background: cat === c ? "#e11d48" : "#fff", color: cat === c ? "#fff" : "#0f172a", cursor: "pointer", fontWeight: 600 } }, c))
        ),
        h("h2", { style: { fontSize: "24px", fontWeight: 800, marginBottom: "20px" } }, `Vitrin İlanları (${list.length})`),
        list.length === 0
          ? h("div", { style: { padding: "40px", textAlign: "center", border: "1px solid #e2e8f0", borderRadius: "16px" } },
              h("p", null, "Bu kriterlere uygun aktif ilan bulunamadı."),
              h("a", { href: "/ilan-ver", className: "sell", style: { display: "inline-block", marginTop: "12px" } }, "İlk İlanı Sen Ver")
            )
          : h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))", gap: "20px" } },
              list.map((i) => h("div", { key: i.id, style: { border: "1px solid #e2e8f0", borderRadius: "14px", overflow: "hidden", background: "#fff" } },
                h("img", { src: i.image || "/placeholder-car.svg", alt: `${i.brand} ${i.model}`, style: { width: "100%", height: "180px", objectFit: "cover" } }),
                h("div", { style: { padding: "14px" } },
                  h("small", { style: { color: "#64748b" } }, `${i.category} · ${i.city || "Türkiye"}`),
                  h("h3", { style: { fontSize: "17px", fontWeight: 800, margin: "4px 0" } }, `${i.brand} ${i.model}`),
                  h("div", { style: { fontSize: "13px", color: "#475569", marginBottom: "8px" } }, `${i.year} · ${i.km} ${i.unit} · ${i.fuel || ""} · ${i.gear || ""}`),
                  h("strong", { style: { fontSize: "18px", color: "#e11d48" } }, `${Number(i.price || 0).toLocaleString("tr-TR")} TL`)
                )
              ))
            )
      ),
      h("section", { className: "dealer", id: "kurumsal" },
        h("div", { className: "wrap dealer-inner" },
          h("div", null,
            h("div", { className: "eyebrow" }, "MOTOMOTOTO KURUMSAL"),
            h("h2", null, "Galeriniz için", h("br", null), h("em", null, "dijital vitrin.")),
            h("p", null, "Otomotiv profesyonelleri için markanızı öne çıkaran ve ilanlarınızın görünürlüğünü artıran kurumsal çözümler sunuyoruz."),
            h("a", { href: "/kurumsal-basvuru", className: "dealer-link" }, "Kurumsal çözümleri inceleyin →")
          ),
          h("div", { className: "dealer-art" },
            h("div", { className: "dealer-stat" }, h("strong", null, "360°"), h("span", null, "Markanıza özel mağaza sayfası")),
            h("div", { className: "dealer-car" },
              h("img", { src: "https://unsplash.com", alt: "Kurumsal vitrin", style: { width: "100%", borderRadius: "16px" } })
            )
          )
        )
      )
    ),
    h("footer", { id: "yardim" },
      h("div", { className: "wrap footer-main" },
        h("div", { className: "footer-brand" },
          h("a", { className: "logo light", href: "/" },
            h("span", { className: "logo-mark" }, "M"),
            h("span", null, "MOTOMOTOTO", h("small", null, "ARAÇ PAZARYERİ"))
          ),
          h("p", null, "Türkiye’nin yeni nesil araç ilan platformu.")
        ),
        h("div", null, h("b", null, "Keşfet"), h("a", { href: "#ilanlar" }, "Otomobil ilanları"), h("a", { href: "#ilanlar" }, "SUV & 4x4"), h("a", { href: "#ilanlar" }, "Ticari araçlar")),
        h("div", null, h("b", null, "Motomototo"), h("a", { href: "/kurumsal-basvuru" }, "Kurumsal"), h("a", { href: "/guvenli-alisveris" }, "Güvenli alışveriş"), h("a", { href: "/ilan-ver" }, "İlan ver"))
      ),
      h("div", { className: "wrap footer-bottom" },
        h("span", null, "© 2026 Motomototo. Tüm hakları saklıdır."),
        h("span", null, "Türkiye · TL / EUR")
      )
    )
  );
}





 

    

