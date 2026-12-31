"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Building2, Camera, Car, ChevronDown,
  Fuel, Gauge, MapPin, Plus, User, X,
} from "lucide-react";
import Image from "next/image";
import { BRAND_OPTIONS, PROVINCES, composeCity } from "@/lib/listings";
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
  SELLER_OPTIONS,
  VEHICLE_CONDITION_OPTIONS,
  WARRANTY_OPTIONS,
  defaultListingDetails,
  listingDetailsPayload,
  type ListingDetails,
} from "@/lib/listingDetails";
import VehicleConditionFields from "../VehicleConditionFields";
import VehicleFeaturesFields from "../VehicleFeaturesFields";

/* Bir ilanın yayına alınabilmesi için zorunlu en az fotoğraf sayısı */
const MIN_PHOTOS = 5;
const MAX_PHOTOS = 15;
/* Yükleme sınırları: çok büyük dosyalar tarayıcıda donmaya yol açmasın */
const MAX_FILE_MB = 25;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
const MAX_PIXELS = 60_000_000;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

async function encodeImage(file: File): Promise<{ blob: Blob; ext: string; contentType: string }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new window.Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("Fotoğraf okunamadı. Lütfen JPG, PNG veya WebP bir fotoğraf seçin."));
    i.src = URL.createObjectURL(file);
  });
  if (!img.width || !img.height) throw new Error("Fotoğraf okunamadı. Lütfen JPG, PNG veya WebP bir fotoğraf seçin.");
  if (img.width * img.height > MAX_PIXELS) throw new Error("Fotoğraf çözünürlüğü çok yüksek. Lütfen daha küçük bir fotoğraf seçin.");
  const maxWidth = 3000;
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Görsel işlenemedi.");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(img.src);

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92));

  const webp = await toBlob("image/webp");
  if (webp) return { blob: webp, ext: "webp", contentType: "image/webp" };
  const jpg = await toBlob("image/jpeg");
  if (jpg) return { blob: jpg, ext: "jpg", contentType: "image/jpeg" };
  throw new Error("Fotoğraf dönüştürülemedi.");
}

async function compressAndUploadWebP(file: File, userId: string, listingId: string) {
  const { blob, ext, contentType } = await encodeImage(file);
  const storageKey = `${userId}/${listingId}/${Date.now()}-${Math.random().toString(36).slice(2,7)}.${ext}`;
  const { error } = await supabase.storage.from("listing-images").upload(storageKey, blob, {
    contentType, cacheControl: "31536000",
  });
  if (error) throw new Error("Fotoğraf yüklenemedi: " + error.message);
  return storageKey;
}

export default function CreateListingPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
  const [mileage, setMileage] = useState(0);
  const [fuelType, setFuelType] = useState("Benzin");
  const [transmission, setTransmission] = useState("Otomatik");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("TRY");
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
      setErrorMsg(`En fazla ${MAX_PHOTOS} fotoğraf ekleyebilirsiniz.`);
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
      setErrorMsg(`Fotoğraf eklenemedi. Yalnızca JPG, PNG veya WebP ve en fazla ${MAX_FILE_MB} MB dosyalar kabul edilir.`);
      return;
    }
    const accepted = valid.slice(0, room);
    if (rejected > 0) setErrorMsg(`${rejected} fotoğraf eklenmedi. Yalnızca JPG, PNG veya WebP ve en fazla ${MAX_FILE_MB} MB dosyalar kabul edilir.`);
    else if (valid.length > room) setErrorMsg(`En fazla ${MAX_PHOTOS} fotoğraf ekleyebilirsiniz.`);
    else setErrorMsg(null);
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
          setOrgName((orgObj as { name?: string } | null)?.name || "Kurumsal Mağaza");
          setDetails((d) => ({ ...d, seller: "Galeriden" }));
        }
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErrorMsg(null);
    const uploadedKeys: string[] = [];
    let inserted: { id: string } | null = null;
    let keepListing = false;
    try {
      if (!user) throw new Error("İlan verebilmek için önce giriş yapmalısınız.");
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
      if (!finalBrand) throw new Error("Lütfen marka seçin.");
      if (!finalModel) throw new Error("Lütfen model seçin.");
      if (!province.trim()) throw new Error("Lütfen il seçin.");
      if (files.length < MIN_PHOTOS)
        throw new Error(
          `Bir ilanı yayınlamak için en az ${MIN_PHOTOS} adet araç fotoğrafı yüklemelisiniz.`
        );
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
      setStatusText("İlan kaydı oluşturuluyor…");

      const { data, error: insertError } = await supabase
        .from("listings")
        .insert([{
          user_id: user.id, organization_id: orgId,
          category, brand: finalBrand, model: finalModel,
          year: Number(year), mileage: Number(mileage),
          fuel_type: fuelType, transmission,
          price: Number(price), currency,
          description: description.trim() || null,
          city: composeCity(province, district), status: "draft",
        }])
        .select("id").single();
      if (insertError) throw insertError;
      inserted = data as { id: string };

      setStatusText("Fotoğraflar optimize edilip CDN'e yükleniyor…");
      for (let i = 0; i < files.length; i++) {
        const storageKey = await compressAndUploadWebP(files[i], user.id, inserted!.id);
        uploadedKeys.push(storageKey);
        const { error: mediaErr } = await supabase.from("listing_media").insert([{
          listing_id: inserted!.id, storage_key: storageKey,
          sort_order: i, is_cover: i === 0,
        }]);
        if (mediaErr) throw new Error("Fotoğraf kaydı eklenemedi: " + mediaErr.message);
      }

      if (wantsCondition || (detailsPayload && detailsReady)) {
        setStatusText("Araç bilgileri kaydediliyor…");
        const infoRow: Record<string, unknown> = {
          listing_id: inserted!.id,
          ...vehicleConditionPayload(condition),
        };
        if (detailsPayload && detailsReady) infoRow.details = detailsPayload;
        const { error: condErr } = await supabase.from("listing_vehicle_info").insert([infoRow]);
        if (condErr) throw new Error("Araç özellikleri kaydedilemedi: " + condErr.message);
      }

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

      setStatusText("İlanınız başarıyla yayınlandı! Yönlendiriliyorsunuz…");
      router.refresh();
      setTimeout(() => router.push("/#ilanlar"), 1500);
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
      setErrorMsg(message || "İlan eklenirken bir hata oluştu.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally { setLoading(false); }
  };

  return (
    <>
      <style>{`
        .iv-page { min-height: 100vh; background: var(--bg); }

        .iv-hero { background: #101828; padding: 44px 0 36px; }
        .iv-hero h1 { font-size: 36px; font-weight: 800; color: #fff; margin: 14px 0 10px; letter-spacing: -1.2px; }
        .iv-hero h1 em { font-style: normal; color: #6ea8ff; }
        .iv-hero p { color: #c4d3e2; font-size: 14px; max-width: 500px; line-height: 1.65; margin: 0; }

        .iv-account-badge { display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px;
          border-radius: 20px; font-size: 12px; font-weight: 700; margin-bottom: 14px; }
        .iv-account-badge.corp { background: rgba(5,150,105,.18); border: 1px solid rgba(5,150,105,.35); color: #34d399; }
        .iv-account-badge.ind  { background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.18); color: #cbd5e1; }

        .iv-main { padding: 40px 0 72px; }
        .iv-layout { display: grid; grid-template-columns: 1fr 280px; gap: 28px; align-items: start; }

        .iv-form { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 32px; }
        .iv-section { font-size: 11px; letter-spacing: 1.4px; font-weight: 800; color: var(--muted);
          text-transform: uppercase; margin: 24px 0 14px; padding-bottom: 8px;
          border-bottom: 1px solid var(--line); }
        .iv-section:first-child { margin-top: 0; }

        .iv-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 14px; }
        .iv-field { display: flex; flex-direction: column; gap: 5px; }
        .iv-field label { font-size: 12px; font-weight: 700; color: #455468; display: flex; align-items: center; gap: 5px; }
        .iv-field .req { color: var(--red); }
        .iv-field input, .iv-field select {
          height: 46px; padding: 0 13px; border: 1px solid #d9e0e8; border-radius: 8px;
          font-size: 14px; font-weight: 600; color: var(--navy); background: #fff;
          outline: none; transition: border-color .15s, box-shadow .15s; font-family: inherit;
          appearance: none; -webkit-appearance: none;
        }
        .iv-field select { width: 100%; }
        .iv-field input:focus, .iv-field select:focus, .iv-field textarea:focus { border-color: var(--blue); box-shadow: 0 0 0 3px #AD230025; }
        .iv-field textarea {
          width: 100%; padding: 11px 13px; border: 1px solid #d9e0e8; border-radius: 8px;
          font-size: 14px; font-weight: 500; color: var(--navy); background: #fff;
          outline: none; transition: border-color .15s, box-shadow .15s; font-family: inherit;
          resize: vertical; line-height: 1.6;
        }
        .iv-hint { font-size: 11.5px; color: var(--muted); }
        .iv-select-wrap { position: relative; }
        .iv-select-wrap svg { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--muted); }

        .iv-upload { border: 1.5px dashed #c8d3de; border-radius: 10px; padding: 20px;
          background: #f9fafb; cursor: pointer; position: relative; transition: border-color .15s; }
        .iv-upload:hover { border-color: var(--blue); }
        .iv-upload input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
        .iv-upload-inner { display: flex; align-items: center; gap: 12px; }
        .iv-upload-icon { width: 42px; height: 42px; border-radius: 10px; background: #FFF3ED;
          color: var(--blue); display: grid; place-items: center; flex-shrink: 0; }
        .iv-upload-title { font-size: 13px; font-weight: 700; color: var(--navy); }
        .iv-upload-desc { font-size: 12px; color: var(--muted); margin-top: 2px; }
        .iv-upload-ok { font-size: 12px; color: #059669; font-weight: 700; margin-top: 2px; }
        .iv-upload-warn { font-size: 12px; color: #b91c1c; font-weight: 700; margin-top: 2px; }
        .iv-upload-count { margin-left: auto; font-size: 12px; font-weight: 800; color: var(--navy);
          background: #FFF3ED; border-radius: 999px; padding: 4px 10px; white-space: nowrap; flex-shrink: 0; }
        .iv-thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 10px; margin-top: 12px; }
        .iv-thumb { position: relative; aspect-ratio: 4 / 3; border-radius: 9px; overflow: hidden;
          border: 1px solid var(--line); background: #FFF3ED; }
        .iv-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .iv-thumb-no { position: absolute; left: 5px; bottom: 5px; background: rgba(7,17,31,.72); color: #fff;
          font-size: 10px; font-weight: 800; border-radius: 5px; padding: 1px 5px; }
        .iv-thumb-cover { position: absolute; left: 5px; top: 5px; background: var(--red); color: #fff;
          font-size: 9.5px; font-weight: 800; border-radius: 5px; padding: 2px 5px; }
        .iv-thumb-del { position: absolute; right: 5px; top: 5px; width: 22px; height: 22px; border: 0;
          border-radius: 50%; background: rgba(7,17,31,.72); color: #fff; display: grid; place-items: center;
          cursor: pointer; }
        .iv-thumb-del:hover { background: var(--red); }
        .iv-upload-hint { font-size: 12px; color: #b91c1c; font-weight: 600; margin-top: 8px; }

        .iv-alert { padding: 12px 15px; border-radius: 9px; font-size: 13px; margin-bottom: 20px; }
        .iv-alert.error { background: #fef2f2; border: 1px solid #fca5a5; color: #b91c1c; }
        .iv-alert.info  { background: #FFF3ED; border: 1px solid #FFC9A8; color: #1d4ed8; }

        .iv-submit { width: 100%; padding: 15px; background: var(--red); color: #fff;
          border: 0; border-radius: 10px; font-size: 15px; font-weight: 800; cursor: pointer;
          margin-top: 20px; box-shadow: 0 6px 20px rgba(11,92,255,.28);
          transition: background .15s; font-family: inherit; }
        .iv-submit:hover:not(:disabled) { background: #AD2300; }
        .iv-submit:disabled { opacity: .55; cursor: not-allowed; }

        .iv-sidebar { display: flex; flex-direction: column; gap: 16px; }
        .iv-side-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 22px; }
        .iv-side-card h3 { font-size: 13px; font-weight: 800; color: var(--navy); margin: 0 0 14px; }
        .iv-tip { display: flex; align-items: flex-start; gap: 10px; padding: 10px 0;
          border-bottom: 1px solid var(--line); font-size: 12px; color: var(--muted); line-height: 1.5; }
        .iv-tip:last-child { border-bottom: 0; padding-bottom: 0; }
        .iv-tip-icon { width: 30px; height: 30px; border-radius: 8px; background: #FFF3ED;
          color: var(--blue); display: grid; place-items: center; flex-shrink: 0; }

        .iv-corp-card { background: #101828; border-radius: 14px; padding: 22px; color: #fff; }
        .iv-corp-card h3 { font-size: 13px; font-weight: 800; color: #fff; margin: 0 0 8px; }
        .iv-corp-card p { font-size: 12px; color: #9db5cb; line-height: 1.55; margin: 0 0 14px; }
        .iv-corp-link { display: block; text-align: center; padding: 10px; background: var(--red);
          color: #fff; border-radius: 8px; font-size: 13px; font-weight: 700;
          transition: background .15s; }
        .iv-corp-link:hover { background: #AD2300; }

        .iv-back { margin-top: 8px; }
        .iv-back-link { display: inline-flex; align-items: center; gap: 7px; color: var(--muted); font-size: 13px; font-weight: 600; }
        .iv-back-link:hover { color: var(--navy); }

        @media (max-width: 860px) { .iv-layout { grid-template-columns: 1fr; } }
        @media (max-width: 600px) {
          .iv-form { padding: 20px; }
          .iv-hero { padding: 32px 0 24px; }
          .iv-hero h1 { font-size: 28px; }
          .iv-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="iv-page">
        <div className="topline">
          <div className="wrap topline-inner">
            <span>Motomototo · İlan Ver</span>
            <div><Link href="/">Ana Sayfa</Link></div>
          </div>
        </div>

        <header className="header">
          <div className="wrap nav">
            <Link className="logo" href="/" aria-label="Motomototo ana sayfa">
              <span className="logo-mark">M</span>
              <span>MOTOMOT<span style={{ color: "#DB3000" }}>OTO</span><small>ARAÇ PAZARYERİ</small></span>
            </Link>
            <nav>
                             <Link href="/#ilanlar">Araç bul</Link>
              <a href="/kurumsal-basvuru">Kurumsal</a>
              <a href="/guvenli-alisveris">Güvenli alım satım</a>
            </nav>
            <div className="nav-actions">
              <a href="/giris" className="login">Giriş yap</a>
              <a href="/kurumsal-basvuru" className="sell"><Plus size={16} /> Kurumsal</a>
            </div>
          </div>
        </header>

        <div className="iv-hero">
          <div className="wrap">
            <div className="eyebrow"><span />ARAÇ İLANI YÖNETİMİ</div>
            <div className={`iv-account-badge ${orgId ? "corp" : "ind"}`}>
              {orgId ? <><Building2 size={13} /> Kurumsal Mağaza: {orgName} · Sınırsız İlan</> : <><User size={13} /> Bireysel Hesap · 1 Ücretsiz İlan Hakkı</>}
            </div>
            <h1>Araç İlanı<br /><em>Yayınla</em></h1>
            <p>Araç bilgilerini eksiksiz doldurun. Fotoğraflarınız otomatik olarak optimize edilir ve CDN&apos;e yüklenir.</p>
          </div>
        </div>

        <main className="iv-main">
          <div className="wrap">
            {errorMsg && <div className="iv-alert error" role="alert">{errorMsg}</div>}
            {statusText && !errorMsg && <div className="iv-alert info">{statusText}</div>}

            <div className="iv-layout">
              <form onSubmit={handleSubmit} className="iv-form">

                <div className="iv-section">Araç Bilgileri</div>
                <div className="iv-row">
                  <div className="iv-field">
                    <label><Car size={12} /> Kategori <span className="req">*</span></label>
                    <div className="iv-select-wrap">
                      <select value={category} onChange={e=>setCategory(e.target.value)}>
                        <option>Otomobil</option><option>Motosiklet</option>
                        <option>Ticari araç</option><option>Kamyon &amp; çekici</option>
                        <option>Karavan</option><option>Tarım traktörü</option>
                        <option>Diğer araçlar</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label>Marka <span className="req">*</span></label>
                    <div className="iv-select-wrap">
                      <select
                        required
                        value={brand}
                        onChange={e=>{
                          const v = e.target.value;
                          setBrand(v);
                          if (v !== "__other__") setModel("");
                          setModelOther("");
                        }}
                      >
                        <option value="">Seçin</option>
                        {BRAND_OPTIONS.map(b => <option key={b} value={b}>{b}</option>)}
                        <option value="__other__">Diğer (elle yaz)</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                    {brand === "__other__" && (
                      <input type="text" required placeholder="Marka adı" value={brandOther} onChange={e=>setBrandOther(e.target.value)} />
                    )}
                  </div>
                </div>

                <div className="iv-row">
                  <div className="iv-field">
                    <label>Model <span className="req">*</span></label>
                    {brand === "__other__" ? (
                      <input type="text" required placeholder="Örn. 320i M Sport" value={modelOther} onChange={e=>setModelOther(e.target.value)} />
                    ) : (
                      <>
                        <div className="iv-select-wrap">
                          <select
                            required
                            value={model}
                            disabled={!brand}
                            onChange={e=>{
                              setModel(e.target.value);
                              if (e.target.value !== "__other__") setModelOther("");
                            }}
                          >
                            <option value="">{brand ? "Seçin" : "Önce marka seçin"}</option>
                            {modelChoices.map(m => <option key={m} value={m}>{m}</option>)}
                            {brand && <option value="__other__">Diğer (elle yaz)</option>}
                          </select>
                          <ChevronDown size={14} />
                        </div>
                        {model === "__other__" && (
                          <input type="text" required placeholder="Model ve paket" value={modelOther} onChange={e=>setModelOther(e.target.value)} />
                        )}
                      </>
                    )}
                  </div>
                  <div className="iv-field">
                    <label>Model Yılı <span className="req">*</span></label>
                    <input type="number" required min={1960} max={2027} value={year} onChange={e=>setYear(Number(e.target.value))} />
                  </div>
                  <div className="iv-field">
                    <label>Araç Durumu</label>
                    <div className="iv-select-wrap">
                      <select value={details.vehicleCondition} onChange={e=>setDetails(d=>({...d, vehicleCondition: e.target.value}))}>
                        {VEHICLE_CONDITION_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                </div>

                <div className="iv-section">Teknik Özellikler</div>
                <div className="iv-row">
                  <div className="iv-field">
                    <label><Gauge size={12} /> Kilometre <span className="req">*</span></label>
                    <input type="number" required min={0} placeholder="42500" value={mileage||""} onChange={e=>setMileage(Number(e.target.value))} />
                  </div>
                  <div className="iv-field">
                    <label><Fuel size={12} /> Yakıt Tipi <span className="req">*</span></label>
                    <div className="iv-select-wrap">
                      <select value={fuelType} onChange={e=>setFuelType(e.target.value)}>
                        <option>Benzin</option><option>Dizel</option>
                        <option>Hibrit</option><option>Elektrik</option><option>LPG</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label>Vites <span className="req">*</span></label>
                    <div className="iv-select-wrap">
                      <select value={transmission} onChange={e=>setTransmission(e.target.value)}>
                        <option>Otomatik</option><option>Manuel</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                </div>
                <div className="iv-row">
                  <div className="iv-field">
                    <label>Kasa Tipi</label>
                    <div className="iv-select-wrap">
                      <select value={details.bodyType} onChange={e=>setDetails(d=>({...d, bodyType: e.target.value}))}>
                        <option value="">Seçin</option>
                        {BODY_TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label>Motor Gücü (HP)</label>
                    <div className="iv-select-wrap">
                      <select
                        value={details.enginePower}
                        onChange={e=>{
                          const v = e.target.value;
                          setDetails(d => ({ ...d, enginePower: v }));
                          if (v !== "__other__") setEnginePowerOther("");
                        }}
                      >
                        <option value="">Seçin</option>
                        {ENGINE_POWER_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        <option value="__other__">Diğer (elle yaz)</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                    {details.enginePower === "__other__" && (
                      <input type="number" min={0} placeholder="Örn. 170" value={enginePowerOther} onChange={e=>setEnginePowerOther(e.target.value)} />
                    )}
                  </div>
                  <div className="iv-field">
                    <label>Motor Hacmi (cm³)</label>
                    <div className="iv-select-wrap">
                      <select
                        value={details.engineVolume}
                        onChange={e=>{
                          const v = e.target.value;
                          setDetails(d => ({ ...d, engineVolume: v }));
                          if (v !== "__other__") setEngineVolumeOther("");
                        }}
                      >
                        <option value="">Seçin</option>
                        {ENGINE_VOLUME_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        <option value="__other__">Diğer (elle yaz)</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                    {details.engineVolume === "__other__" && (
                      <input type="number" min={0} placeholder="Örn. 1598" value={engineVolumeOther} onChange={e=>setEngineVolumeOther(e.target.value)} />
                    )}
                  </div>
                </div>
                <div className="iv-row">
                  <div className="iv-field">
                    <label>Çekiş</label>
                    <div className="iv-select-wrap">
                      <select value={details.drive} onChange={e=>setDetails(d=>({...d, drive: e.target.value}))}>
                        <option value="">Seçin</option>
                        {DRIVE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label>Renk</label>
                    <div className="iv-select-wrap">
                      <select value={details.color} onChange={e=>setDetails(d=>({...d, color: e.target.value}))}>
                        <option value="">Seçin</option>
                        {COLOR_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                </div>

                <div className="iv-section">Diğer Bilgiler</div>
                <div className="iv-row">
                  <div className="iv-field">
                    <label>Servis Garantisi</label>
                    <div className="iv-select-wrap">
                      <select value={details.serviceWarranty} onChange={e=>setDetails(d=>({...d, serviceWarranty: e.target.value}))}>
                        {WARRANTY_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label>Ağır Hasar</label>
                    <div className="iv-select-wrap">
                      <select value={details.heavyDamage} onChange={e=>setDetails(d=>({...d, heavyDamage: e.target.value}))}>
                        {HEAVY_DAMAGE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label>Plaka / Uyruk</label>
                    <div className="iv-select-wrap">
                      <select value={details.plate} onChange={e=>setDetails(d=>({...d, plate: e.target.value}))}>
                        {PLATE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                </div>
                <div className="iv-row">
                  <div className="iv-field">
                    <label>Kimden</label>
                    <div className="iv-select-wrap">
                      <select value={details.seller} onChange={e=>setDetails(d=>({...d, seller: e.target.value}))}>
                        {SELLER_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label>Takas</label>
                    <div className="iv-select-wrap">
                      <select value={details.barter} onChange={e=>setDetails(d=>({...d, barter: e.target.value}))}>
                        {BARTER_OPTIONS.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                </div>

                <div className="iv-section">Araç Özellikleri</div>
                <VehicleConditionFields value={condition} onChange={setCondition} />

                <div className="iv-section">İlan Özellikleri</div>
                <VehicleFeaturesFields value={features} onChange={setFeatures} />

                <div className="iv-section">Fiyat ve Konum</div>
                <div className="iv-row">
                  <div className="iv-field">
                    <label>Satış Fiyatı <span className="req">*</span></label>
                    <input type="number" required min={1} placeholder="1850000" value={price} onChange={e=>setPrice(e.target.value)} />
                  </div>
                  <div className="iv-field">
                    <label>Para Birimi <span className="req">*</span></label>
                    <div className="iv-select-wrap">
                      <select value={currency} onChange={e=>setCurrency(e.target.value)}>
                        <option value="TRY">TL (₺)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label><MapPin size={12} /> İl <span className="req">*</span></label>
                    <div className="iv-select-wrap">
                      <select
                        required
                        value={province}
                        onChange={e=>{
                          setProvince(e.target.value);
                          setDistrict("");
                        }}
                      >
                        <option value="">İl seçin</option>
                        {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label><MapPin size={12} /> İlçe</label>
                    <div className="iv-select-wrap">
                      <select
                        value={district}
                        disabled={!province}
                        onChange={e=>setDistrict(e.target.value)}
                      >
                        <option value="">{province ? "Seçin" : "Önce il seçin"}</option>
                        {(DISTRICTS_BY_PROVINCE[province] ?? []).map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                </div>

                <div className="iv-section">İlan Açıklaması</div>
                <div className="iv-field">
                  <label htmlFor="iv-desc">Araç Açıklaması</label>
                  <textarea
                    id="iv-desc"
                    rows={5}
                    maxLength={4000}
                    placeholder="Aracın bakım geçmişi, donanımları ve satış nedeni gibi bilgileri yazın."
                    value={description}
                    onChange={e=>setDescription(e.target.value)}
                  />
                  <small className="iv-hint">İsteğe bağlı. Boş bırakırsanız ilan sayfasında açıklama eklenmemiş görünür.</small>
                </div>

                <div className="iv-section">Fotoğraflar</div>
                <div className="iv-upload">
                  <input type="file" multiple accept="image/jpeg,image/png,image/webp"
                    onChange={e=>{ addFiles(e.target.files); e.target.value = ""; }} />
                  <div className="iv-upload-inner">
                    <span className="iv-upload-icon"><Camera size={18} /></span>
                    <div>
                      <div className="iv-upload-title">Araç Fotoğrafları <span className="req">*</span></div>
                      {files.length > 0
                        ? files.length >= MIN_PHOTOS
                          ? <div className="iv-upload-ok">✓ {files.length} fotoğraf seçildi · İlk fotoğraf vitrin kapağı olacak</div>
                          : <div className="iv-upload-warn">{files.length} fotoğraf seçildi · En az {MIN_PHOTOS} fotoğraf gerekli</div>
                        : <div className="iv-upload-desc">En az {MIN_PHOTOS}, en fazla {MAX_PHOTOS} adet · JPG, PNG, WebP · Otomatik optimize · en fazla 25 MB</div>}
                    </div>
                    <span className="iv-upload-count">{files.length} / {MAX_PHOTOS}</span>
                  </div>
                </div>

                {previews.length > 0 && (
                  <div className="iv-thumbs">
                    {previews.map((url, i) => (
                      <div className="iv-thumb" key={url}>
                        <Image src={url} alt={`Araç fotoğrafı ${i + 1}`} fill sizes="96px" quality={95} />
                        <span className="iv-thumb-no">{i + 1}</span>
                        {i === 0 && <span className="iv-thumb-cover">Kapak</span>}
                        <button type="button" className="iv-thumb-del" onClick={() => removeFile(i)} aria-label={`${i + 1}. fotoğrafı kaldır`}>
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {files.length > 0 && files.length < MIN_PHOTOS && (
                  <div className="iv-upload-hint">En az {MIN_PHOTOS} fotoğraf gerekli. Kalan {MIN_PHOTOS - files.length} fotoğrafı ekleyin.</div>
                )}

                <button type="submit" disabled={loading} className="iv-submit">
                  {loading ? "Yayınlanıyor…" : "İlanı Yayınla"}
                </button>
              </form>

              <aside className="iv-sidebar">
                <div className="iv-side-card">
                  <h3>İlan İpuçları</h3>
                  <div className="iv-tip">
                    <span className="iv-tip-icon"><Camera size={14} /></span>
                    <span>En az 5 fotoğraf zorunludur. İlk fotoğraf liste kapağı olarak görünür.</span>
                  </div>
                  <div className="iv-tip">
                    <span className="iv-tip-icon"><Gauge size={14} /></span>
                    <span>Kilometre bilgisini doğru girin. Yanlış bilgi ilanın kaldırılmasına neden olabilir.</span>
                  </div>
                  <div className="iv-tip">
                    <span className="iv-tip-icon"><MapPin size={14} /></span>
                    <span>Şehir bilgisi, alıcıların sizi bulmasını kolaylaştırır.</span>
                  </div>
                </div>

                {!orgId && (
                  <div className="iv-corp-card">
                    <h3>Kurumsal Hesap</h3>
                    <p>Galeri sahibi misiniz? Kurumsal hesapla sınırsız ilan yayınlayın ve onaylı rozet kazanın.</p>
                    <a href="/kurumsal-basvuru" className="iv-corp-link">Kurumsal başvuru yap →</a>
                  </div>
                )}

                <div className="iv-back">
                  <Link href="/" className="iv-back-link"><ArrowLeft size={14} /> Ana sayfaya dön</Link>
                </div>
              </aside>
            </div>
          </div>
        </main>

        <footer>
          <div className="wrap footer-bottom" style={{borderTop:"1px solid #e6eaf0",paddingBlock:"24px",background:"#fff"}}>
            <span style={{color:"#5f6d7e"}}>© 2026 Motomototo · İlan Ver</span>
            <span style={{color:"#5f6d7e"}}>Türkiye · TL</span>
          </div>
        </footer>
      </div>
    </>
  );
}
