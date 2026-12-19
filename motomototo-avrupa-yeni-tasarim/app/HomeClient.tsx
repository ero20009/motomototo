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

  return h("div", { style: { minHeight: "100vh", background: "#0b1120", color: "#f8fafc", fontFamily: "system-ui, sans-serif" } },
    h("header", { style: { background: "#0f172a", borderBottom: "1px solid #1e293b", padding: "14px 16px" } },
      h("div", { style: { maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" } },
        h("a", { href: "/", style: { color: "#fff", textDecoration: "none", fontWeight: 900, fontSize: "20px" } }, "MOTOMOTOTO"),
        h("div", { style: { display: "flex", gap: "10px" } },
          h("a", { href: "/guvenli-alisveris", style: { color: "#94a3b8", textDecoration: "none", padding: "8px 10px", fontSize: "14px" } }, "Güvenli Alışveriş"),
          h("a", { href: "/kurumsal-basvuru", style: { color: "#94a3b8", textDecoration: "none", padding: "8px 10px", fontSize: "14px" } }, "Kurumsal"),
          h("a", { href: "/giris", style: { border: "1px solid #334155", color: "#fff", textDecoration: "none", padding: "8px 14px", borderRadius: "8px", fontSize: "14px" } }, "Giriş Yap"),
          h("a", { href: "/ilan-ver", style: { background: "#e11d48", color: "#fff", textDecoration: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: 700, fontSize: "14px" } }, "+ İlan Ver")
        )
      )
    ),
    h("section", { style: { background: "linear-gradient(135deg,#0f172a,#1e1b4b)", padding: "40px 16px", borderBottom: "1px solid #1e293b" } },
      h("div", { style: { maxWidth: "1200px", margin: "0 auto" } },
        h("h1", { style: { fontSize: "32px", fontWeight: 900, margin: "0 0 10px 0" } }, "Doğru araç, doğru yerde."),
        h("p", { style: { color: "#cbd5e1", margin: "0 0 20px 0" } }, "Türkiye genelindeki araç ilanlarını inceleyin, filtreleyin ve satıcılarla güvenle iletişime geçin."),
        h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "10px", background: "#0f172a", padding: "14px", borderRadius: "12px", border: "1px solid #334155" } },
          h("input", { placeholder: "Marka, model veya yıl...", value: q, onChange: (e: any) => setQ(e.target.value), style: { padding: "10px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#fff" } }),
          h("input", { placeholder: "Şehir (İstanbul, Ankara...)", value: city, onChange: (e: any) => setCity(e.target.value), style: { padding: "10px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#fff" } }),
          h("button", { onClick: () => { setCat("Tümü"); setCity(""); setQ(""); }, style: { padding: "10px", borderRadius: "8px", border: "none", background: "#334155", color: "#fff", fontWeight: 700, cursor: "pointer" } }, "Temizle")
        )
      )
    ),
    h("main", { style: { maxWidth: "1200px", margin: "0 auto", padding: "24px 16px" } },
      h("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" } },
        cats.map((c) => h("button", { key: c, onClick: () => setCat(c), style: { padding: "7px 14px", borderRadius: "99px", border: "1px solid #334155", background: cat === c ? "#e11d48" : "#0f172a", color: "#fff", cursor: "pointer", fontSize: "13px" } }, c))
      ),
      h("h2", { style: { fontSize: "20px", fontWeight: 800, marginBottom: "16px" } }, `Vitrin İlanları (${list.length})`),
      list.length === 0
        ? h("div", { style: { background: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px", padding: "36px", textAlign: "center" } },
            h("p", { style: { color: "#cbd5e1", marginBottom: "14px" } }, "Bu kriterlere uygun aktif ilan bulunamadı."),
            h("a", { href: "/ilan-ver", style: { background: "#e11d48", color: "#fff", textDecoration: "none", padding: "10px 18px", borderRadius: "8px", fontWeight: 700 } }, "İlk İlanı Sen Ver")
          )
        : h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: "16px" } },
            list.map((i) => h("div", { key: i.id, style: { background: "#0f172a", border: i.isFeatured ? "1px solid #e11d48" : "1px solid #1e293b", borderRadius: "12px", overflow: "hidden" } },
              h("img", { src: i.image || "/placeholder-car.svg", alt: `${i.brand} ${i.model}`, style: { width: "100%", height: "170px", objectFit: "cover", background: "#1e293b" } }),
              h("div", { style: { padding: "12px" } },
                h("div", { style: { fontSize: "12px", color: "#94a3b8" } }, `${i.category} · ${i.city || "Türkiye"}`),
                h("h3", { style: { fontSize: "16px", fontWeight: 800, margin: "4px 0" } }, `${i.brand} ${i.model}`),
                h("div", { style: { fontSize: "13px", color: "#cbd5e1", marginBottom: "8px" } }, `${i.year} · ${i.km} ${i.unit} · ${i.fuel || ""} · ${i.gear || ""}`),
                h("div", { style: { fontSize: "17px", fontWeight: 900, color: "#38bdf8" } }, `${Number(i.price || 0).toLocaleString("tr-TR")} TL`)
              )
            ))
          )
    ),
    h("footer", { style: { borderTop: "1px solid #1e293b", padding: "20px 16px", marginTop: "40px", textAlign: "center", color: "#94a3b8", fontSize: "13px" } }, "© 2026 Motomototo Araç Pazaryeri")
  );
}





 

    

