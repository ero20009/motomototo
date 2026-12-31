"use client";
import Image from "next/image";
import "./QuickListingModal.css";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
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
import { BRAND_OPTIONS, PROVINCES, composeCity, type ListingCard } from "@/lib/listings";
import { MODELS_BY_BRAND } from "@/lib/carModels";
import { DISTRICTS_BY_PROVINCE } from "@/lib/districts";
import { describeError } from "@/lib/errorMessage";
import { emptyCondition, hasVehicleCondition, vehicleConditionPayload, type VehicleCondition } from "@/lib/vehicleCondition";
import {
  BARTER_OPTIONS,
  BODY_TYPE_OPTIONS,
  COLOR_OPTIONS,
  DRIVE_OPTIONS,
  ENGINE_POWER_OPTIONS,
  ENGINE_VOLUME_OPTIONS,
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

type SellerType = "bireysel" | "kurumsal";

interface Props {
  onListingAdded: (listing: ListingCard) => void;
}

/* Bir ilanın yayına alınabilmesi için zorunlu en az fotoğraf sayısı */
const MIN_PHOTOS = 5;
const MAX_PHOTOS = 10;
/* Yükleme sınırları: çok büyük dosyalar tarayıcıda donmaya yol açmasın */
const MAX_FILE_MB = 25;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
const MAX_PIXELS = 60_000_000;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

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

export default function QuickListingModal({ onListingAdded }: Props) {
  const [sellerType, setSellerType] = useState<SellerType>("bireysel");
  const [category, setCategory] = useState("Otomobil");
  const [brand, setBrand] = useState("");
  const [brandOther, setBrandOther] = useState("");
  const [model, setModel] = useState("");
  const [modelOther, setModelOther] = useState("");
  const [enginePowerOther, setEnginePowerOther] = useState("");
  const [engineVolumeOther, setEngineVolumeOther] = useState("");
  const modelChoices =
    brand && brand !== "__other__" ? MODELS_BY_BRAND[brand] ?? [] : [];
  const finalBrand = brand === "__other__" ? brandOther.trim() : brand;
  const finalModel =
    brand === "__other__" || model === "__other__" ? modelOther.trim() : model;
  const [year, setYear] = useState(new Date().getFullYear());
  const [mileage, setMileage] = useState("");
  const [fuel, setFuel] = useState("Benzin");
  const [gear, setGear] = useState("Otomatik");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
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
    const valid: File[] = [];
    let rejected = 0;
    for (const f of incoming) {
      if (!ALLOWED_IMAGE_TYPES.includes(f.type) || f.size === 0 || f.size > MAX_FILE_BYTES) {
        rejected += 1;
        continue;
      }
      valid.push(f);
    }
    if (valid.length === 0) {
      setError(`Fotoğraf eklenemedi. Yalnızca JPG, PNG veya WebP ve en fazla ${MAX_FILE_MB} MB dosyalar kabul edilir.`);
      return;
    }
    const accepted = valid.slice(0, room);
    if (rejected > 0) setError(`${rejected} fotoğraf eklenmedi. Yalnızca JPG, PNG veya WebP ve en fazla ${MAX_FILE_MB} MB dosyalar kabul edilir.`);
    else if (valid.length > room) setError(`En fazla ${MAX_PHOTOS} fotoğraf ekleyebilirsiniz.`);
    else setError(null);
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

  const reset = () => {
    setBrand(""); setBrandOther(""); setModel(""); setModelOther("");
    setEnginePowerOther(""); setEngineVolumeOther("");
    setYear(new Date().getFullYear());
    setMileage(""); setPrice(""); setDescription(""); setProvince(""); setDistrict(""); setFiles([]);
    setPreviews((prev) => { prev.forEach((u) => URL.revokeObjectURL(u)); return []; });
    setCondition(emptyCondition());
    setDetails(defaultListingDetails());
    setFeatures([]);
    setFuel("Benzin"); setGear("Otomatik"); setCategory("Otomobil");
    setSellerType("bireysel"); setError(null); setStatus(""); setDone(false);
  };

  const encodeImage = async (file: File): Promise<{ blob: Blob; ext: string; contentType: string }> => {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new window.Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("Fotoğraf okunamadı. Lütfen JPG, PNG veya WebP bir fotoğraf seçin."));
      i.src = URL.createObjectURL(file);
    });
    if (!img.width || !img.height) throw new Error("Fotoğraf okunamadı. Lütfen JPG, PNG veya WebP bir fotoğraf seçin.");
    if (img.width * img.height > MAX_PIXELS) throw new Error("Fotoğraf çözünürlüğü çok yüksek. Lütfen daha küçük bir fotoğraf seçin.");
    const max = 3000;
    const scale = img.width > max ? max / img.width : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas hatası");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(img.src);
    const toBlob = (type: string) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92));
    const webp = await toBlob("image/webp");
    if (webp) return { blob: webp, ext: "webp", contentType: "image/webp" };
    const jpg = await toBlob("image/jpeg");
    if (jpg) return { blob: jpg, ext: "jpg", contentType: "image/jpeg" };
    throw new Error("Fotoğraf dönüştürülemedi.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalBrand) {
      setError("Lütfen marka seçin.");
      return;
    }
    if (!finalModel) {
      setError("Lütfen model seçin.");
      return;
    }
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
    setDone(false);
    setLoading(true);
    setError(null);
    const cityValue = composeCity(province, district);
    const uploadedKeys: string[] = [];
    let inserted: { id: string } | null = null;
    let keepListing = false;

    try {
      const { data: { user }, error: authErr } = await supabase.auth.getUser();
      if (authErr || !user) throw new Error("İlan verebilmek için giriş yapmalısınız.");

      /* Hesap onayı: onaysız üye ilan kaydedemez */
      const { data: prof } = await supabase
        .from("profiles")
        .select("is_admin, is_approved")
        .eq("id", user.id)
        .maybeSingle();
      const profRow = prof as { is_admin?: boolean; is_approved?: boolean } | null;
      if (profRow && !profRow.is_admin && profRow.is_approved === false) {
        throw new Error(
          "Hesabınız henüz yönetici onaylı değil. Onaylanmadan ilan veremezsiniz. Yönetici hesabıyla Panel → Kullanıcılar bölümünden üyeliğinizi onaylayın."
        );
      }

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
        enginePower:
          details.enginePower === "__other__"
            ? enginePowerOther.trim()
            : details.enginePower,
        engineVolume:
          details.engineVolume === "__other__"
            ? engineVolumeOther.trim()
            : details.engineVolume,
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

      const { data, error: insertErr } = await supabase
        .from("listings")
        .insert([{
          user_id: user.id,
          organization_id: orgId,
          category,
          brand: finalBrand,
          model: finalModel,
          year: Number(year),
          mileage: Number(mileage) || 0,
          fuel_type: fuel,
          transmission: gear,
          price: Number(price),
          currency: "TRY",
          description: description.trim() || null,
          city: cityValue,
          status: "draft",
        }])
        .select("id")
        .single();

      if (insertErr) throw insertErr;
      inserted = data as { id: string };

      let coverImage = "/placeholder-car.svg";

      if (files.length > 0) {
        setStatus("Fotoğraflar yükleniyor...");
        for (let i = 0; i < files.length; i++) {
          const { blob, ext, contentType } = await encodeImage(files[i]);
          const key = `${user.id}/${inserted!.id}/${Date.now()}-${i}.${ext}`;
          uploadedKeys.push(key);
          const { error: upErr } = await supabase.storage
            .from("listing-images")
            .upload(key, blob, { contentType, cacheControl: "31536000" });
          if (upErr) throw new Error("Fotoğraf yüklenemedi: " + upErr.message);

          const { error: mediaErr } = await supabase.from("listing_media").insert([{
            listing_id: inserted!.id,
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
          listing_id: inserted!.id,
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
        brand: finalBrand,
        model: finalModel,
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

      /* Bu adımdan sonra ilan silinmez; yayına alınamazsa taslak olarak panelde kalır. */
      keepListing = true;
      const { data: activated, error: activateErr } = await supabase
        .from("listings")
        .update({ status: "active" })
        .eq("id", inserted!.id)
        .select("id, status");
      if (activateErr) throw activateErr;
      if (!activated || activated.length === 0) {
        throw new Error(
          "İlanınız kaydedildi ama yayına alınamadı. Paneldeki 'İlanlarım' bölümünden 'Yayına al' düğmesine basın."
        );
      }

      /* State güncellemesi — sayfa yenilenmez */
      newListing.status = "active";

      onListingAdded(newListing);
      reset();
      setDone(true);
    } catch (err: unknown) {
      if (inserted?.id && !keepListing) {
        await supabase.from("listing_media").delete().eq("listing_id", inserted.id);
        await supabase.from("listing_vehicle_info").delete().eq("listing_id", inserted.id);
        await supabase.from("listings").delete().eq("id", inserted.id);
      }
      if (uploadedKeys.length > 0) {
        await supabase.storage.from("listing-images").remove(uploadedKeys);
      }
      const message = describeError(err);
      setError(message || "Beklenmeyen bir hata oluştu.");
      document.getElementById("hizli-ilan")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="hizli-ilan" className="wrap qlm-section" aria-label="İlan Ver">
      <div className="qlm-inline">
        {/* Başlık */}
        <div className="qlm-head">
          <div className="qlm-head-left">
            <span className="qlm-badge"><Plus size={15} /></span>
            <div>
              <h2 className="qlm-title">İlan Ver</h2>
              <div className="qlm-subtitle">Ücretsiz ilan oluşturun ve yayına alın.</div>
            </div>
          </div>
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
              İlanınız kurumsal hesabınız üzerinden yayınlanacaktır. Kurumsal hesabınız bulunmuyorsa{" "}
              <a href="/kurumsal-basvuru">kurumsal başvuru</a> yapabilirsiniz.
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
              <div className="qlm-select-wrap">
                <select
                  required
                  value={brand}
                  onChange={(e) => {
                    const v = e.target.value;
                    setBrand(v);
                    if (v !== "__other__") setModel("");
                    setModelOther("");
                  }}
                >
                  <option value="">Seçin</option>
                  {BRAND_OPTIONS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                  <option value="__other__">Diğer (elle yaz)</option>
                </select>
                <ChevronDown size={14} />
              </div>
              {brand === "__other__" && (
                <input
                  type="text"
                  required
                  placeholder="Marka adı"
                  value={brandOther}
                  onChange={(e) => setBrandOther(e.target.value)}
                />
              )}
            </label>
          </div>

          <div className="qlm-row">
            <label className="qlm-field">
              <span>MODEL *</span>
              {brand === "__other__" ? (
                <input
                  type="text"
                  required
                  placeholder="Örn. 320i M Sport"
                  value={modelOther}
                  onChange={(e) => setModelOther(e.target.value)}
                />
              ) : (
                <>
                  <div className="qlm-select-wrap">
                    <select
                      required
                      value={model}
                      disabled={!brand}
                      onChange={(e) => {
                        setModel(e.target.value);
                        if (e.target.value !== "__other__") setModelOther("");
                      }}
                    >
                      <option value="">
                        {brand ? "Seçin" : "Önce marka seçin"}
                      </option>
                      {modelChoices.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                      {brand && <option value="__other__">Diğer (elle yaz)</option>}
                    </select>
                    <ChevronDown size={14} />
                  </div>
                  {model === "__other__" && (
                    <input
                      type="text"
                      required
                      placeholder="Model ve paket"
                      value={modelOther}
                      onChange={(e) => setModelOther(e.target.value)}
                    />
                  )}
                </>
              )}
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
              <div className="qlm-select-wrap">
                <select
                  value={details.enginePower}
                  onChange={(e) => {
                    const v = e.target.value;
                    setDetails((d) => ({ ...d, enginePower: v }));
                    if (v !== "__other__") setEnginePowerOther("");
                  }}
                >
                  <option value="">Seçin</option>
                  {ENGINE_POWER_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                  <option value="__other__">Diğer (elle yaz)</option>
                </select>
                <ChevronDown size={14} />
              </div>
              {details.enginePower === "__other__" && (
                <input
                  type="number"
                  min={0}
                  placeholder="Örn. 170"
                  value={enginePowerOther}
                  onChange={(e) => setEnginePowerOther(e.target.value)}
                />
              )}
            </label>

            <label className="qlm-field">
              <span>MOTOR HACMİ (CM³)</span>
              <div className="qlm-select-wrap">
                <select
                  value={details.engineVolume}
                  onChange={(e) => {
                    const v = e.target.value;
                    setDetails((d) => ({ ...d, engineVolume: v }));
                    if (v !== "__other__") setEngineVolumeOther("");
                  }}
                >
                  <option value="">Seçin</option>
                  {ENGINE_VOLUME_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                  <option value="__other__">Diğer (elle yaz)</option>
                </select>
                <ChevronDown size={14} />
              </div>
              {details.engineVolume === "__other__" && (
                <input
                  type="number"
                  min={0}
                  placeholder="Örn. 1598"
                  value={engineVolumeOther}
                  onChange={(e) => setEngineVolumeOther(e.target.value)}
                />
              )}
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
                  onChange={(e) => {
                    setProvince(e.target.value);
                    setDistrict("");
                  }}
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
              <div className="qlm-select-wrap">
                <select
                  value={district}
                  disabled={!province}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  <option value="">{province ? "Seçin" : "Önce il seçin"}</option>
                  {(DISTRICTS_BY_PROVINCE[province] ?? []).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </div>
            </label>
          </div>

          <label className="qlm-field qlm-desc">
            <span>İLAN AÇIKLAMASI</span>
            <textarea
              rows={4}
              maxLength={4000}
              placeholder="Aracın bakım geçmişi, donanımları ve satış nedeni gibi bilgileri yazın."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          {/* Araç özellikleri: boyalı/değişen parça + ekspertiz */}
          <VehicleConditionFields value={condition} onChange={setCondition} />

          {/* İlan özellikleri: güvenlik, iç/dış donanım, multimedya */}
          <VehicleFeaturesFields value={features} onChange={setFeatures} />

          {/* Fotoğraf */}
          <div className="qlm-upload">
            <span className="qlm-upload-label">Araç Fotoğrafları (en az {MIN_PHOTOS} zorunlu · en fazla 25 MB · otomatik optimize)</span>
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
                    <Image src={url} alt={`Araç fotoğrafı ${i + 1}`} fill sizes="96px" quality={95} />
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
    </section>
  );
}
