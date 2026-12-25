"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, FileText, MapPin, Upload } from "lucide-react";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function CorporateApplicationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [name, setName] = useState("");
  const [taxOffice, setTaxOffice] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [tradeLicenseNo, setTradeLicenseNo] = useState("");
  const [countryCode, setCountryCode] = useState("TR");
  const [city, setCity] = useState("");
  const [taxDoc, setTaxDoc] = useState<File | null>(null);
  const [licenseDoc, setLicenseDoc] = useState<File | null>(null);

  const generateSlug = (text: string) => {
    const trMap: Record<string, string> = {
      ç:"c",ğ:"g",ı:"i",ö:"o",ş:"s",ü:"u",
      Ç:"c",Ğ:"g",İ:"i",Ö:"o",Ş:"s",Ü:"u",
    };
    return text.split("").map(c=>trMap[c]||c).join("")
      .toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")
      +"-"+Math.floor(100+Math.random()*900);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>, setter: (f: File|null)=>void) => {
    const file = e.target.files?.[0]||null;
    if (file && file.size > MAX_FILE_SIZE) {
      setErrorMsg("Yüklenen belge en fazla 5 MB olabilir.");
      e.target.value=""; setter(null); return;
    }
    setErrorMsg(null); setter(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErrorMsg(null);
    try {
      const { data:{user}, error:authError } = await supabase.auth.getUser();
      if (authError||!user) throw new Error("Kurumsal başvuru için önce giriş yapmalısınız.");
      if (!taxDoc) throw new Error("Lütfen Vergi Levhası veya Avrupa VAT belgesi yükleyin.");

      const taxExt = taxDoc.name.split(".").pop();
      const taxPath = `${user.id}/vergi-levhasi-${Date.now()}.${taxExt}`;
      const { error:taxErr } = await supabase.storage.from("corporate-documents").upload(taxPath, taxDoc);
      if (taxErr) throw new Error("Vergi levhası yüklenemedi: "+taxErr.message);

      let licPath: string | null = null;
      if (licenseDoc) {
        const licExt = licenseDoc.name.split(".").pop();
        licPath = `${user.id}/yetki-belgesi-${Date.now()}.${licExt}`;
        const { error:licErr } = await supabase.storage.from("corporate-documents").upload(licPath, licenseDoc);
        if (licErr) throw new Error("Yetki belgesi yüklenemedi: "+licErr.message);
      }

      const slug = generateSlug(name);
      const { error:rpcError } = await supabase.rpc("create_corporate_account", {
        p_name: name.trim(), p_slug: slug,
        p_tax_office: taxOffice.trim(), p_tax_number: taxNumber.trim(),
        p_trade_license_no: tradeLicenseNo.trim()||null,
        p_country_code: countryCode, p_city: city.trim(),
      });
      if (rpcError) throw rpcError;

      // Yüklenen belge yollarını mağaza kaydıyla ilişkilendir (kolon yoksa sessizce geç).
      try {
        await supabase
          .from("organizations")
          .update({
            tax_doc_path: taxPath,
            license_doc_path: licPath,
          })
          .eq("slug", slug);
      } catch {
        /* kolon yoksa sessizce geç */
      }

      setSuccess(true);
      setTimeout(()=>router.push("/"), 3500);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setErrorMsg(message || "Başvuru sırasında beklenmeyen bir hata oluştu.");
    } finally { setLoading(false); }
  };

  if (success) {
    return (
      <>
        <style>{pageStyles}</style>
        <div className="topline"><div className="wrap topline-inner"><span>Motomototo · Kurumsal Başvuru</span></div></div>
        <header className="header">
          <div className="wrap nav">
            <Link className="logo" href="/" aria-label="Motomototo ana sayfa"><span className="logo-mark">M</span><span>MOTOMOT<span style={{ color: "#DB3000" }}>OTO</span><small>ARAÇ PAZARYERİ</small></span></Link>
          </div>
        </header>
        <div className="cb-success-wrap">
          <div className="cb-success-card">
            <div className="cb-success-icon"><BadgeCheck size={40} /></div>
            <h2>Kurumsal Başvurunuz Alındı</h2>
            <p>Belgeleriniz şifreli alana yüklendi ve mağazanız oluşturuldu. Evrak incelemesinin ardından <strong>Onaylı Kurumsal Satıcı</strong> rozetiniz aktif edilecektir.</p>
            <span className="cb-redirect">Ana sayfaya yönlendiriliyorsunuz…</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{pageStyles}</style>
      <div className="topline"><div className="wrap topline-inner"><span>Motomototo · Kurumsal Başvuru</span><div><Link href="/">Ana Sayfa</Link></div></div></div>

      <header className="header">
        <div className="wrap nav">
          <Link className="logo" href="/" aria-label="Motomototo ana sayfa"><span className="logo-mark">M</span><span>MOTOMOT<span style={{ color: "#DB3000" }}>OTO</span><small>ARAÇ PAZARYERİ</small></span></Link>
          <nav>
                         <Link href="/#ilanlar">Araç bul</Link>
            <a href="/kurumsal-basvuru" className="active">Kurumsal</a>
            <a href="/guvenli-alisveris">Güvenli alım satım</a>
          </nav>
          <div className="nav-actions">
            <a href="/giris" className="login">Giriş yap</a>
            <a href="/ilan-ver" className="sell">İlan ver</a>
          </div>
        </div>
      </header>

      <div className="cb-hero">
        <div className="wrap">
          <div className="eyebrow"><span />MOTOMOTOTO B2B · GALERİ &amp; YETKİLİ SATICI</div>
          <h1>Kurumsal Mağaza<br /><em>Başvurusu</em></h1>
          <p>Türkiye ve Avrupa genelinde sınırsız ilan yayınlayın, satış danışmanı ekleyin ve onaylı galeri rozeti kazanın.</p>
          <div className="cb-hero-badges">
            <span><BadgeCheck size={14} /> Onaylı Galeri Rozeti</span>
            <span><Building2 size={14} /> Kurumsal Mağaza Sayfası</span>
            <span><FileText size={14} /> Sınırsız İlan Hakkı</span>
          </div>
        </div>
      </div>

      <main className="cb-main">
        <div className="wrap">
          {errorMsg && <div className="cb-alert error" role="alert"><span>⚠</span><span>{errorMsg}</span></div>}

          <div className="cb-layout">
            <form onSubmit={handleSubmit} className="cb-form">

              <div className="cb-section-title"><span className="cb-step">1</span>Şirket ve Lokasyon Bilgileri</div>

              <div className="cb-field">
                <label htmlFor="companyName">Galeri / Şirket Ticari Unvanı <span className="req">*</span></label>
                <input id="companyName" type="text" required placeholder="Örn: Yıldız Otomotiv Ticaret A.Ş." value={name} onChange={e=>setName(e.target.value)} />
              </div>

              <div className="cb-row">
                <div className="cb-field">
                  <label htmlFor="country">Ülke <span className="req">*</span></label>
                  <select id="country" value={countryCode} onChange={e=>setCountryCode(e.target.value)}>
                    <option value="TR">Türkiye (TR)</option>
                    <option value="DE">Almanya (DE)</option>
                    <option value="NL">Hollanda (NL)</option>
                    <option value="BE">Belçika (BE)</option>
                    <option value="FR">Fransa (FR)</option>
                  </select>
                </div>
                <div className="cb-field">
                  <label htmlFor="city"><MapPin size={12} /> Şehir <span className="req">*</span></label>
                  <input id="city" type="text" required placeholder="Ankara, İstanbul, Berlin…" value={city} onChange={e=>setCity(e.target.value)} />
                </div>
              </div>

              <hr className="cb-divider" />
              <div className="cb-section-title"><span className="cb-step">2</span>Vergi ve Yetki Bilgileri</div>

              <div className="cb-row">
                <div className="cb-field">
                  <label htmlFor="taxOffice">Vergi Dairesi <span className="req">*</span></label>
                  <input id="taxOffice" type="text" required placeholder="Çankaya Vergi Dairesi" value={taxOffice} onChange={e=>setTaxOffice(e.target.value)} />
                </div>
                <div className="cb-field">
                  <label htmlFor="taxNumber">Vergi No / VAT ID <span className="req">*</span></label>
                  <input id="taxNumber" type="text" required placeholder="10 haneli vergi numarası" value={taxNumber} onChange={e=>setTaxNumber(e.target.value)} />
                </div>
              </div>

              <div className="cb-field">
                <label htmlFor="tradeLicense">Ticaret Bakanlığı Yetki Belgesi No <span className="cb-opt">Opsiyonel · Onaylı Rozet İçin Önerilir</span></label>
                <input id="tradeLicense" type="text" placeholder="Örn: 0601234" value={tradeLicenseNo} onChange={e=>setTradeLicenseNo(e.target.value)} />
              </div>

              <hr className="cb-divider" />
              <div className="cb-section-title"><span className="cb-step">3</span>Resmi Evrak Yükleme <span className="cb-opt">PDF, JPG, PNG · Maks. 5 MB</span></div>

              <div className="cb-row">
                <label className={`cb-upload${taxDoc?" has-file":""}`}>
                  <input type="file" required accept=".pdf,image/jpeg,image/png,image/webp" onChange={e=>handleFile(e,setTaxDoc)} />
                  <Upload size={20} />
                  <span className="cb-upload-title">Vergi Levhası <span className="req">*</span></span>
                  <span className="cb-upload-desc">{taxDoc?`✓ ${taxDoc.name}`:"Dosya seçmek için tıklayın"}</span>
                </label>
                <label className={`cb-upload${licenseDoc?" has-file":""}`}>
                  <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={e=>handleFile(e,setLicenseDoc)} />
                  <Upload size={20} />
                  <span className="cb-upload-title">Yetki Belgesi</span>
                  <span className="cb-upload-desc">{licenseDoc?`✓ ${licenseDoc.name}`:"Dosya seçmek için tıklayın"}</span>
                </label>
              </div>

              <button type="submit" disabled={loading} className="cb-submit">
                {loading ? "Belgeler yükleniyor, mağaza oluşturuluyor…" : "Kurumsal Hesabı Oluştur"}
              </button>
            </form>

            <aside className="cb-sidebar">
              <div className="cb-info-card">
                <h3>Kurumsal Hesap Avantajları</h3>
                <div className="cb-info-item">
                  <span className="cb-info-icon"><BadgeCheck size={18} /></span>
                  <div><b>Onaylı Kurumsal Rozet</b><p>Belgeler incelendikten sonra ilanlarınızda kurumsal onay rozeti görüntülenir.</p></div>
                </div>
                <div className="cb-info-item">
                  <span className="cb-info-icon"><Building2 size={18} /></span>
                  <div><b>Mağaza Sayfası</b><p>Tüm ilanlarınız tek bir mağaza sayfasında listelenir.</p></div>
                </div>
                <div className="cb-info-item">
                  <span className="cb-info-icon"><FileText size={18} /></span>
                  <div><b>Sınırsız İlan</b><p>Bireysel hesabın 1 ilan limitinin aksine kurumsal hesapta sınır yoktur.</p></div>
                </div>
              </div>
              <div className="cb-back">
                <Link href="/" className="cb-back-link"><ArrowLeft size={14} /> Ana sayfaya dön</Link>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <footer>
        <div className="wrap footer-bottom" style={{borderTop:"1px solid #e6eaf0",paddingBlock:"24px",background:"#f6f8fb"}}>
          <span style={{color:"#5f6d7e"}}>© 2026 Motomototo · Kurumsal Başvuru</span>
          <span style={{color:"#5f6d7e"}}>Türkiye · TL</span>
        </div>
      </footer>
    </>
  );
}

const pageStyles = `
  .cb-hero { background: #101828; padding: 52px 0 40px; }
  .cb-hero h1 { font-size: 42px; font-weight: 800; color: #fff; margin: 16px 0 12px; letter-spacing: -1.5px; }
  .cb-hero h1 em { font-style: normal; color: #6ea8ff; }
  .cb-hero p { color: #c4d3e2; font-size: 15px; max-width: 540px; line-height: 1.7; margin: 0; }
  .cb-hero-badges { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
  .cb-hero-badges span { display: inline-flex; align-items: center; gap: 7px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.18); color: #e2eaf4; border-radius: 20px; padding: 7px 14px; font-size: 13px; font-weight: 600; }

  .cb-main { padding: 44px 0 72px; background: #f6f8fb; }
  .cb-layout { display: grid; grid-template-columns: 1fr 300px; gap: 28px; align-items: start; }

  .cb-alert { padding: 13px 16px; border-radius: 10px; font-size: 13px; margin-bottom: 20px; display: flex; gap: 10px; align-items: flex-start; }
  .cb-alert.error { background: #fef2f2; border: 1px solid #fca5a5; color: #b91c1c; }

  .cb-form { background: #fff; border: 1px solid #e6eaf0; border-radius: 16px; padding: 32px; }
  .cb-section-title { display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 800; color: #101828; margin: 0 0 20px; }
  .cb-step { width: 26px; height: 26px; border-radius: 50%; background: #101828; color: #fff; display: grid; place-items: center; font-size: 12px; font-weight: 800; flex-shrink: 0; }
  .cb-opt { font-size: 12px; font-weight: 500; color: #5f6d7e; margin-left: 4px; }
  .cb-divider { border: 0; border-top: 1px solid #e6eaf0; margin: 24px 0; }

  .cb-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
  .cb-field label { font-size: 13px; font-weight: 700; color: #455468; display: flex; align-items: center; gap: 5px; }
  .cb-field .req { color: #DB3000; }
  .cb-field input, .cb-field select { height: 48px; padding: 0 14px; border: 1px solid #d9e0e8; border-radius: 8px; font-size: 14px; color: #101828; background: #fff; outline: none; transition: border-color .15s, box-shadow .15s; font-family: inherit; width: 100%; box-sizing: border-box; }
  .cb-field input:focus, .cb-field select:focus { border-color: #AD2300; box-shadow: 0 0 0 3px #AD230025; }

  .cb-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

  .cb-upload { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; border: 1.5px dashed #c8d3de; border-radius: 10px; padding: 22px 16px; cursor: pointer; position: relative; text-align: center; background: #f9fafb; transition: border-color .15s, background .15s; }
  .cb-upload:hover { border-color: #AD2300; background: #FFF3ED; }
  .cb-upload.has-file { border-color: #059669; background: #f0fdf4; }
  .cb-upload input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
  .cb-upload svg { color: #5f6d7e; }
  .cb-upload.has-file svg { color: #059669; }
  .cb-upload-title { font-size: 13px; font-weight: 700; color: #101828; }
  .cb-upload-desc { font-size: 12px; color: #5f6d7e; }
  .cb-upload.has-file .cb-upload-desc { color: #059669; font-weight: 600; }

  .cb-submit { width: 100%; padding: 15px; background: #101828; color: #fff; border: 0; border-radius: 10px; font-size: 15px; font-weight: 800; cursor: pointer; margin-top: 8px; transition: background .15s; font-family: inherit; }
  .cb-submit:hover:not(:disabled) { background: #AD2300; }
  .cb-submit:disabled { opacity: .55; cursor: not-allowed; }

  .cb-sidebar { display: flex; flex-direction: column; gap: 16px; }
  .cb-info-card { background: #fff; border: 1px solid #e6eaf0; border-radius: 14px; padding: 24px; }
  .cb-info-card h3 { font-size: 14px; font-weight: 800; color: #101828; margin: 0 0 16px; }
  .cb-info-item { display: flex; gap: 12px; align-items: flex-start; padding: 12px 0; border-bottom: 1px solid #e6eaf0; }
  .cb-info-item:last-child { border-bottom: 0; padding-bottom: 0; }
  .cb-info-icon { width: 36px; height: 36px; border-radius: 9px; background: #FFF3ED; color: #AD2300; display: grid; place-items: center; flex-shrink: 0; }
  .cb-info-item b { font-size: 13px; color: #101828; display: block; margin-bottom: 2px; }
  .cb-info-item p { font-size: 12px; color: #5f6d7e; margin: 0; line-height: 1.5; }

  .cb-back { margin-top: 8px; }
  .cb-back-link { display: inline-flex; align-items: center; gap: 7px; color: #5f6d7e; font-size: 13px; font-weight: 600; }
  .cb-back-link:hover { color: #101828; }

  .cb-success-wrap { min-height: 70vh; display: flex; align-items: center; justify-content: center; padding: 40px 20px; background: #f6f8fb; }
  .cb-success-card { background: #fff; border: 1px solid #e6eaf0; border-radius: 20px; padding: 48px 40px; text-align: center; max-width: 480px; width: 100%; }
  .cb-success-icon { width: 72px; height: 72px; background: #f0fdf4; color: #059669; border-radius: 50%; display: grid; place-items: center; margin: 0 auto 20px; }
  .cb-success-card h2 { font-size: 24px; font-weight: 800; color: #101828; margin: 0 0 12px; }
  .cb-success-card p { font-size: 14px; color: #5f6d7e; line-height: 1.7; margin: 0 0 16px; }
  .cb-redirect { font-size: 12px; color: #5f6d7e; display: block; }

  @media (max-width: 860px) {
    .cb-layout { grid-template-columns: 1fr; }
    .cb-hero h1 { font-size: 32px; }
  }
  @media (max-width: 600px) {
    .cb-row { grid-template-columns: 1fr; }
    .cb-form { padding: 20px; }
    .cb-hero { padding: 36px 0 28px; }
    .cb-hero h1 { font-size: 28px; }
    .cb-hero-badges { display: none; }
  }
`;
