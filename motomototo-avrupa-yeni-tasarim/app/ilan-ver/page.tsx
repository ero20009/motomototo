"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

async function compressAndUploadWebP(file: File, userId: string, listingId: string) {
  const webpBlob: Blob = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1400;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Görsel işlenemedi."));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("WebP dönüştürme başarısız."))),
        "image/webp",
        0.82
      );
    };
    img.onerror = () => reject(new Error("Fotoğraf okunamadı."));
    img.src = URL.createObjectURL(file);
  });

  const storageKey = `${userId}/${listingId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
  const { error } = await supabase.storage.from("listing-images").upload(storageKey, webpBlob, {
    contentType: "image/webp",
    cacheControl: "31536000",
  });

  if (error) throw new Error("CDN yükleme hatası: " + error.message);
  return storageKey;
}

export default function CreateListingPage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [category, setCategory] = useState("Otomobil");
  const [brand, setBrand] = useState("BMW");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(2023);
  const [mileage, setMileage] = useState(0);
  const [fuelType, setFuelType] = useState("Benzin");
  const [transmission, setTransmission] = useState("Otomatik");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("TRY");
  const [city, setCity] = useState("Ankara");
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      const u = data.user ?? null;
      setUser(u);
      if (u) {
        const { data: mem } = await supabase
          .from("organization_members")
          .select("organization_id, organizations(name)")
          .eq("user_id", u.id)
          .maybeSingle();

        if (mem?.organization_id) {
          setOrgId(mem.organization_id);
          const orgObj = Array.isArray(mem.organizations) ? mem.organizations[0] : mem.organizations;
          setOrgName(orgObj?.name || "Kurumsal Mağaza");
        }
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (!user) {
        throw new Error("İlan verebilmek için önce giriş yapmalısınız.");
      }

      if (files.length === 0) {
        throw new Error("Lütfen en az 1 adet araç fotoğrafı seçin.");
      }

      setStatusText("İlan kaydı oluşturuluyor...");

      const { data: inserted, error: insertError } = await supabase
        .from("listings")
        .insert([
          {
            user_id: user.id,
            organization_id: orgId,
            category,
            brand,
            model,
            year: Number(year),
            mileage: Number(mileage),
            fuel_type: fuelType,
            transmission,
            price: Number(price),
            currency,
            city,
            status: "active",
          },
        ])
        .select("id")
        .single();

      if (insertError) throw insertError;

      setStatusText("Fotoğraflar WebP formatına dönüştürülüp CDN'e yükleniyor...");
      for (let i = 0; i < files.length; i++) {
        const storageKey = await compressAndUploadWebP(files[i], user.id, inserted.id);
        await supabase.from("listing_media").insert([
          {
            listing_id: inserted.id,
            storage_key: storageKey,
            sort_order: i,
            is_cover: i === 0,
          },
        ]);
      }

      setStatusText("İlanınız başarıyla yayınlandı! Yönlendiriliyorsunuz...");
      setTimeout(() => {
        router.push("/");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "İlan eklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "9px 12px",
    borderRadius: "8px",
    backgroundColor: "#060913",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#f1f5f9",
    fontSize: "13px",
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "12px",
    fontWeight: 500,
    color: "#94a3b8",
    marginBottom: "5px",
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#060913", color: "#e2e8f0", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      {/* Kurumsal Üst Çubuk */}
      <header style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", backgroundColor: "#090d1a" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "#fff" }}>
            <span style={{ width: "28px", height: "28px", borderRadius: "7px", backgroundColor: "#2563eb", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "15px" }}>
              M
            </span>
            <span style={{ fontWeight: 800, fontSize: "16px", letterSpacing: "0.02em" }}>
              MOTOMOT<span style={{ color: "#3b82f6" }}>OTO</span>
            </span>
          </Link>

          <Link href="/" style={{ padding: "7px 14px", backgroundColor: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#cbd5e1", borderRadius: "8px", fontSize: "12px", fontWeight: 500, textDecoration: "none" }}>
            ← İlanlara Dön
          </Link>
        </div>
      </header>

      {/* Kompakt İlan Formu */}
      <main style={{ maxWidth: "660px", margin: "0 auto", padding: "32px 20px" }}>
        <div style={{ marginBottom: "20px" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, color: "#3b82f6", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {orgId ? `KURUMSAL MAĞAZA: ${orgName} · SINIRSIZ İLAN` : "BİREYSEL HESAP · 3 ÜCRETSİZ İLAN HAKKI"}
          </span>
          <h1 style={{ fontSize: "21px", fontWeight: 700, color: "#ffffff", margin: "4px 0 4px 0" }}>
            Araç İlanı Yayınla
          </h1>
          <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>
            Araç bilgilerini eksiksiz doldurun; fotoğraflarınız otomatik olarak WebP formatına optimize edilecektir.
          </p>
        </div>

        {errorMsg && (
          <div style={{ marginBottom: "16px", padding: "11px 14px", backgroundColor: "rgba(185,28,28,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#fca5a5", borderRadius: "8px", fontSize: "12.5px" }}>
            {errorMsg}
          </div>
        )}

        {statusText && !errorMsg && (
          <div style={{ marginBottom: "16px", padding: "11px 14px", backgroundColor: "rgba(37,99,235,0.15)", border: "1px solid rgba(59,130,246,0.4)", color: "#93c5fd", borderRadius: "8px", fontSize: "12.5px" }}>
            {statusText}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ backgroundColor: "#0c1222", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "22px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Araç Kategorisi *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
                <option value="Otomobil">Otomobil</option>
                <option value="Motosiklet">Motosiklet</option>
                <option value="Ticari araç">Ticari araç</option>
                <option value="Kamyon & çekici">Kamyon &amp; çekici</option>
                <option value="Karavan">Karavan</option>
                <option value="Tarım traktörü">Tarım traktörü</option>
                <option value="Diğer araçlar">Diğer araçlar</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Marka *</label>
              <input type="text" required placeholder="Örn: BMW, Mercedes-Benz, Audi" value={brand} onChange={(e) => setBrand(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Model &amp; Paket *</label>
              <input type="text" required placeholder="Örn: 320i M Sport" value={model} onChange={(e) => setModel(e.target.value)} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Model Yılı *</label>
              <input type="number" required min={1960} max={2027} value={year} onChange={(e) => setYear(Number(e.target.value))} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Kilometre *</label>
              <input type="number" required min={0} value={mileage} onChange={(e) => setMileage(Number(e.target.value))} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Yakıt Tipi *</label>
              <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} style={inputStyle}>
                <option value="Benzin">Benzin</option>
                <option value="Dizel">Dizel</option>
                <option value="Hibrit">Hibrit</option>
                <option value="Elektrik">Elektrik</option>
                <option value="LPG">LPG</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Vites *</label>
              <select value={transmission} onChange={(e) => setTransmission(e.target.value)} style={inputStyle}>
                <option value="Otomatik">Otomatik</option>
                <option value="Manuel">Manuel</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Satış Fiyatı *</label>
              <input type="number" required min={1} placeholder="1850000" value={price} onChange={(e) => setPrice(e.target.value)} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Para Birimi *</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} style={inputStyle}>
                <option value="TRY">TL (₺)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Şehir *</label>
              <input type="text" required placeholder="Ankara, İstanbul, Berlin..." value={city} onChange={(e) => setCity(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ padding: "12px 14px", backgroundColor: "#060913", border: "1px dashed rgba(255,255,255,0.15)", borderRadius: "8px" }}>
            <label style={labelStyle}>Araç Fotoğrafları (En fazla 15 adet · Otomatik WebP) *</label>
            <input
              type="file"
              required
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 15))}
              style={{ fontSize: "12px", color: "#94a3b8", width: "100%" }}
            />
            {files.length > 0 && (
              <span style={{ fontSize: "11.5px", color: "#34d399", marginTop: "6px", display: "block" }}>
                ✓ {files.length} fotoğraf seçildi (İlk fotoğraf vitrin kapağı olacaktır)
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "4px",
              width: "100%",
              padding: "11px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              fontWeight: 600,
              fontSize: "13.5px",
              borderRadius: "8px",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Yayınlanıyor..." : "İlanı Yayınla"}
          </button>
        </form>
      </main>
    </div>
  );
}

