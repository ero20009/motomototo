"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client"; // Supabase istemci yolunuz
import { uploadListingImage } from "@/utils/imageUploader"; // 6. Adımda oluşturduğumuz optimize yükleyici
import { useRouter } from "next/navigation";

export default function CreateListingPage() {
  const supabase = createClient();
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [organization, setOrganization] = useState<{ id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Araç Form Bilgileri
  const [category, setCategory] = useState("Otomobil");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(2023);
  const [mileage, setMileage] = useState(0);
  const [fuelType, setFuelType] = useState("Benzin");
  const [transmission, setTransmission] = useState("Otomatik");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("TRY");
  const [city, setCity] = useState("Ankara");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  // Kullanıcının oturumunu ve varsa kurumsal mağazasını otomatik tespit et
  useEffect(() => {
    async function checkUserContext() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: memberData } = await supabase
        .from("organization_members")
        .select("organization_id, organizations(id, name)")
        .eq("user_id", user.id)
        .maybeSingle();

      if (memberData?.organizations) {
        const org = Array.isArray(memberData.organizations)
          ? memberData.organizations[0]
          : memberData.organizations;
        setOrganization({ id: org.id, name: org.name });
      }
    }
    checkUserContext();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files).slice(0, 15); // Maksimum 15 fotoğraf
    setSelectedFiles(filesArray);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setErrorMsg("İlan verebilmek için önce giriş yapmalısınız.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setStatusText("İlan kaydı oluşturuluyor...");

    try {
      // 1. Önce ilanı 'listings' tablosuna ekle (Bireysel 3 ilan limiti burada veritabanı tarafından kontrol edilir)
      const { data: newListing, error: listingError } = await supabase
        .from("listings")
        .insert([
          {
            user_id: userId,
            organization_id: organization ? organization.id : null, // Kurumsalsa mağaza ID, bireyselse NULL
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
            status: "active", // İsterseniz moderasyon için 'pending_review' yapabilirsiniz
          },
        ])
        .select()
        .single();

      if (listingError) {
        throw new Error(listingError.message);
      }

      // 2. Seçilen fotoğrafları tarayıcıda WebP yapıp sırayla CDN'e yükle
      if (selectedFiles.length > 0) {
        for (let i = 0; i < selectedFiles.length; i++) {
          setStatusText(`Fotoğraflar optimize ediliyor ve CDN'e yükleniyor (${i + 1}/${selectedFiles.length})...`);
          await uploadListingImage({
            file: selectedFiles[i],
            userId,
            listingId: newListing.id,
            sortOrder: i,
            isCover: i === 0, // İlk fotoğraf otomatik vitrin (kapak) fotoğrafı olur
          });
        }
      }

      setStatusText("İlanınız başarıyla yayınlandı!");
      setTimeout(() => {
        router.push("/");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "İlan oluşturulurken bir hata meydana geldi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Ücretsiz Araç İlanı Ver</h1>
          <p className="text-slate-400 text-sm">Türkiye ve Avrupa alıcılarına doğrudan ulaşın.</p>
        </div>

        {/* Hesap Tipi Göstergesi */}
        <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          {organization ? (
            <span className="text-emerald-400 font-semibold">Kurumsal Mağaza: {organization.name} (Sınırsız İlan)</span>
          ) : (
            <span className="text-blue-400 font-semibold">Bireysel (Hobby) Hesap (Maks. 3 Aktif İlan)</span>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-950/60 border border-red-700 text-red-200 rounded-xl text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Kategori *</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800">
              <option value="Otomobil">Otomobil</option>
              <option value="Motosiklet">Motosiklet</option>
              <option value="Ticari araç">Ticari araç</option>
              <option value="Karavan">Karavan</option>
              <option value="Tarım traktörü">Tarım traktörü</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Marka *</label>
            <input type="text" required placeholder="Örn: Mercedes-Benz" value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Model & Paket *</label>
            <input type="text" required placeholder="Örn: C 200 AMG" value={model} onChange={(e) => setModel(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Yıl *</label>
            <input type="number" required min={1950} max={2027} value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Kilometre *</label>
            <input type="number" required min={0} value={mileage} onChange={(e) => setMileage(Number(e.target.value))} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Yakıt *</label>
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
            <label className="block text-sm font-medium mb-1">Fiyat *</label>
            <input type="number" required min={1} placeholder="2675000" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Para Birimi *</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800">
              <option value="TRY">₺ (TL)</option>
              <option value="EUR">€ (EUR)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Şehir *</label>
            <input type="text" required placeholder="Ankara" value={city} onChange={(e) => setCity(e.target.value)} className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800" />
          </div>
        </div>

        {/* CDN Fotoğraf Yükleme Alanı */}
        <div className="p-5 rounded-xl border-2 border-dashed border-slate-700 bg-slate-950/50">
          <label className="block text-sm font-semibold mb-1">Araç Fotoğrafları (Otomatik WebP + CDN Optimizasyonlu)</label>
          <p className="text-xs text-slate-400 mb-3">
            Seçtiğiniz tüm fotoğraflar yüklenmeden önce tarayıcınızda sıkıştırılır. İlk fotoğraf kapak görseli olur.
          </p>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white cursor-pointer"
          />
          {selectedFiles.length > 0 && (
            <p className="text-xs text-emerald-400 mt-2">{selectedFiles.length} adet fotoğraf seçildi ve optimizasyona hazır.</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition disabled:opacity-50"
        >
          {loading ? statusText : "İlanı Yayınla"}
        </button>
      </form>
    </div>
  );
}
