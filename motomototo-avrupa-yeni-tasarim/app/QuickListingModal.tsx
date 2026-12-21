"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  BadgeCheck,
  Building2,
  ChevronDown,
  Fuel,
  Gauge,
  MapPin,
  Plus,
  User,
  X,
} from "lucide-react";
import { PROVINCES, composeCity, type ListingCard } from "@/lib/listings";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

type SellerType = "bireysel" | "kurumsal";

interface Props {
  open: boolean;
  onClose: () => void;
  onListingAdded: (listing: ListingCard) => void;
}

/* Bir ilanın yayına alınabilmesi için zorunlu en az fotoğraf sayısı */
const MIN_PHOTOS = 8;
const MAX_PHOTOS = 10;

const FUELS = ["Benzin", "Dizel", "Hibrit", "Elektrik", "LPG"];
const GEARS = ["Otomatik", "Manuel"];
const CATEGORIES = [
  "Otomobil",
  "Motosiklet",
  "Ticari araç",
  "Kamyon & çekici",
  "Karavan",
  "Tarım traktörü",
  "Diğer araçlar",
];

export default function QuickListingModal({ open, onClose, onListingAdded }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);

  const [sellerType, setSellerType] = useState<SellerType>("bireysel");
  const [category, setCategory] = useState("Otomobil");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [mileage, setMileage] = useState("");
  const [fuel, setFuel] = useState("Benzin");
  const [gear, setGear] = useState("Otomatik");
  const [price, setPrice] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  /* Modal açıldığında body scroll kilitle */
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  /* Escape ile kapat */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const reset = () => {
    setBrand(""); setModel(""); setYear(new Date().getFullYear());
    setMileage(""); setPrice(""); setProvince(""); setDistrict(""); setFiles([]);
    setFuel("Benzin"); setGear("Otomatik"); setCategory("Otomobil");
    setSellerType("bireysel"); setError(null); setStatus(""); setDone(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const compressToWebP = (file: File): Promise<Blob> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const max = 1400;
        const scale = img.width > max ? max / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas hatası"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("WebP dönüşüm başarısız"))),
          "image/webp",
          0.82
        );
      };
      img.onerror = () => reject(new Error("Fotoğraf okunamadı"));
      img.src = URL.createObjectURL(file);
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!province.trim()) {
      setError("Lütfen il seçin.");
      return;
    }
    if (files.length < MIN_PHOTOS) {
      setError(
        `Bir ilanı yayınlamak için en az ${MIN_PHOTOS} adet araç fotoğrafı eklemelisiniz.`
      );
      return;
    }
    setLoading(true);
    setError(null);
    const cityValue = composeCity(province, district);

    try {
      const { data: { user }, error: authErr } = await supabase.auth.getUser();
      if (authErr || !user) throw new Error("İlan verebilmek için giriş yapmalısınız.");

      /* Kurumsal hesap kontrolü */
      let orgId: string | null = null;
      let orgName: string | null = null;
      let isCorporateVerified = false;

      if (sellerType === "kurumsal") {
        const { data: mem } = await supabase
          .from("organization_members")
          .select("organization_id, organizations(name, verification_status)")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!mem?.organization_id) {
          throw new Error(
            "Kurumsal hesabınız bulunamadı. Önce kurumsal başvuru yapmalısınız."
          );
        }
        orgId = mem.organization_id;
        const org = Array.isArray(mem.organizations)
          ? mem.organizations[0]
          : mem.organizations;
        orgName = org?.name || "Kurumsal Mağaza";
        isCorporateVerified = org?.verification_status === "approved";
      }

      setStatus("İlan kaydı oluşturuluyor...");

      const { data: inserted, error: insertErr } = await supabase
        .from("listings")
        .insert([{
          user_id: user.id,
          organization_id: orgId,
          category,
          brand: brand.trim(),
          model: model.trim(),
          year: Number(year),
          mileage: Number(mileage) || 0,
          fuel_type: fuel,
          transmission: gear,
          price: Number(price),
          currency: "TRY",
          city: cityValue,
          status: "active",
        }])
        .select("id")
        .single();

      if (insertErr) throw insertErr;

      let coverImage = "/placeholder-car.svg";

      if (files.length > 0) {
        setStatus("Fotoğraflar yükleniyor...");
        for (let i = 0; i < files.length; i++) {
          const blob = await compressToWebP(files[i]);
          const key = `${user.id}/${inserted.id}/${Date.now()}-${i}.webp`;
          const { error: upErr } = await supabase.storage
            .from("listing-images")
            .upload(key, blob, { contentType: "image/webp", cacheControl: "31536000" });
          if (upErr) throw new Error("Fotoğraf yükleme hatası: " + upErr.message);

          await supabase.from("listing_media").insert([{
            listing_id: inserted.id,
            storage_key: key,
            sort_order: i,
            is_cover: i === 0,
          }]);

          if (i === 0) {
            coverImage = supabase.storage
              .from("listing-images")
              .getPublicUrl(key).data.publicUrl;
          }
        }
      }

      /* State güncellemesi — sayfa yenilenmez */
      const newListing: ListingCard = {
        id: String(inserted.id),
        category,
        brand: brand.trim(),
        model: model.trim(),
        year: Number(year),
        km: (Number(mileage) || 0).toLocaleString("tr-TR"),
        mileage: Number(mileage) || 0,
        unit: category === "Tarım traktörü" ? "saat" : "km",
        fuel,
        gear,
        city: cityValue,
        price: String(Number(price)),
        currency: "TRY",
        image: coverImage,
        createdAt: new Date().toISOString(),
        status: "active",
        isFeatured: false,
        isCorporateVerified,
        orgName,
        sellerType: orgId ? "Galeri" : "Bireysel",
      };

      onListingAdded(newListing);
      setDone(true);
      setStatus("");
      setTimeout(handleClose, 2000);
    } catch (err: any) {
      setError(err.message || "Beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Overlay */
    <div
      ref={overlayRef}
      className="qlm-overlay"
      onClick={(e) => { if (e.target === overlayRef.current) handleClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Hızlı İlan Ver"
    >
      <div className="qlm-drawer">
        {/* Başlık */}
        <div className="qlm-head">
          <div className="qlm-head-left">
            <span className="qlm-badge"><Plus size={15} /></span>
            <div>
              <div className="qlm-title">Hızlı İlan Ver</div>
              <div className="qlm-subtitle">Ücretsiz · Anında yayın</div>
            </div>
          </div>
          <button type="button" className="qlm-close" onClick={handleClose} aria-label="Kapat">
            <X size={20} />
          </button>
        </div>

        {/* Bireysel / Kurumsal seçimi */}
        <div className="qlm-seller-toggle">
          <button
            type="button"
            className={`qlm-seller-btn${sellerType === "bireysel" ? " active" : ""}`}
            onClick={() => setSellerType("bireysel")}
          >
            <User size={15} /> Bireysel Satıcı
          </button>
          <button
            type="button"
            className={`qlm-seller-btn${sellerType === "kurumsal" ? " active" : ""}`}
            onClick={() => setSellerType("kurumsal")}
          >
            <Building2 size={15} /> Kurumsal Mağaza
          </button>
        </div>

        {sellerType === "kurumsal" && (
          <div className="qlm-corp-note">
            <BadgeCheck size={15} />
            <span>
              Kurumsal hesabınızla ilan verilecek. Hesabınız yoksa{" "}
              <a href="/kurumsal-basvuru">kurumsal başvuru</a> yapın.
            </span>
          </div>
        )}

        {/* Form */}
        <form className="qlm-form" onSubmit={handleSubmit}>
          {/* Hata / Durum / Başarı */}
          {error && (
            <div className="qlm-alert error" role="alert">{error}</div>
          )}
          {status && !error && (
            <div className="qlm-alert info">{status}</div>
          )}
          {done && (
            <div className="qlm-alert success">
              ✓ İlanınız yayına alındı! Liste güncellendi.
            </div>
          )}

          <div className="qlm-row">
            <label className="qlm-field">
              <span>KATEGORİ</span>
              <div className="qlm-select-wrap">
                <select value={category} onChange={(e) => setCategory(e.target.value)} required>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>

            <label className="qlm-field">
              <span>MARKA *</span>
              <input
                type="text"
                required
                placeholder="BMW, Mercedes, Toyota…"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </label>
          </div>

          <div className="qlm-row">
            <label className="qlm-field">
              <span>MODEL *</span>
              <input
                type="text"
                required
                placeholder="320i M Sport"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </label>

            <label className="qlm-field">
              <span>MODEL YILI *</span>
              <input
                type="number"
                required
                min={1960}
                max={new Date().getFullYear() + 1}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="qlm-row">
            <label className="qlm-field">
              <span><Gauge size={12} /> KİLOMETRE</span>
              <input
                type="number"
                min={0}
                placeholder="42500"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
              />
            </label>

            <label className="qlm-field">
              <span><Fuel size={12} /> YAKIT</span>
              <div className="qlm-select-wrap">
                <select value={fuel} onChange={(e) => setFuel(e.target.value)}>
                  {FUELS.map((f) => <option key={f}>{f}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>

            <label className="qlm-field">
              <span>VİTES</span>
              <div className="qlm-select-wrap">
                <select value={gear} onChange={(e) => setGear(e.target.value)}>
                  {GEARS.map((g) => <option key={g}>{g}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>
          </div>

          <div className="qlm-row">
            <label className="qlm-field">
              <span>SATIŞ FİYATI (₺) *</span>
              <input
                type="number"
                required
                min={1}
                placeholder="1850000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>

            <label className="qlm-field">
              <span><MapPin size={12} /> İL *</span>
              <div className="qlm-select-wrap">
                <select
                  required
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                >
                  <option value="">İl seçin</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>

            <label className="qlm-field">
              <span>İLÇE</span>
              <input
                type="text"
                placeholder="Örn. Çankaya"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </label>
          </div>

          {/* Fotoğraf */}
          <label className="qlm-upload">
            <span className="qlm-upload-label">Araç Fotoğrafları (en az {MIN_PHOTOS} zorunlu · WebP · CDN)</span>
            <div className="qlm-upload-box">
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, MAX_PHOTOS))}
              />
              {files.length >= MIN_PHOTOS
                ? <span className="qlm-upload-ok">✓ {files.length} fotoğraf seçildi</span>
                : files.length > 0
                  ? <span>{files.length} fotoğraf seçildi · en az {MIN_PHOTOS} gerekli</span>
                  : <span>En az {MIN_PHOTOS} fotoğraf seçmek için tıklayın</span>}
            </div>
          </label>

          <button type="submit" className="qlm-submit" disabled={loading || done}>
            {loading ? "Yayınlanıyor…" : done ? "✓ Yayında!" : "İlanı Yayınla"}
          </button>
        </form>

        {/* Kurumsal başvuru hızlı erişim */}
        <div className="qlm-corp-cta">
          <Building2 size={18} />
          <div>
            <b>Kurumsal Satıcı mısınız?</b>
            <p>Galeri hesabı açın, sınırsız ilan yayınlayın, onaylı rozet kazanın.</p>
          </div>
          <a href="/kurumsal-basvuru" className="qlm-corp-link">
            Başvur <span>→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
