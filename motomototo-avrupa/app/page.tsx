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
  const [siralama, setSiralama] = useState("yeni");

  const liste = ilanlar
    .filter((i) => (!arama || [i.baslik, i.marka, i.model, i.sehir].some((x) => x?.toLowerCase().includes(arama.toLowerCase())))
      && (kategori === "Tümü" || (kategori === "Favoriler" ? fav.includes(i.id) : i.kategori === kategori))
      && (!marka || i.marka?.toLowerCase().includes(marka.toLowerCase()))
      && (!sehir || i.sehir?.toLowerCase().includes(sehir.toLowerCase())))
    .sort((a, b) => {
      if (siralama === "artan") return Number(a.fiyat) - Number(b.fiyat);
      if (siralama === "azalan") return Number(b.fiyat) - Number(a.fiyat);
      if (siralama === "yil_yeni") return Number(b.yil || 0) - Number(a.yil || 0);
      if (siralama === "yil_eski") return Number(a.yil || 0) - Number(b.yil || 0);
      if (siralama === "km_az") return Number(a.km || 0) - Number(b.km || 0);
      return 0;
    });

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
          </div>        <section style={{ flex: 1, minWidth: 280 }}>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "14px 16px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div><strong>{kategori} Vitrin İlanları</strong> <span style={{ fontSize: 13, color: "#64748b" }}>({liste.length} ilan)</span></div>
            <select value={siralama} onChange={(e) => setSiralama(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13, background: "#fff", cursor: "pointer" }}>
              <option value="yeni">Sıralama: En Yeniler</option>
              <option value="artan">Fiyat: Düşükten Yükseğe</option>
              <option value="azalan">Fiyat: Yüksekten Düşüğe</option>
              <option value="yil_yeni">Yıl: Yeniden Eskiye</option>
              <option value="yil_eski">Yıl: Eskiden Yeniye</option>
              <option value="km_az">Kilometre: En Düşük KM</option>
            </select>
          </div>

          {hata && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: 16, borderRadius: 10, marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <span style={{ fontSize: 14 }}>⚠️ {hata}</span>
              <button type="button" onClick={getir} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Tekrar Dene</button>
            </div>
          )}

          {yukleniyor ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 16 }}>
              {[1, 2, 3, 4].map((n) => (
                <div key={n} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 16, height: 240, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div style={{ height: 130, background: "#e2e8f0", borderRadius: 8 }} />
                  <div style={{ height: 16, width: "70%", background: "#e2e8f0", borderRadius: 4 }} />
                  <div style={{ height: 20, width: "45%", background: "#cbd5e1", borderRadius: 4 }} />
                </div>
              ))}
            </div>
          ) : liste.length === 0 ? (
            <div style={{ background: "#fff", padding: 40, borderRadius: 12, textAlign: "center", border: "1px solid #e2e8f0" }}>
              <h4 style={{ margin: "0 0 8px" }}>Henüz bu kriterde ilan bulunmuyor</h4>
              <button type="button" onClick={() => setModal(true)} style={{ background: "#2563eb", color: "#fff", border: "none", padding: "10px 18px", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>+ İlk İlanı Ekle</button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 16 }}>
              {liste.map((i) => (
                <div key={i.id} onClick={() => setDetay(i)} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden", cursor: "pointer", position: "relative" }}>
                  <button type="button" onClick={(e) => favToggle(i.id, e)} style={{ position: "absolute", top: 10, right: 10, background: "#fff", border: "none", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", color: fav.includes(i.id) ? "#eab308" : "#94a3b8" }}>★</button>
                  <div style={{ height: 150, background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#64748b" }}>
                    {i.resim_url ? <img src={i.resim_url} alt={i.baslik} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : i.marka}
                  </div>
                  <div style={{ padding: 14 }}>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{i.kategori || "Otomobil"} • {i.sehir}</div>
                    <h4 style={{ margin: "6px 0", fontSize: 15 }}>{i.baslik}</h4>
                    <div style={{ fontSize: 13, color: "#475569", marginBottom: 10 }}>{i.marka} {i.model} {i.yil ? `• ${i.yil}` : ""} {i.km ? `• ${Number(i.km).toLocaleString("tr-TR")} km` : ""}</div>
                    <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 8, fontSize: 16, fontWeight: 800, color: "#1d4ed8" }}>{Number(i.fiyat).toLocaleString("tr-TR")} TL</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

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
            <div><strong>{kategori} Vitrin İlanları</strong> <span style={{ fontSize: 13, color: "#64748b" }}>({liste.length} ilan)</span></div>
            <select value={siralama} onChange={(e) => setSiralama(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 }}>
              <option value="yeni">En Yeniler</option>
              <option value="artan">Fiyat: Düşükten Yükseğe</option>
              <option value="azalan">Fiyat: Yüksekten Düşüğe</option>
            </select>
          </div>

          {hata && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: 14, borderRadius: 10, marginBottom: 16 }}>{hata}</div>}
          {yukleniyor ? (
            <div style={{ background: "#fff", padding: 40, borderRadius: 12, textAlign: "center", color: "#64748b" }}>İlanlar yükleniyor...</div>
          ) : liste.length === 0 ? (
            <div style={{ background: "#fff", padding: 40, borderRadius: 12, textAlign: "center", border: "1px solid #e2e8f0" }}>
              <h4 style={{ margin: "0 0 8px" }}>Henüz bu kriterde ilan bulunmuyor</h4>
              <button type="button" onClick={() => setModal(true)} style={{ background: "#2563eb", color: "#fff", border: "none", padding: "10px 18px", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>+ İlk İlanı Ekle</button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 16 }}>
              {liste.map((i) => (
                <div key={i.id} onClick={() => setDetay(i)} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden", cursor: "pointer", position: "relative" }}>
                  <button type="button" onClick={(e) => favToggle(i.id, e)} style={{ position: "absolute", top: 10, right: 10, background: "#fff", border: "none", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", color: fav.includes(i.id) ? "#eab308" : "#94a3b8" }}>★</button>
                  <div style={{ height: 150, background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#64748b" }}>
                    {i.resim_url ? <img src={i.resim_url} alt={i.baslik} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : i.marka}
                  </div>
                  <div style={{ padding: 14 }}>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{i.kategori || "Otomobil"} • {i.sehir}</div>
                    <h4 style={{ margin: "6px 0", fontSize: 15 }}>{i.baslik}</h4>
                    <div style={{ fontSize: 13, color: "#475569", marginBottom: 10 }}>{i.marka} {i.model} {i.yil ? `• ${i.yil}` : ""}</div>
                    <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 8, fontSize: 16, fontWeight: 800, color: "#1d4ed8" }}>{Number(i.fiyat).toLocaleString("tr-TR")} TL</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <div style={{ background: "#fff", borderRadius: 12, padding: 20, width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <strong>Yeni Vasıta İlanı Ver</strong>
              <button type="button" onClick={() => setModal(false)} style={{ border: "none", background: "none", cursor: "pointer" }}>Kapat</button>
            </div>
            <input placeholder="İlan Başlığı *" value={yeni.baslik} onChange={(e) => setYeni({ ...yeni, baslik: e.target.value })} style={inp} />
            <select value={yeni.kategori} onChange={(e) => setYeni({ ...yeni, kategori: e.target.value })} style={inp}>
              <option value="Otomobil">Otomobil</option>
              <option value="Motosiklet">Motosiklet</option>
              <option value="SUV & Pick-up">SUV & Pick-up</option>
              <option value="Ticari">Ticari</option>
            </select>
            <input placeholder="Marka *" value={yeni.marka} onChange={(e) => setYeni({ ...yeni, marka: e.target.value })} style={inp} />
            <input placeholder="Model" value={yeni.model} onChange={(e) => setYeni({ ...yeni, model: e.target.value })} style={inp} />
            <input placeholder="Şehir *" value={yeni.sehir} onChange={(e) => setYeni({ ...yeni, sehir: e.target.value })} style={inp} />
            <input type="number" placeholder="Model Yılı" value={yeni.yil} onChange={(e) => setYeni({ ...yeni, yil: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Kilometre (km)" value={yeni.km} onChange={(e) => setYeni({ ...yeni, km: Number(e.target.value) })} style={inp} />
            <input type="number" placeholder="Fiyat (TL) *" value={yeni.fiyat} onChange={(e) => setYeni({ ...yeni, fiyat: Number(e.target.value) })} style={inp} />
            <input placeholder="Fotoğraf Linki (URL)" value={yeni.resim_url} onChange={(e) => setYeni({ ...yeni, resim_url: e.target.value })} style={inp} />
            <textarea rows={3} placeholder="Araç açıklaması..." value={yeni.aciklama} onChange={(e) => setYeni({ ...yeni, aciklama: e.target.value })} style={inp} />
            <button type="button" onClick={ekle} disabled={kayit} style={{ width: "100%", background: "#2563eb", color: "#fff", border: "none", padding: 12, borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>{kayit ? "Yayınlanıyor..." : "İlanı Yayınla"}</button>
          </div>
        </div>
      )}

      {detay && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <div style={{ background: "#fff", borderRadius: 12, padding: 20, width: "100%", maxWidth: 460 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <strong>{detay.baslik}</strong>
              <button type="button" onClick={() => setDetay(null)} style={{ border: "none", background: "none", cursor: "pointer" }}>Kapat</button>
            </div>
            {detay.resim_url && <img src={detay.resim_url} alt={detay.baslik} style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 8, marginBottom: 12 }} />}
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1d4ed8", marginBottom: 10 }}>{Number(detay.fiyat).toLocaleString("tr-TR")} TL</div>
            <p><strong>Araç:</strong> {detay.marka} {detay.model} ({detay.yil || "-"})</p>
            <p><strong>KM / Şehir:</strong> {detay.km?.toLocaleString("tr-TR") || "-"} km • {detay.sehir}</p>
            <p>{detay.aciklama || "Açıklama girilmemiş."}</p>
          </div>
        </div>
      )}

      <footer style={{ background: "#0f172a", color: "#94a3b8", padding: "24px 20px", marginTop: 48, fontSize: 13 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <strong style={{ color: "#fff" }}>motomototo.com.tr — Güvenilir Vasıta İlan Platformu</strong>
          <span>Hakkımızda • Güvenli Alışveriş • İletişim</span>
        </div>
      </footer>
    </div>
  );
}
