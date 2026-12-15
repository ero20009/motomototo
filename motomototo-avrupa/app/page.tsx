 "use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = sbUrl && sbKey ? createClient(sbUrl, sbKey) : null;

interface Ilan {
  id: number | string;
  baslik: string;
  marka: string;
  model?: string;
  yil?: number;
  km?: number;
  fiyat: number;
  para_birimi?: string;
  sehir: string;
  kategori?: string;
  aciklama?: string;
  resim_url?: string;
}

export default function HomePage() {
  const [ilanlar, setIlanlar] = useState<Ilan[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState("");
  const [arama, setArama] = useState("");
  const [kategori, setKategori] = useState("Tümü");
  const [marka, setMarka] = useState("");
  const [sehir, setSehir] = useState("");
  const [siralama, setSiralama] = useState("yeni");
  const [favoriler, setFavoriler] = useState<(number | string)[]>([]);
  const [modalAcik, setModalAcik] = useState(false);
  const [seciliIlan, setSeciliIlan] = useState<Ilan | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [yeni, setYeni] = useState({ baslik: "", marka: "", model: "", yil: 2023, km: 0, fiyat: 0, sehir: "", kategori: "Otomobil", resim_url: "", aciklama: "" });

  useEffect(() => {
    ilanlariGetir();
    const k = localStorage.getItem("motomototo_fav");
    if (k) setFavoriler(JSON.parse(k));
  }, []);

  function favDegistir(id: number | string, e: React.MouseEvent) {
    e.stopPropagation();
    const g = favoriler.includes(id) ? favoriler.filter((x) => x !== id) : [...favoriler, id];
    setFavoriler(g);
    localStorage.setItem("motomototo_fav", JSON.stringify(g));
  }

  async function ilanlariGetir() {
    setYukleniyor(true);
    setHata("");
    if (!supabase) {
      setHata("Veritabanı bağlantısı bekleniyor (Vercel Environment Variables kontrol edilmeli).");
      setYukleniyor(false);
      return;
    }
    const { data, error } = await supabase.from("ilanlar").select("*").order("created_at", { ascending: false });
    if (error) setHata("Veri çekme hatası: " + error.message);
    else setIlanlar(data || []);
    setYukleniyor(false);
  }

  async function ilanEkle() {
    if (!supabase) return;
    if (!yeni.baslik || !yeni.marka || !yeni.sehir || !yeni.fiyat) {
      alert("Lütfen Başlık, Marka, Şehir ve Fiyat alanlarını doldurun.");
      return;
    }
    setKaydediliyor(true);
    const { error } = await supabase.from("ilanlar").insert([{ ...yeni, yil: Number(yeni.yil), km: Number(yeni.km), fiyat: Number(yeni.fiyat) }]);
    setKaydediliyor(false);
    if (error) alert("Kayıt hatası: " + error.message);
    else {
      setModalAcik(false);
      setYeni({ baslik: "", marka: "", model: "", yil: 2023, km: 0, fiyat: 0, sehir: "", kategori: "Otomobil", resim_url: "", aciklama: "" });
      ilanlariGetir();
    }
  }

  const liste = ilanlar
    .filter((i) => {
      const k = !arama || [i.baslik, i.marka, i.model, i.sehir].some((x) => x?.toLowerCase().includes(arama.toLowerCase()));
      const kat = kategori === "Tümü" || (kategori === "Favoriler" ? favoriler.includes(i.id) : i.kategori === kategori);
      const m = !marka || i.marka?.toLowerCase().includes(marka.toLowerCase());
      const s = !sehir || i.sehir?.toLowerCase().includes(sehir.toLowerCase());
      return k && kat && m && s;
    })
    .sort((a, b) => (siralama === "artan" ? Number(a.fiyat) - Number(b.fiyat) : siralama === "azalan" ? Number(b.fiyat) - Number(a.fiyat) : 0));

  const inp: React.CSSProperties = { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", marginBottom: "10px", boxSizing: "border-box" };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f1f5f9", fontFamily: "system-ui, sans-serif", color: "#0f172a" }}>
      <header style={{ backgroundColor: "#0f172a", color: "#fff", padding: "14px 20px", position: "sticky", top: 0, zIndex: 30, boxShadow: "0 2px 10px rgba(0,0,0,0.12)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }} onClick={() => setKategori("Tümü")}>
            <span style={{ backgroundColor: "#facc15", color: "#0f172a", fontWeight: 900, fontSize: "20px", padding: "6px 12px", borderRadius: "8px" }}>motomototo</span>
            <span style={{ fontSize: "13px", color: "#94a3b8" }}>Kurumsal Vasıta Pazaryeri</span>
          </div>
          <input type="text" placeholder="Marka, model, şehir veya ilan ara..." value={arama} onChange={(e) => setArama(e.target.value)} style={{ flex: 1, minWidth: "220px", maxWidth: "440px", padding: "10px 14px", borderRadius: "8px", border: "none", backgroundColor: "#1e293b", color: "#fff", outline: "none" }} />
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" onClick={() => setKategori("Favoriler")} style={{ backgroundColor: "#1e293b", color: "#fff", border: "1px solid #334155", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>★ Favoriler ({favoriler.length})</button>
            <button type="button" onClick={() => setModalAcik(true)} style={{ backgroundColor: "#2563eb", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "8px", fontSize: "14px", fontWeight: 700, cursor: "pointer" }}>+ Ücretsiz İlan Ver</button>
          </div>
        </div>
      </header>

      <div style={{ backgroundColor: "#fff", borderBottom: "1px solid #e2e8f0", padding: "8px 20px", fontSize: "12px", color: "#475569" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
          <span>✓ Hızlı ve Ücretsiz İlan Yayınlama</span>
          <span>✓ Şeffaf Araç ve Fiyat Karşılaştırma</span>
          <span>✓ Doğrudan Satıcıyla İletişim</span>
        </div>
      </div>

      <main style={{ maxWidth: "1200px", margin: "24px auto", padding: "0 20px", display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
        <aside style={{ width: "250px", backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
          <h3 style={{ margin: "0 0 10px 0", fontSize: "15px" }}>Kategoriler</h3>
          {["Tümü", "Otomobil", "Motosiklet", "SUV & Pick-up", "Ticari"].map((k) => (
            <div key={k} onClick={() => setKategori(k)} style={{ padding: "9px 12px", borderRadius: "8px", cursor: "pointer", marginBottom: "4px", backgroundColor: kategori === k ? "#eff6ff" : "transparent", color: kategori === k ? "#1d4ed8" : "#334155", fontWeight: kategori === k ? 700 : 500, fontSize: "14px" }}>{k}</div>
          ))}
          <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "14px 0" }} />
          <input type="text" placeholder="Marka (Örn: BMW, Honda)" value={marka} onChange={(e) => setMarka(e.target.value)} style={inp} />
          <input type="text" placeholder="Şehir (Örn: Ankara, İstanbul)" value={sehir} onChange={(e) => setSehir(e.target.value)} style={inp} />
          <button type="button" onClick={() => { setArama(""); setKategori("Tümü"); setMarka(""); setSehir(""); }} style={{ width: "100%", padding: "9px", borderRadius: "8px", border: "1px solid #cbd5e1", backgroundColor: "#f8fafc", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}>Filtreleri Sıfırla</button>
        </aside>

        <section style={{ flex: 1, minWidth: "280px" }}>
          <div style={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px 16px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
            <div><strong>{kategori} Vitrin İlanları</strong> <span style={{ fontSize: "13px", color: "#64748b" }}>({liste.length} ilan)</span></div>
            <select value={siralama} onChange={(e) => setSiralama(e.target.value)} style={{ padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13px" }}>
              <option value="yeni">En Yeniler</option>
              <option value="artan">Fiyat: Düşükten Yükseğe</option>
              <option value="azalan">Fiyat: Yüksekten Düşüğe</option>
            </select>
          </div>

          {hata && <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "14px", borderRadius: "10px", marginBottom: "16px", fontSize: "14px" }}>{hata}</div>}

          {yukleniyor ? (
            <div style={{ backgroundColor: "#fff", padding: "40px", borderRadius: "12px", textAlign: "center", color: "#64748b" }}>İlanlar yükleniyor...</div>
          ) : liste.length === 0 ? (
            <div style={{ backgroundColor: "#fff", padding: "40px 20px", borderRadius: "12px", textAlign: "center", border: "1px solid #e2e8f0" }}>
              <h4 style={{ margin: "0 0 8px 0" }}>Henüz bu kriterde ilan bulunmuyor</h4>
              <p style={{ margin: "0 0 14px 0", fontSize: "14px", color: "#64748b" }}>Ücretsiz ilk ilanı ekleyerek vitrinde yerinizi alın.</p>
              <button type="button" onClick={() => setModalAcik(true)} style={{ backgroundColor: "#2563eb", color: "#fff", border: "none", padding: "10px 18px", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}>+ İlk İlanı Ekle</button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "16px" }}>
              {liste.map((ilan) => (
