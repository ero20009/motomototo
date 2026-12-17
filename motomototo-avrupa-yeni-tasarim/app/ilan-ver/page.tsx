"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

// Harici dosya aramayan dahili WebP + CDN Görsel Sıkıştırıcı ve Yükleyici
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
    cacheControl: "31536000", // 1 yıllık CDN önbelleği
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

  // Form alanları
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
        throw new Error("İlan verebilmek için önce ana sayfadan giriş yapmalısınız.");
      }

      if (files.length === 0) {
        throw new Error("Lütfen en az 1 adet araç fotoğrafı seçin.");
      }

      setStatusText("İlan kaydı oluşturuluyor...");

      // 1. Veritabanına ilanı ekle (Bireysel 3 ilan limiti RLS/Trigger ile otomatik kontrol edilir)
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

      // 2. Fotoğrafları WebP'ye dönüştürüp Supabase CDN'e yükle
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
        router.push(`/ilan/${inserted.id}`);
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "İlan eklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 text-slate-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
            {orgId ? `Kurumsal Hesap: ${orgName} (Sınırsız İlan)` : "Bireysel Hesap (3 Ücretsiz İlan Hakkı)"}
          </span>
          <h1 className="text-3xl font-extrabold mt-1">Ücretsiz Araç İlanı Ver</h1>
        </div>
        <Link href="/" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold">
          ← Ana Sayfa
        </Link>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-950/60 border border-red-700 text-red-300 rounded-xl text-sm">
          {errorMsg}
        </div>
      )}

      {statusText && !errorMsg && (
        <div className="mb-6 p-4 bg-blue-950/60 border border-blue-700 text-blue-200 rounded-xl text-sm">
          {statusText}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 bg-slate-900/70 p-6 rounded-2xl border border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Araç Kategorisi *</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800">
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
            <label className="block text-sm font-medium mb-1">Marka *</label>
            <input type="text" required placeholder="Örn: BMW, Mercedes-Benz, Audi" value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Model &amp; Paket *</label>
            <input type="text" required placeholder="Örn: 320i M Sport" value={model} onChange={(e) => setModel(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Model Yılı *</label>
            <input type="number" required min={1960} max={2027} value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Kilometre *</label>
            <input type="number" required min={0} value={mileage} onChange={(e) => setMileage(Number(e.target.value))} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Yakıt Tipi *</label>
            <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800">
              <option value="Benzin">Benzin</option>
              <option value="Dizel">Dizel</option>
              <option value="Hibrit">Hibrit</option>
              <option value="Elektrik">Elektrik</option>
              <option value="LPG">LPG</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Vites *</label>
            <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800">
              <option value="Otomatik">Otomatik</option>
              <option value="Manuel">Manuel</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Satış Fiyatı *</label>
            <input type="number" required min={1} placeholder="Örn: 1850000" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Para Birimi *</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800">
              <option value="TRY">TL (₺)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Şehir *</label>
            <input type="text" required placeholder="Ankara, İstanbul, Berlin..." value={city} onChange={(e) => setCity(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Araç Fotoğrafları (Otomatik WebP + CDN) *</label>
          <input
            type="file"
            required
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 15))}
            className="w-full text-sm text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:bg-blue-600 file:text-white file:font-semibold"
          />
          {files.length > 0 && (
            <span className="text-xs text-emerald-400 mt-1.5 block">
              ✓ {files.length} fotoğraf seçildi (İlk fotoğraf vitrin kapağı olacaktır)
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition disabled:opacity-50"
        >
          {loading ? "Yayınlanıyor..." : "İlanı Şimdi Yayınla"}
        </button>
      </form>
    </div>
  );
}
