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
import { emptyCondition, hasVehicleCondition, vehicleConditionPayload, type VehicleCondition } from "@/lib/vehicleCondition";
import {
  BARTER_OPTIONS,
  BODY_TYPE_OPTIONS,
  COLOR_OPTIONS,
  DRIVE_OPTIONS,
  HEAVY_DAMAGE_OPTIONS,
  PLATE_OPTIONS,
  VEHICLE_CONDITION_OPTIONS,
  WARRANTY_OPTIONS,
  defaultListingDetails,
  listingDetailsPayload,
  type ListingDetails,
} from "@/lib/listingDetails";
import VehicleConditionFields from "./VehicleConditionFields";
import VehicleFeaturesFields from "./VehicleFeaturesFields";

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
const MIN_PHOTOS = 5;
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
  const [previews, setPreviews] = useState<string[]>([]);
  const [condition, setCondition] = useState<VehicleCondition>(() => emptyCondition());
  const [details, setDetails] = useState<ListingDetails>(() => defaultListingDetails());
  const [features, setFeatures] = useState<string[]>([]);

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const incoming = Array.from(list);
    const room = MAX_PHOTOS - files.length;
    if (room <= 0) {
      setError(`En fazla ${MAX_PHOTOS} fotoğraf ekleyebilirsiniz.`);
      return;
    }
    const accepted = incoming.slice(0, room);
    setError(null);
    setFiles((prev) => [...prev, ...accepted]);
    setPreviews((prev) => [...prev, ...accepted.map((f) => URL.createObjectURL(f))]);
  };

  const removeFile = (index: number) => {
    setPreviews((prev) => {
      const url = prev[index];
      if (url) URL.revokeObjectURL(url);
      return prev.filter((_, i) => i !== index);
    });
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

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
    setPreviews((prev) => { prev.forEach((u) => URL.revokeObjectURL(u)); return []; });
    setCondition(emptyCondition());
    setDetails(defaultListingDetails());
    setFeatures([]);
    setFuel("Benzin"); setGear("Otomatik"); setCategory("Otomobil");
    setSellerType("bireysel"); setError(null); setStatus(""); setDone(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const encodeImage = async (file: File): Promise<{ blob: Blob; ext: string; contentType: string }> => {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("Fotoğraf okunamadı. Lütfen JPG, PNG veya WebP bir fotoğraf seçin."));
      i.src = URL.createObjectURL(file);
    });
    const max = 1400;
    const scale = img.width > max ? max / img.width : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas hatası");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(img.src);
    const toBlob = (type: string) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
    const webp = await toBlob("image/webp");
    if (webp) return { blob: webp, ext: "webp", contentType: "image/webp" };
    const jpg = await toBlob("image/jpeg");
    if (jpg) return { blob: jpg, ext: "jpg", contentType: "image/jpeg" };
    throw new Error("Fotoğraf dönüştürülemedi.");
  };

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

      const wantsCondition = hasVehicleCondition(condition);
      const detailsPayload = listingDetailsPayload({
        ...details,
        seller: sellerType === "kurumsal" ? "Galeriden" : "Sahibinden",
        features,
      });
      /* Tablo/kolon kurulu değilse ilanı yarım bırakmamak için önce kontrol et */
      const { error: infoCheckErr } = await supabase
        .from("listing_vehicle_info")
        .select("listing_id, details")
        .limit(1);
      const detailsReady = !infoCheckErr;
      if (infoCheckErr && wantsCondition) {
        const { error: baseCheckErr } = await supabase
          .from("listing_vehicle_info")
          .select("listing_id")
          .limit(1);
        if (baseCheckErr) {
          throw new Error("Araç özellikleri şu an kaydedilemiyor. Lütfen daha sonra tekrar deneyin.");
        }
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
          const { blob, ext, contentType } = await encodeImage(files[i]);
          const key = `${user.id}/${inserted.id}/${Date.now()}-${i}.${ext}`;
          const { error: upErr } = await supabase.storage
            .from("listing-images")
            .upload(key, blob, { contentType, cacheControl: "31536000" });
          if (upErr) throw new Error("Fotoğraf yüklenemedi: " + upErr.message);

          const { error: mediaErr } = await supabase.from("listing_media").insert([{
            listing_id: inserted.id,
            storage_key: key,
            sort_order: i,
            is_cover: i === 0,
          }]);
          if (mediaErr) throw new Error("Fotoğraf kaydı eklenemedi: " + mediaErr.message);

          if (i === 0) {
            coverImage = supabase.storage
              .from("listing-images")
              .getPublicUrl(key).data.publicUrl;
          }
        }
      }

      if (wantsCondition || (detailsPayload && detailsReady)) {
        const infoRow: Record<string, unknown> = {
          listing_id: inserted.id,
          ...vehicleConditionPayload(condition),
        };
        if (detailsPayload && detailsReady) infoRow.details = detailsPayload;
        const { error: condErr } = await supabase.from("listing_vehicle_info").insert([infoRow]);
        if (condErr) throw new Error("Araç özellikleri kaydedilemedi: " + condErr.message);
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
              <span>SERİ</span>
              <input
                type="text"
                placeholder="Örn. 3 Serisi"
                value={details.series}
                onChange={(e) => setDetails((d) => ({ ...d, series: e.target.value }))}
              />
            </label>

            <label className="qlm-field">
              <span>ARAÇ DURUMU</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.vehicleCondition}
                  onChange={(e) => setDetails((d) => ({ ...d, vehicleCondition: e.target.value }))}
                >
                  {VEHICLE_CONDITION_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>

            <label className="qlm-field">
              <span>KASA TİPİ</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.bodyType}
                  onChange={(e) => setDetails((d) => ({ ...d, bodyType: e.target.value }))}
                >
                  <option value="">Seçin</option>
                  {BODY_TYPE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>
          </div>

          <div className="qlm-row">
            <label className="qlm-field">
              <span>MOTOR GÜCÜ (HP)</span>
              <input
                type="number"
                min={0}
                placeholder="Örn. 170"
                value={details.enginePower}
                onChange={(e) => setDetails((d) => ({ ...d, enginePower: e.target.value }))}
              />
            </label>

            <label className="qlm-field">
              <span>MOTOR HACMİ (CM³)</span>
              <input
                type="number"
                min={0}
                placeholder="Örn. 1598"
                value={details.engineVolume}
                onChange={(e) => setDetails((d) => ({ ...d, engineVolume: e.target.value }))}
              />
            </label>

            <label className="qlm-field">
              <span>ÇEKİŞ</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.drive}
                  onChange={(e) => setDetails((d) => ({ ...d, drive: e.target.value }))}
                >
                  <option value="">Seçin</option>
                  {DRIVE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>
          </div>

          <div className="qlm-row">
            <label className="qlm-field">
              <span>RENK</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.color}
                  onChange={(e) => setDetails((d) => ({ ...d, color: e.target.value }))}
                >
                  <option value="">Seçin</option>
                  {COLOR_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>

            <label className="qlm-field">
              <span>SERVİS GARANTİSİ</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.serviceWarranty}
                  onChange={(e) => setDetails((d) => ({ ...d, serviceWarranty: e.target.value }))}
                >
                  {WARRANTY_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>

            <label className="qlm-field">
              <span>AĞIR HASAR</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.heavyDamage}
                  onChange={(e) => setDetails((d) => ({ ...d, heavyDamage: e.target.value }))}
                >
                  {HEAVY_DAMAGE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>
          </div>

          <div className="qlm-row">
            <label className="qlm-field">
              <span>PLAKA / UYRUK</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.plate}
                  onChange={(e) => setDetails((d) => ({ ...d, plate: e.target.value }))}
                >
                  {PLATE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>

            <label className="qlm-field">
              <span>TAKAS</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.barter}
                  onChange={(e) => setDetails((d) => ({ ...d, barter: e.target.value }))}
                >
                  {BARTER_OPTIONS.map((o) => <option key={o}>{o}</option>)}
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

          {/* Araç özellikleri: boyalı/değişen parça + ekspertiz */}
          <VehicleConditionFields value={condition} onChange={setCondition} />

          {/* İlan özellikleri: güvenlik, iç/dış donanım, multimedya */}
          <VehicleFeaturesFields value={features} onChange={setFeatures} />

          {/* Fotoğraf */}
          <div className="qlm-upload">
            <span className="qlm-upload-label">Araç Fotoğrafları (en az {MIN_PHOTOS} zorunlu · WebP · CDN)</span>
            <label className="qlm-upload-box">
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
              />
              {files.length >= MIN_PHOTOS
                ? <span className="qlm-upload-ok">✓ {files.length} fotoğraf seçildi</span>
                : files.length > 0
                  ? <span>{files.length} fotoğraf seçildi · en az {MIN_PHOTOS} gerekli</span>
                  : <span>En az {MIN_PHOTOS} fotoğraf seçmek için tıklayın</span>}
              <span className="qlm-upload-count">{files.length} / {MAX_PHOTOS}</span>
            </label>
            {previews.length > 0 && (
              <div className="qlm-thumbs">
                {previews.map((url, i) => (
                  <div className="qlm-thumb" key={url}>
                    <img src={url} alt={`Araç fotoğrafı ${i + 1}`} />
                    <span className="qlm-thumb-no">{i + 1}</span>
                    {i === 0 && <span className="qlm-thumb-cover">Kapak</span>}
                    <button type="button" className="qlm-thumb-del" onClick={() => removeFile(i)} aria-label={`${i + 1}. fotoğrafı kaldır`}>
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {files.length > 0 && files.length < MIN_PHOTOS && (
              <span className="qlm-upload-hint">En az {MIN_PHOTOS} fotoğraf gerekli. Kalan {MIN_PHOTOS - files.length} fotoğrafı ekleyin.</span>
            )}
          </div>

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
