"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const sb = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  : null;

export default function HomePage() {
  const [ilanlar, setIlanlar] = useState<any[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState("");
  const [arama, setArama] = useState("");
  const [kategori, setKategori] = useState("Tümü");
  const [marka, setMarka] = useState("");
  const [sehir, setSehir] = useState("");
  const [siralama, setSiralama] = useState("yeni");
  const [fav, setFav] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [detay, setDetay] = useState<any>(null);
  const [kayit, setKayit] = useState(false);
  const [yeni, setYeni] = useState({ baslik: "", marka: "", model: "", yil: 2023, km: 0, fiyat: 0, sehir: "", kategori: "Otomobil", resim_url: "", aciklama: "" });

  useEffect(() => {
    getir();
    const f = localStorage.getItem("mm_fav");
    if (f) setFav(JSON.parse(f));
  }, []);

  async function getir() {
    setYukleniyor(true);
    setHata("");
    if (!sb) {
      setHata("Supabase bağlantısı bekleniyor (Vercel Environment Variables kontrol edilmeli).");
      setYukleniyor(false);
      return;
    }
    const { data, error } = await sb.from("ilanlar").select("*").order("created_at", { ascending: false });
    if (error) setHata("Veri hatası: " + error.message);
    else setIlanlar(data || []);
    setYukleniyor(false);
  }

  async function ekle() {
    if (!sb || !yeni.baslik || !yeni.marka || !yeni.sehir || !yeni.fiyat) return alert("Başlık, Marka, Şehir ve Fiyat zorunludur.");
    setKayit(true);
    const { error } = await sb.from("ilanlar").insert([{ ...yeni, yil: Number(yeni.yil), km: Number(yeni.km), fiyat: Number(yeni.fiyat) }]);
    setKayit(false);
    if (error) alert("Hata: " + error.message);
    else {
      setModal(false);
      setYeni({ baslik: "", marka: "", model: "", yil: 2023, km: 0, fiyat: 0, sehir: "", kategori: "Otomobil", resim_url: "", aciklama: "" });
      getir();
    }
  }

  function favToggle(id: any, e: React.MouseEvent) {
    e.stopPropagation();
    const g = fav.includes(id) ? fav.filter((x) => x !== id) : [...fav, id];
    setFav(g);
    localStorage.setItem("mm_fav", JSON.stringify(g));
  }

  const liste = ilanlar
    .filter((i) => (!arama || [i.baslik, i.marka, i.model, i.sehir].some((x) => x?.toLowerCase().includes(arama.toLowerCase())))
      && (kategori === "Tümü" || (kategori === "Favoriler" ? fav.includes(i.id) : i.kategori === kategori))
      && (!marka || i.marka?.toLowerCase().includes(marka.toLowerCase()))
      && (!sehir || i.sehir?.toLowerCase().includes(sehir.toLowerCase())))
    .sort((a, b) => (siralama === "artan" ? a.fiyat - b.fiyat : siralama === "azalan" ? b.fiyat - a.fiyat : 0));

  const inp: React.CSSProperties = { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", marginBottom: "10px", boxSizing: "border-box" };

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "system-ui, sans-serif", color: "#0f172a" }}>
      <style>{`
        @keyframes aracYurume { 0% { transform: translateX(100vw); } 100% { transform: translateX(-100%); } }
        @keyframes aracZiplama { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
      `}</style>

      <header style={{ background: "#0f172a", color: "#fff", padding: "14px 20px", position: "sticky", top: 0, zIndex: 30 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setKategori("Tümü")}>
            <span style={{ background: "#facc15", color: "#0f172a", fontWeight: 900, fontSize: 20, padding: "6px 12px", borderRadius: 8 }}>motomototo</span>
            <span style={{ fontSize: 13, color: "#94a3b8" }}>Kurumsal Vasıta Pazaryeri</span>
          </div>
          <input placeholder="Marka, model, şehir veya ilan ara..." value={arama} onChange={(e) => setArama(e.target.value)} style={{ flex: 1, minWidth: 200, maxWidth: 420, padding: "10px 14px", borderRadius: 8, border: "none", background: "#1e293b", color: "#fff" }} />
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={() => setKategori("Favoriler")} style={{ background: "#1e293b", color: "#fff", border: "1px solid #334155", padding: "10px 14px", borderRadius: 8, cursor: "pointer" }}>★ Favoriler ({fav.length})</button>
            <button type="button" onClick={() => setModal(true)} style={{ background: "#2563eb", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>+ Ücretsiz İlan Ver</button>
          </div>
        </div>
      </header>

      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "8px 20px", fontSize: 12, color: "#475569" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <span>✓ Hızlı ve Ücretsiz İlan Yayınlama</span>
          <span>✓ Şeffaf Araç ve Fiyat Karşılaştırma</span>
          <span>✓ Doğrudan Satıcıyla İletişim</span>
        </div>
      </div>

      {/* HAREKETLİ ARAÇ BANNER */}
      <div style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)", color: "#fff", padding: "28px 20px 44px", borderBottom: "3px solid #facc15", position: "relative", overflow: "hidden" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20, position: "relative", zIndex: 2 }}>
          <div style={{ maxWidth: 620 }}>
            <span style={{ background: "#facc15", color: "#0f172a", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 20 }}>TÜRKİYE'NİN YENİ NESİL VASITA VİTRİNİ</span>
            <h1 style={{ margin: "10px 0 8px", fontSize: 26, fontWeight: 800 }}>Hayalinizdeki Araca Güvenle Ulaşın, İlanınızı Ücretsiz Yayınlayın</h1>
            <p style={{ margin: 0, fontSize: 14, color: "#cbd5e1" }}>Otomobil, motosiklet, SUV ve ticari araç ilanlarını komisyonsuz inceleyin; aracınızı dakikalar içinde binlerce alıcıyla buluşturun.</p>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button type="button" onClick={() => setModal(true)} style={{ background: "#facc15", color: "#0f172a", border: "none", padding: "12px 22px", borderRadius: 8, fontWeight: 800, fontSize: 14, cursor: "pointer" }}>+ Ücretsiz İlan Ver</button>
            <button type="button" onClick={() => setKategori("Otomobil")} style={{ background: "rgba(255,255,255,0.12)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)", padding: "12px 18px", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Vitrin İlanlarını İncele</button>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 6, left: 0, width: "100%", borderTop: "1px dashed rgba(255,255,255,0.25)", paddingTop: 4, pointerEvents: "none" }}>
          <div style={{ display: "flex", gap: 80, whiteSpace: "nowrap", fontSize: 24, animation: "aracYurume 16s linear infinite" }}>
            <span style={{ display: "inline-block", animation: "aracZiplama 0.6s ease-in-out infinite" }}>🏎️</span>
            <span style={{ display: "inline-block", animation: "aracZiplama 0.5s ease-in-out infinite" }}>🏍️</span>
            <span style={{ display: "inline-block", animation: "aracZiplama 0.7s ease-in-out infinite" }}>🚙</span>
            <span style={{ display: "inline-block", animation: "aracZiplama 0.6s ease-in-out infinite" }}>🚗</span>
            <span style={{ display: "inline-block", animation: "aracZiplama 0.8s ease-in-out infinite" }}>🚐</span>
          </div>
        </div>
      </div>

      <main style={{ maxWidth: 1200, margin: "24px auto", padding: "0 20px", display: "flex", gap: 20, flexWrap: "wrap", alignItems: "flex-start" }}>
        <aside style={{ width: 250, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>Kategoriler</h3>
          {["Tümü", "Otomobil", "Motosiklet", "SUV & Pick-up", "Ticari"].map((k) => (
            <div key={k} onClick={() => setKategori(k)} style={{ padding: "9px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 4, background: kategori === k ? "#eff6ff" : "transparent", color: kategori === k ? "#1d4ed8" : "#334155", fontWeight: kategori === k ? 700 : 500, fontSize: 14 }}>{k}</div>
          ))}
          <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "14px 0" }} />
          <input placeholder="Marka (BMW, Honda...)" value={marka} onChange={(e) => setMarka(e.target.value)} style={inp} />
          <input placeholder="Şehir (Ankara, İstanbul...)" value={sehir} onChange={(e) => setSehir(e.target.value)} style={inp} />
          <button type="button" onClick={() => { setArama(""); setKategori("Tümü"); setMarka(""); setSehir(""); }} style={{ width: "100%", padding: 9, borderRadius: 8, border: "1px solid #cbd5e1", background: "#f8fafc", fontWeight: 600, cursor: "pointer" }}>Filtreleri Sıfırla</button>
        </aside>

        <section style={{ flex: 1, minWidth: 280 }}>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "14px 16px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
