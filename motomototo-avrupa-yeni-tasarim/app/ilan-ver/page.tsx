"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Building2, Camera, Car, ChevronDown,
  Fuel, Gauge, MapPin, Plus, User,
} from "lucide-react";
import { PROVINCES, composeCity } from "@/lib/listings";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

/* Bir ilanın yayına alınabilmesi için zorunlu en az fotoğraf sayısı */
const MIN_PHOTOS = 8;
const MAX_PHOTOS = 15;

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
        "image/webp", 0.82
      );
    };
    img.onerror = () => reject(new Error("Fotoğraf okunamadı."));
    img.src = URL.createObjectURL(file);
  });

  const storageKey = `${userId}/${listingId}/${Date.now()}-${Math.random().toString(36).slice(2,7)}.webp`;
  const { error } = await supabase.storage.from("listing-images").upload(storageKey, webpBlob, {
    contentType: "image/webp", cacheControl: "31536000",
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
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [mileage, setMileage] = useState(0);
  const [fuelType, setFuelType] = useState("Benzin");
  const [transmission, setTransmission] = useState("Otomatik");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("TRY");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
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
          setOrgName((orgObj as any)?.name || "Kurumsal Mağaza");
        }
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErrorMsg(null);
    try {
      if (!user) throw new Error("İlan verebilmek için önce giriş yapmalısınız.");
      if (!province.trim()) throw new Error("Lütfen il seçin.");
      if (files.length < MIN_PHOTOS)
        throw new Error(
          `Bir ilanı yayınlamak için en az ${MIN_PHOTOS} adet araç fotoğrafı yüklemelisiniz.`
        );
      setStatusText("İlan kaydı oluşturuluyor…");

      const { data: inserted, error: insertError } = await supabase
        .from("listings")
        .insert([{
          user_id: user.id, organization_id: orgId,
          category, brand: brand.trim(), model: model.trim(),
          year: Number(year), mileage: Number(mileage),
          fuel_type: fuelType, transmission,
          price: Number(price), currency,
          city: composeCity(province, district), status: "active",
        }])
        .select("id").single();
      if (insertError) throw insertError;

      setStatusText("Fotoğraflar WebP formatına dönüştürülüp CDN'e yükleniyor…");
      for (let i = 0; i < files.length; i++) {
        const storageKey = await compressAndUploadWebP(files[i], user.id, inserted.id);
        await supabase.from("listing_media").insert([{
          listing_id: inserted.id, storage_key: storageKey,
          sort_order: i, is_cover: i === 0,
        }]);
      }
      setStatusText("İlanınız başarıyla yayınlandı! Yönlendiriliyorsunuz…");
      setTimeout(() => router.push("/"), 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "İlan eklenirken bir hata oluştu.");
    } finally { setLoading(false); }
  };

  return (
    <>
      <style>{`
        .iv-page { min-height: 100vh; background: var(--bg); }

        .iv-hero { background: #142c4b; padding: 44px 0 36px; }
        .iv-hero h1 { font-size: 36px; font-weight: 800; color: #fff; margin: 14px 0 10px; letter-spacing: -1.2px; }
        .iv-hero h1 em { font-style: normal; color: #f0786d; }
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
        .iv-field input:focus, .iv-field select:focus { border-color: var(--blue); box-shadow: 0 0 0 3px #1d477325; }
        .iv-select-wrap { position: relative; }
        .iv-select-wrap svg { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--muted); }

        .iv-upload { border: 1.5px dashed #c8d3de; border-radius: 10px; padding: 20px;
          background: #f9fafb; cursor: pointer; position: relative; transition: border-color .15s; }
        .iv-upload:hover { border-color: var(--blue); }
        .iv-upload input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
        .iv-upload-inner { display: flex; align-items: center; gap: 12px; }
        .iv-upload-icon { width: 42px; height: 42px; border-radius: 10px; background: #eef3f8;
          color: var(--blue); display: grid; place-items: center; flex-shrink: 0; }
        .iv-upload-title { font-size: 13px; font-weight: 700; color: var(--navy); }
        .iv-upload-desc { font-size: 12px; color: var(--muted); margin-top: 2px; }
        .iv-upload-ok { font-size: 12px; color: #059669; font-weight: 700; margin-top: 2px; }
        .iv-upload-warn { font-size: 12px; color: #b91c1c; font-weight: 700; margin-top: 2px; }

        .iv-alert { padding: 12px 15px; border-radius: 9px; font-size: 13px; margin-bottom: 20px; }
        .iv-alert.error { background: #fef2f2; border: 1px solid #fca5a5; color: #b91c1c; }
        .iv-alert.info  { background: #eff6ff; border: 1px solid #93c5fd; color: #1d4ed8; }

        .iv-submit { width: 100%; padding: 15px; background: var(--red); color: #fff;
          border: 0; border-radius: 10px; font-size: 15px; font-weight: 800; cursor: pointer;
          margin-top: 20px; box-shadow: 0 6px 20px rgba(210,58,47,.28);
          transition: background .15s; font-family: inherit; }
        .iv-submit:hover:not(:disabled) { background: #b9301f; }
        .iv-submit:disabled { opacity: .55; cursor: not-allowed; }

        .iv-sidebar { display: flex; flex-direction: column; gap: 16px; }
        .iv-side-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 22px; }
        .iv-side-card h3 { font-size: 13px; font-weight: 800; color: var(--navy); margin: 0 0 14px; }
        .iv-tip { display: flex; align-items: flex-start; gap: 10px; padding: 10px 0;
          border-bottom: 1px solid var(--line); font-size: 12px; color: var(--muted); line-height: 1.5; }
        .iv-tip:last-child { border-bottom: 0; padding-bottom: 0; }
        .iv-tip-icon { width: 30px; height: 30px; border-radius: 8px; background: #eef3f8;
          color: var(--blue); display: grid; place-items: center; flex-shrink: 0; }

        .iv-corp-card { background: #142c4b; border-radius: 14px; padding: 22px; color: #fff; }
        .iv-corp-card h3 { font-size: 13px; font-weight: 800; color: #fff; margin: 0 0 8px; }
        .iv-corp-card p { font-size: 12px; color: #9db5cb; line-height: 1.55; margin: 0 0 14px; }
        .iv-corp-link { display: block; text-align: center; padding: 10px; background: var(--red);
          color: #fff; border-radius: 8px; font-size: 13px; font-weight: 700;
          transition: background .15s; }
        .iv-corp-link:hover { background: #b9301f; }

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
            <div><a href="/">Ana Sayfa</a></div>
          </div>
        </div>

        <header className="header">
          <div className="wrap nav">
            <Link className="logo" href="/">
              <span className="logo-mark">M</span>
              <span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span>
            </Link>
            <nav>
              <a href="/#ilanlar">Araç bul</a>
              <a href="/kurumsal-basvuru">Kurumsal</a>
              <a href="/guvenli-alisveris">Güvenli alışveriş</a>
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
              {orgId ? <><Building2 size={13} /> Kurumsal Mağaza: {orgName} · Sınırsız İlan</> : <><User size={13} /> Bireysel Hesap · 3 Ücretsiz İlan Hakkı</>}
            </div>
            <h1>Araç İlanı<br /><em>Yayınla</em></h1>
            <p>Araç bilgilerini eksiksiz doldurun. Fotoğraflarınız otomatik olarak WebP formatına optimize edilir ve CDN'e yüklenir.</p>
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
                    <input type="text" required placeholder="BMW, Mercedes-Benz…" value={brand} onChange={e=>setBrand(e.target.value)} />
                  </div>
                </div>

                <div className="iv-row">
                  <div className="iv-field">
                    <label>Model &amp; Paket <span className="req">*</span></label>
                    <input type="text" required placeholder="320i M Sport" value={model} onChange={e=>setModel(e.target.value)} />
                  </div>
                  <div className="iv-field">
                    <label>Model Yılı <span className="req">*</span></label>
                    <input type="number" required min={1960} max={2027} value={year} onChange={e=>setYear(Number(e.target.value))} />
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
                      <select required value={province} onChange={e=>setProvince(e.target.value)}>
                        <option value="">İl seçin</option>
                        {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                  <div className="iv-field">
                    <label><MapPin size={12} /> İlçe</label>
                    <input type="text" placeholder="Örn. Çankaya" value={district} onChange={e=>setDistrict(e.target.value)} />
                  </div>
                </div>

                <div className="iv-section">Fotoğraflar</div>
                <label className="iv-upload">
                  <input type="file" required multiple accept="image/jpeg,image/png,image/webp"
                    onChange={e=>setFiles(Array.from(e.target.files||[]).slice(0,MAX_PHOTOS))} />
                  <div className="iv-upload-inner">
                    <span className="iv-upload-icon"><Camera size={18} /></span>
                    <div>
                      <div className="iv-upload-title">Araç Fotoğrafları <span className="req">*</span></div>
                      {files.length > 0
                        ? files.length >= MIN_PHOTOS
                          ? <div className="iv-upload-ok">✓ {files.length} fotoğraf seçildi · İlk fotoğraf vitrin kapağı olacak</div>
                          : <div className="iv-upload-warn">{files.length} fotoğraf seçildi · En az {MIN_PHOTOS} fotoğraf gerekli</div>
                        : <div className="iv-upload-desc">En az {MIN_PHOTOS}, en fazla {MAX_PHOTOS} adet · JPG, PNG, WebP · Otomatik WebP optimize</div>}
                    </div>
                  </div>
                </label>

                <button type="submit" disabled={loading} className="iv-submit">
                  {loading ? "Yayınlanıyor…" : "İlanı Yayınla"}
                </button>
              </form>

              <aside className="iv-sidebar">
                <div className="iv-side-card">
                  <h3>İlan İpuçları</h3>
                  <div className="iv-tip">
                    <span className="iv-tip-icon"><Camera size={14} /></span>
                    <span>En az 8 fotoğraf zorunludur. İlk fotoğraf liste kapağı olarak görünür.</span>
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
