"use client";
import React, { useMemo, useState } from "react";

const h = React.createElement;

export default function HomeClient({ initialListings = [] }: { initialListings?: any[] }) {
  const [category, setCategory] = useState("Tümü");
  const [city, setCity] = useState("");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);

  const categories = ["Tümü", "Otomobil", "SUV & 4x4", "Motosiklet", "Ticari Araç", "Karavan", "Tarım traktörü"];

  const filtered = useMemo(() => {
    return (initialListings || []).filter((item) => {
      const matchCat = category === "Tümü" || item.category === category;
      const matchCity = !city || (item.city || "").toLowerCase().includes(city.toLowerCase());
      const text = `${item.brand || ""} ${item.model || ""} ${item.city || ""} ${item.year || ""}`.toLowerCase();
      const matchQuery = !query || text.includes(query.toLowerCase());
      return matchCat && matchCity && matchQuery;
    });
  }, [initialListings, category, city, query]);

  const toggleFav = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return h(
    "div",
    { style: { minHeight: "100vh", background: "#0b1120", color: "#f8fafc", fontFamily: "system-ui, -apple-system, sans-serif" } },
    h(
      "div",
      { style: { background: "#060913", borderBottom: "1px solid #1e293b", fontSize: "12px", color: "#94a3b8" } },
      h(
        "div",
        { style: { maxWidth: "1200px", margin: "0 auto", padding: "8px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" } },
        h("span", null, "Türkiye’nin Yeni Nesil Araç İlan Platformu"),
        h(
          "div",
          { style: { display: "flex", gap: "16px" } },
          h("a", { href: "/guvenli-alisveris", style: { color: "#94a3b8", textDecoration: "none" } }, "Güvenli Alışveriş"),
          h("a", { href: "/kurumsal-basvuru", style: { color: "#94a3b8", textDecoration: "none" } }, "Kurumsal Başvuru")
        )
      )
    ),
    h(
      "header",
      { style: { background: "#0f172a", borderBottom: "1px solid #1e293b", position: "sticky", top: 0, zIndex: 50 } },
      h(
        "div",
        { style: { maxWidth: "1200px", margin: "0 auto", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" } },
        h(
          "a",
          { href: "/", style: { display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "#fff" } },
          h("span", { style: { background: "#e11d48", color: "#fff", fontWeight: 900, width: "36px", height: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" } }, "M"),
          h(
            "div",
            null,
            h("div", { style: { fontWeight: 900, fontSize: "18px", letterSpacing: "0.5px" } }, "MOTOMOTOTO"),
            h("div", { style: { fontSize: "10px", color: "#94a3b8", letterSpacing: "1px" } }, "ARAÇ PAZARYERİ")
          )
        ),
        h(
          "div",
          { style: { display: "flex", gap: "10px", alignItems: "center" } },
          h("a", { href: "/giris", style: { padding: "9px 16px", borderRadius: "10px", border: "1px solid #334155", color: "#f8fafc", textDecoration: "none", fontSize: "14px", fontWeight: 600 } }, "Giriş Yap"),
          h("a", { href: "/ilan-ver", style: { padding: "9px 18px", borderRadius: "10px", background: "#e11d48", color: "#fff", textDecoration: "none", fontSize: "14px", fontWeight: 700 } }, "+ Ücretsiz İlan Ver")
        )
      )
    ),
    h(
      "section",
      { style: { background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)", padding: "48px 16px", borderBottom: "1px solid #1e293b" } },
      h(
        "div",
        { style: { maxWidth: "1200px", margin: "0 auto" } },
        h("div", { style: { color: "#fb7185", fontSize: "12px", fontWeight: 700, letterSpacing: "1px", marginBottom: "8px" } }, "ŞEFFAF İLAN · KOLAY ARAMA · GÜVENLİ İLETİŞİM"),
        h("h1", { style: { fontSize: "36px", fontWeight: 900, margin: "0 0 12px 0", lineHeight: 1.2 } }, "Doğru araç, doğru yerde."),
        h("p", { style: { color: "#cbd5e1", maxWidth: "600px", margin: "0 0 28px 0", fontSize: "15px" } }, "Türkiye genelindeki bireysel ve kurumsal araç ilanlarını tek platformda inceleyin, karşılaştırın ve satıcılarla güvenle iletişime geçin."),
        h(
          "div",
          { style: { background: "#0f172a", padding: "16px", borderRadius: "16px", border: "1px solid #334155", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" } },
          h("input", {
            type: "text",
            placeholder: "Marka, model veya yıl ara...",
            value: query,
            onChange: (e: any) => setQuery(e.target.value),
            style: { padding: "12px 14px", borderRadius: "10px", border: "1px solid #334155", background: "#1e293b", color: "#fff", fontSize: "14px", outline: "none" }
          }),
          h("input", {
            type: "text",
            placeholder: "Şehir (örn. İstanbul, Ankara)",
            value: city,
            onChange: (e: any) => setCity(e.target.value),
            style: { padding: "12px 14px", borderRadius: "10px", border: "1px solid #334155", background: "#1e293b", color: "#fff", fontSize: "14px", outline: "none" }
          }),
          h(
            "button",
            {
              type: "button",
              onClick: () => { setCategory("Tümü"); setCity(""); setQuery(""); },
              style: { padding: "12px 16px", borderRadius: "10px", border: "none", background: "#334155", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "14px" }
            },
            "Filtreleri Temizle"
          )
        )
      )
    ),
    h(
      "main",
      { style: { maxWidth: "1200px", margin: "0 auto", padding: "32px 16px" } },
      h(
        "div",
        { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" } },
        categories.map((cat) =>
          h(
            "button",
            {
              key: cat,
              type: "button",
              onClick: () => setCategory(cat),
              style: {
                padding: "8px 16px",
                borderRadius: "999px",
                border: category === cat ? "1px solid #e11d48" : "1px solid #334155",
                background: category === cat ? "#e11d48" : "#0f172a",
                color: "#fff",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer"
              }
            },
            cat
          )
        )
      ),
      h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" } },
        h("h2", { style: { fontSize: "22px", fontWeight: 800, margin: 0 } }, "Vitrin İlanları"),
        h("span", { style: { color: "#94a3b8", fontSize: "14px" } }, `${filtered.length} ilan listeleniyor`)
      ),
      filtered.length === 0
        ? h(
            "div",
            { style: { background: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "48px 20px", textAlign: "center" } },
            h("p", { style: { fontSize: "16px", color: "#cbd5e1", marginBottom: "16px" } }, "Şu an bu kriterlere uygun aktif ilan bulunamadı."),
            h("a", { href: "/ilan-ver", style: { display: "inline-block", padding: "10px 20px", borderRadius: "10px", background: "#e11d48", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "14px" } }, "İlk İlanı Sen Ver")
          )
        : h(
            "div",
            { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" } },
            filtered.map((item) =>
              h(
                "div",
                {
                  key: item.id,
                  style: {
                    background: "#0f172a",
                    border: item.isFeatured ? "1px solid #e11d48" : "1px solid #1e293b",
                    borderRadius: "16px",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column"
                  }
                },
                h(
                  "div",
                  { style: { position: "relative", height: "190px", background: "#1e293b" } },
                  h("img", {
                    src: item.image || "/placeholder-car.svg",
                    alt: `${item.brand} ${item.model}`,
                    style: { width: "100%", height: "100%", objectFit: "cover" }
                  }),
                  item.isFeatured &&
                    h("span", { style: { position: "absolute", top: "10px", left: "10px", background: "#e11d48", color: "#fff", fontSize: "11px", fontWeight: 800, padding: "4px 8px", borderRadius: "6px" } }, "VİTRİN"),
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: () => toggleFav(item.id),
                      style: { position: "absolute", top: "10px", right: "10px", background: "rgba(15,23,42,0.8)", border: "none", color: favorites.includes(item.id) ? "#e11d48" : "#fff", width: "32px", height: "32px", borderRadius: "50%", cursor: "pointer", fontSize: "16px" }
                    },
                    favorites.includes(item.id) ? "♥" : "♡"
                  )
                ),
                h(
                  "div",
                  { style: { padding: "16px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" } },
                  h(
                    "div",
                    null,
                    h("div", { style: { fontSize: "12px", color: "#94a3b8", marginBottom: "4px" } }, `${item.category} · ${item.city || "Türkiye"}`),
"use client";
import React, { useMemo, useState } from "react";

const h = React.createElement;

export default function HomeClient({ initialListings = [] }: { initialListings?: any[] }) {
  const [category, setCategory] = useState("Tümü");
  const [city, setCity] = useState("");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);

  const categories = ["Tümü", "Otomobil", "SUV & 4x4", "Motosiklet", "Ticari Araç", "Karavan", "Tarım traktörü"];

  const filtered = useMemo(() => {
    return (initialListings || []).filter((item) => {
      const matchCat = category === "Tümü" || item.category === category;
      const matchCity = !city || (item.city || "").toLowerCase().includes(city.toLowerCase());
      const text = `${item.brand || ""} ${item.model || ""} ${item.city || ""} ${item.year || ""}`.toLowerCase();
      const matchQuery = !query || text.includes(query.toLowerCase());
      return matchCat && matchCity && matchQuery;
    });
  }, [initialListings, category, city, query]);

  const toggleFav = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return h(
    "div",
    { style: { minHeight: "100vh", background: "#0b1120", color: "#f8fafc", fontFamily: "system-ui, sans-serif" } },
    h(
      "div",
      { style: { background: "#060913", borderBottom: "1px solid #1e293b", fontSize: "12px", color: "#94a3b8", padding: "8px 16px" } },
      h(
        "div",
        { style: { maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" } },
        h("span", null, "Türkiye’nin Yeni Nesil Araç İlan Platformu"),
        h(
          "div",
          { style: { display: "flex", gap: "16px" } },
          h("a", { href: "/guvenli-alisveris", style: { color: "#94a3b8", textDecoration: "none" } }, "Güvenli Alışveriş"),
          h("a", { href: "/kurumsal-basvuru", style: { color: "#94a3b8", textDecoration: "none" } }, "Kurumsal Başvuru")
        )
      )
    ),
    h(
      "header",
      { style: { background: "#0f172a", borderBottom: "1px solid #1e293b", padding: "14px 16px", position: "sticky", top: 0, zIndex: 50 } },
      h(
        "div",
        { style: { maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" } },
        h(
          "a",
          { href: "/", style: { display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "#fff" } },
          h("span", { style: { background: "#e11d48", color: "#fff", fontWeight: 900, width: "36px", height: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" } }, "M"),
          h("span", { style: { fontWeight: 900, fontSize: "18px" } }, "MOTOMOTOTO")
        ),
        h(
          "div",
          { style: { display: "flex", gap: "10px" } },
          h("a", { href: "/giris", style: { padding: "9px 16px", borderRadius: "10px", border: "1px solid #334155", color: "#fff", textDecoration: "none", fontSize: "14px", fontWeight: 600 } }, "Giriş Yap"),
          h("a", { href: "/ilan-ver", style: { padding: "9px 18px", borderRadius: "10px", background: "#e11d48", color: "#fff", textDecoration: "none", fontSize: "14px", fontWeight: 700 } }, "+ Ücretsiz İlan Ver")
        )
      )
    ),
    h(
      "section",
      { style: { background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)", padding: "44px 16px", borderBottom: "1px solid #1e293b" } },
      h(
        "div",
        { style: { maxWidth: "1200px", margin: "0 auto" } },
        h("h1", { style: { fontSize: "34px", fontWeight: 900, margin: "0 0 10px 0" } }, "Doğru araç, doğru yerde."),
        h("p", { style: { color: "#cbd5e1", margin: "0 0 24px 0", fontSize: "15px" } }, "Türkiye genelindeki araç ilanlarını inceleyin, filtreleyin ve satıcılarla güvenle iletişime geçin."),
        h(
          "div",
          { style: { background: "#0f172a", padding: "14px", borderRadius: "14px", border: "1px solid #334155", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px" } },
          h("input", { type: "text", placeholder: "Marka, model veya yıl ara...", value: query, onChange: (e: any) => setQuery(e.target.value), style: { padding: "12px", borderRadius: "10px", border: "1px solid #334155", background: "#1e293b", color: "#fff", fontSize: "14px" } }),
          h("input", { type: "text", placeholder: "Şehir (örn. İstanbul, Ankara)", value: city, onChange: (e: any) => setCity(e.target.value), style: { padding: "12px", borderRadius: "10px", border: "1px solid #334155", background: "#1e293b", color: "#fff", fontSize: "14px" } }),
          h("button", { type: "button", onClick: () => { setCategory("Tümü"); setCity(""); setQuery(""); }, style: { padding: "12px", borderRadius: "10px", border: "none", background: "#334155", color: "#fff", fontWeight: 700, cursor: "pointer" } }, "Filtreleri Temizle")
        )
      )
    ),
    h(
      "main",
      { style: { maxWidth: "1200px", margin: "0 auto", padding: "28px 16px" } },
      h(
        "div",
        { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "22px" } },
        categories.map((cat) =>
          h("button", { key: cat, type: "button", onClick: () => setCategory(cat), style: { padding: "8px 16px", borderRadius: "999px", border: category === cat ? "1px solid #e11d48" : "1px solid #334155", background: category === cat ? "#e11d48" : "#0f172a", color: "#fff", fontSize: "13px", fontWeight: 600, cursor: "pointer" } }, cat)
        )
      ),
      h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" } },
        h("h2", { style: { fontSize: "22px", fontWeight: 800, margin: 0 } }, "Vitrin İlanları"),
        h("span", { style: { color: "#94a3b8", fontSize: "14px" } }, `${filtered.length} ilan`)
      ),
      filtered.length === 0
        ? h(
            "div",
            { style: { background: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "40px 20px", textAlign: "center" } },
            h("p", { style: { color: "#cbd5e1", marginBottom: "16px" } }, "Bu kriterlere uygun aktif ilan bulunamadı."),
            h("a", { href: "/ilan-ver", style: { display: "inline-block", padding: "10px 20px", borderRadius: "10px", background: "#e11d48", color: "#fff", textDecoration: "none", fontWeight: 700 } }, "İlk İlanı Sen Ver")
          )
        : h(
            "div",
            { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: "18px" } },
            filtered.map((item) =>
              h(
                "div",
                { key: item.id, style: { background: "#0f172a", border: item.isFeatured ? "1px solid #e11d48" : "1px solid #1e293b", borderRadius: "14px", overflow: "hidden" } },
                h(
                  "div",
                  { style: { position: "relative", height: "180px", background: "#1e293b" } },
                  h("img", { src: item.image || "/placeholder-car.svg", alt: `${item.brand} ${item.model}`, style: { width: "100%", height: "100%", objectFit: "cover" } }),
                  item.isFeatured && h("span", { style: { position: "absolute", top: "10px", left: "10px", background: "#e11d48", color: "#fff", fontSize: "11px", fontWeight: 800, padding: "3px 8px", borderRadius: "6px" } }, "VİTRİN"),
                  h("button", { type: "button", onClick: () => toggleFav(item.id), style: { position: "absolute", top: "10px", right: "10px", background: "rgba(15,23,42,0.8)", border: "none", color: favorites.includes(item.id) ? "#e11d48" : "#fff", width: "30px", height: "30px", borderRadius: "50%", cursor: "pointer" } }, favorites.includes(item.id) ? "♥" : "♡")
                ),
                h(
                  "div",
                  { style: { padding: "14px" } },
                  h("div", { style: { fontSize: "12px", color: "#94a3b8", marginBottom: "4px" } }, `${item.category} · ${item.city || "Türkiye"}`),
                  h("h3", { style: { fontSize: "16px", fontWeight: 800, margin: "0 0 6px 0" } }, `${item.brand} ${item.model}`),
                  h("div", { style: { fontSize: "13px", color: "#cbd5e1", marginBottom: "10px" } }, `${item.year} · ${item.km} ${item.unit} · ${item.fuel || ""} · ${item.gear || ""}`),
                  h(
                    "div",
                    { style: { borderTop: "1px solid #1e293b", paddingTop: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontSize: "17px", fontWeight: 900, color: "#38bdf8" } }, `${Number(item.price || 0).toLocaleString("tr-TR")} TL`),
                    item.orgName && h("span", { style: { fontSize: "11px", color: "#4ade80", fontWeight: 600 } }, item.isCorporateVerified ? `✓ ${item.orgName}` : item.orgName)
                  )
                )
              )
            )
          )
    ),
    h(
      "footer",
      { style: { background: "#060913", borderTop: "1px solid #1e293b", padding: "28px 16px", marginTop: "40px", color: "#94a3b8", fontSize: "13px" } },
      h(
        "div",
        { style: { maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" } },
        h("span", null, "© 2026 Motomototo Araç Pazaryeri. Tüm hakları saklıdır."),
        h(
          "div",
          { style: { display: "flex", gap: "16px" } },
          h("a", { href: "/guvenli-alisveris", style: { color: "#94a3b8", textDecoration: "none" } }, "Güvenli Alışveriş"),
          h("a", { href: "/kurumsal-basvuru", style: { color: "#94a3b8", textDecoration: "none" } }, "Kurumsal Başvuru"),
          h("a", { href: "/ilan-ver", style: { color: "#94a3b8", textDecoration: "none" } }, "İlan Ver")
        )




 

    

