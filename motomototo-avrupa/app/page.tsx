"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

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

function HomePage() {
  const [ilanlar, setIlanlar] = useState<Ilan[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState("");
  const [arama, setArama] = useState("");
  const [kategori, setKategori] = useState("Tümü");
  const [marka, setMarka] = useState("");
  const [sehir, setSehir] = useState("");
  const [modalAcik, setModalAcik] = useState(false);
  const [seciliIlan, setSeciliIlan] = useState<Ilan | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [yeni, setYeni] = useState({
    baslik: "",
    marka: "",
    model: "",
    yil: 2022,
    km: 0,
    fiyat: 0,
    sehir: "",
    kategori: "Otomobil",
    aciklama: "",
  });

  useEffect(() => {
    ilanlariGetir();
  }, []);

  async function ilanlariGetir() {
    setYukleniyor(true);
    setHata("");
    if (!supabase) {
      setHata("Supabase ortam değişkenleri (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY) tanımlı değil.");
      setYukleniyor(false);
      return;
    }
    const { data, error } = await supabase.from("ilanlar").select("*").order("created_at", { ascending: false });
    if (error) setHata("Hata: " + error.message);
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
    const { error } = await supabase.from("ilanlar").insert([
      { ...yeni, yil: Number(yeni.yil), km: Number(yeni.km), fiyat: Number(yeni.fiyat) },
    ]);
    setKaydediliyor(false);
    if (error) {
      alert("İlan eklenemedi: " + error.message);
    } else {
      setModalAcik(false);
      setYeni({ baslik: "", marka: "", model: "", yil: 2022, km: 0, fiyat: 0, sehir: "", kategori: "Otomobil", aciklama: "" });
      ilanlariGetir();
    }
  }

  const liste = ilanlar.filter((i) => {
    const k = !arama || [i.baslik, i.marka, i.model].some((x) => x?.toLowerCase().includes(arama.toLowerCase()));
    const kat = kategori === "Tümü" || i.kategori === kategori;
    const m = !marka || i.marka?.toLowerCase().includes(marka.toLowerCase());
    const s = !sehir || i.sehir?.toLowerCase().includes(sehir.toLowerCase());
    return k && kat && m && s;
  });

  const inp: React.CSSProperties = { width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px", marginBottom: "10px", boxSizing: "border-box" };
  const btn: React.CSSProperties = { backgroundColor: "#1d4ed8", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc", fontFamily: "system-ui, sans-serif", color: "#0f172a" }}>
      <header style={{ backgroundColor: "#fff", borderBottom: "1px solid #e2e8f0", padding: "14px 20px" }}>
        <div style={{ maxWidth: "1150px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ backgroundColor: "#facc15", fontWeight: 800, fontSize: "20px", padding: "6px 12px", borderRadius: "6px" }}>motomototo</span>
            <span style={{ fontSize: "13px", color: "#64748b" }}>Vasıta İlan Platformu</span>
          </div>
          <input type="text" placeholder="Marka, model veya kelime ara..." value={arama} onChange={(e) => setArama(e.target.value)} style={{ ...inp, maxWidth: "380px", margin: 0 }} />
          <button type="button" onClick={() => setModalAcik(true)} style={btn}>+ Ücretsiz İlan Ver</button>
        </div>
      </header>

      <main style={{ maxWidth: "1150px", margin: "24px auto", padding: "0 20px", display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
        <aside style={{ width: "240px", backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "16px" }}>
          <h3 style={{ margin: "0 0 10px 0", fontSize: "15px" }}>Kategoriler</h3>
          {["Tümü", "Otomobil", "Motosiklet", "SUV & Pick-up", "Ticari"].map((k) => (
            <div key={k} onClick={() => setKategori(k)} style={{ padding: "8px", borderRadius: "6px", cursor: "pointer", backgroundColor: kategori === k ? "#eef4ff" : "transparent", color: kategori === k ? "#1d4ed8" : "#334155", fontWeight: kategori === k ? 600 : 400 }}>{k}</div>
          ))}
          <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "14px 0" }} />
          <small style={{ fontWeight: 600 }}>Marka</small>
          <input type="text" placeholder="Örn: BMW, Honda" value={marka} onChange={(e) => setMarka(e.target.value)} style={inp} />
          <small style={{ fontWeight: 600 }}>Şehir</small>
          <input type="text" placeholder="Örn: İstanbul, Ankara" value={sehir} onChange={(e) => setSehir(e.target.value)} style={inp} />
          <button type="button" onClick={() => { setArama(""); setKategori("Tümü"); setMarka(""); setSehir(""); }} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", backgroundColor: "#f1f5f9", cursor: "pointer" }}>Temizle</button>
        </aside>

        <section style={{ flex: 1, minWidth: "280px" }}>
          <div style={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "14px", marginBottom: "16px", fontWeight: 700 }}>
            Vitrin İlanları ({liste.length})
          </div>
          {hata && <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "14px", borderRadius: "8px", marginBottom: "16px" }}>{hata}</div>}
          {yukleniyor ? (
            <div style={{ backgroundColor: "#fff", padding: "30px", borderRadius: "8px", textAlign: "center", color: "#64748b" }}>İlanlar yükleniyor...</div>
          ) : liste.length === 0 ? (
            <div style={{ backgroundColor: "#fff", padding: "30px", borderRadius: "8px", textAlign: "center", color: "#64748b" }}>İlan bulunamadı. İlk ilanı siz ekleyebilirsiniz.</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "16px" }}>
              {liste.map((ilan) => (
                <div key={ilan.id} onClick={() => setSeciliIlan(ilan)} style={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden", cursor: "pointer" }}>
                  <div style={{ height: "140px", backgroundColor: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#64748b" }}>
                    {ilan.resim_url ? <img src={ilan.resim_url} alt={ilan.baslik} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : ilan.marka}
                  </div>
                  <div style={{ padding: "12px" }}>
                    <div style={{ fontSize: "12px", color: "#64748b" }}>{ilan.kategori || "Otomobil"} • {ilan.sehir}</div>
                    <h4 style={{ margin: "6px 0", fontSize: "15px" }}>{ilan.baslik}</h4>
                    <div style={{ fontSize: "13px", color: "#475569", marginBottom: "8px" }}>{ilan.marka} {ilan.model} {ilan.yil ? `• ${ilan.yil}` : ""}</div>
                    <div style={{ fontSize: "16px", fontWeight: 700, color: "#1d4ed8" }}>{Number(ilan.fiyat).toLocaleString("tr-TR")} {ilan.para_birimi || "TL"}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {modalAcik && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", zIndex: 50 }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "10px", padding: "20px", width: "100%", maxWidth: "460px", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <strong>Yeni Vasıta İlanı Ver</strong>
              <button type="button" onClick={() => setModalAcik(false)} style={{ border: "none", background: "none", cursor: "pointer" }}>Kapat</button>
            </div>
            <input type="text" placeholder="İlan Başlığı *" value={yeni.baslik} onChange={(e) => setYeni({ ...yeni, baslik: e.target.value })} style={inp} />
            <select value={yeni.kategori} onChange={(e) => setYeni({ ...yeni, kategori: e.target.value })} style={inp}>
              <option value="Otomobil">Otomobil</option>
              <option value="Motosiklet">Motosiklet</option>
              <option value="SUV & Pick-up">SUV & Pick-up</option>
              <option value="Ticari">Ticari</option>
            </select>
            <input type="text" placeholder="Marka *" value={yeni.marka} onChange={(e) => setYeni({ ...yeni, marka: e.target.value })} style={inp} />
            <input type="text" placeholder="Model" value={yeni.model} onChange={(e) => setYeni({ ...yeni, model: e.target.value })} style={inp} />
            <input type="text" placeholder="Şehir *" value={yeni.sehir} onChange={(e) => setYeni({ ...yeni, sehir: e.target.value })} style={inp} />
            <input type="number" placeholder="Yıl" value={yeni.yil} onChange={(e) => setYeni({ ...yeni, yil: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Kilometre" value={yeni.km} onChange={(e) => setYeni({ ...yeni, km: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Fiyat (TL) *" value={yeni.fiyat} onChange={(e) => setYeni({ ...yeni, fiyat: Number(e.target.value) })} style={inp} />
            <textarea rows={3} placeholder="Açıklama" value={yeni.aciklama} onChange={(e) => setYeni({ ...yeni, aciklama: e.target.value })} style={inp} />
            <button type="button" onClick={ilanEkle} disabled={kaydediliyor} style={{ ...btn, width: "100%" }}>{kaydediliyor ? "Yayınlanıyor..." : "İlanı Yayınla"}</button>
          </div>
        </div>
      )}

      {seciliIlan && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", zIndex: 50 }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "10px", padding: "20px", width: "100%", maxWidth: "460px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <strong>{seciliIlan.baslik}</strong>
              <button type="button" onClick={() => setSeciliIlan(null)} style={{ border: "none", background: "none", cursor: "pointer" }}>Kapat</button>
            </div>
            <div style={{ fontSize: "20px", fontWeight: 800, color: "#1d4ed8", marginBottom: "10px" }}>{Number(seciliIlan.fiyat).toLocaleString("tr-TR")} {seciliIlan.para_birimi || "TL"}</div>
            <p><strong>Araç:</strong> {seciliIlan.marka} {seciliIlan.model} ({seciliIlan.yil || "-"})</p>
            <p><strong>KM / Şehir:</strong> {seciliIlan.km?.toLocaleString("tr-TR") || "-"} km • {seciliIlan.sehir}</p>
            <p>{seciliIlan.aciklama || "Açıklama yok."}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;

