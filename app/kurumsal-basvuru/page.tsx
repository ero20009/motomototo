"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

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
  const [city, setCity] = useState("Ankara");
  const [taxDoc, setTaxDoc] = useState<File | null>(null);
  const [licenseDoc, setLicenseDoc] = useState<File | null>(null);

  const generateSlug = (text: string) => {
    const trMap: Record<string, string> = {
      ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u",
      Ç: "c", Ğ: "g", İ: "i", Ö: "o", Ş: "s", Ü: "u",
    };
    return (
      text
        .split("")
        .map((char) => trMap[char] || char)
        .join("")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") +
      "-" +
      Math.floor(100 + Math.random() * 900)
    );
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (file: File | null) => void
  ) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > MAX_FILE_SIZE) {
      setErrorMsg("Yüklenen belge boyutu en fazla 5 MB olabilir.");
      e.target.value = "";
      setter(null);
      return;
    }
    setErrorMsg(null);
    setter(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error(
          "Kurumsal başvuru yapabilmek için önce hesabınıza giriş yapmalısınız."
        );
      }

      if (!taxDoc) {
        throw new Error(
          "Lütfen Vergi Levhası (veya Avrupa VAT belgesi) yükleyin."
        );
      }

      const taxFileExt = taxDoc.name.split(".").pop();
      const taxPath = `${user.id}/vergi-levhasi-${Date.now()}.${taxFileExt}`;

      const { error: taxUploadError } = await supabase.storage
        .from("corporate-documents")
        .upload(taxPath, taxDoc);

      if (taxUploadError) {
        throw new Error("Vergi levhası yüklenemedi: " + taxUploadError.message);
      }

      let licPath: string | null = null;
      if (licenseDoc) {
        const licFileExt = licenseDoc.name.split(".").pop();
        licPath = `${user.id}/yetki-belgesi-${Date.now()}.${licFileExt}`;
        const { error: licUploadError } = await supabase.storage
          .from("corporate-documents")
          .upload(licPath, licenseDoc);

        if (licUploadError) {
          throw new Error("Yetki belgesi yüklenemedi: " + licUploadError.message);
        }
      }

      const slug = generateSlug(name);
      const { error: rpcError } = await supabase.rpc(
        "create_corporate_account",
        {
          p_name: name.trim(),
          p_slug: slug,
          p_tax_office: taxOffice.trim(),
          p_tax_number: taxNumber.trim(),
          p_trade_license_no: tradeLicenseNo.trim() || null,
          p_country_code: countryCode,
          p_city: city.trim(),
        }
      );

      if (rpcError) throw rpcError;

      setSuccess(true);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Başvuru sırasında beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="corp-page center-screen">
        <style>{styles}</style>
        <div className="success-card">
          <div className="success-badge">✓</div>
          <h2>Kurumsal Başvurunuz Alındı</h2>
          <p>
            Belgeleriniz şifreli alana yüklendi ve mağaza kaydınız oluşturuldu.
            Evrak incelemesinin ardından <strong>Onaylı Kurumsal Satıcı</strong>{" "}
            rozetiniz aktif edilecektir.
          </p>
          <span className="redirect-note">Ana sayfaya yönlendiriliyorsunuz...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="corp-page">
      <style>{styles}</style>

      {/* Kurumsal Üst Çubuk */}
      <header className="corp-header">
        <div className="header-inner">
          <Link href="/" className="brand-link">
            <span className="brand-icon">M</span>
            <span className="brand-text">
              MOTOMOT<span>OTO</span>
            </span>
          </Link>

          <Link href="/" className="back-btn">
            ← İlanlara Dön
          </Link>
        </div>
      </header>

      {/* Ana Başvuru Alanı */}
      <main className="corp-main">
        <div className="page-intro">
          <span className="eyebrow">MOTOMOTOTO B2B · GALERİ &amp; YETKİLİ SATICI</span>
          <h1>Kurumsal Mağaza Başvurusu</h1>
          <p>
            Türkiye ve Avrupa genelinde sınırsız ilan yayınlayın, satış
            danışmanı ekleyin ve onaylı galeri rozeti kazanın.
          </p>
        </div>

        {errorMsg && (
          <div className="error-alert" role="alert">
            <span>⚠</span>
            <div>{errorMsg}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="corp-form">
          <div className="form-section-title">1. Şirket ve Lokasyon Bilgileri</div>

          <div className="form-group">
            <label htmlFor="companyName">
              Galeri / Şirket Ticari Unvanı <span className="req">*</span>
            </label>
            <input
              id="companyName"
              type="text"
              required
              placeholder="Örn: Yıldız Otomotiv Ticaret A.Ş."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="country">
                Ülke <span className="req">*</span>
              </label>
              <select
                id="country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
              >
                <option value="TR">Türkiye (TR)</option>
                <option value="DE">Almanya (DE)</option>
                <option value="NL">Hollanda (NL)</option>
                <option value="BE">Belçika (BE)</option>
                <option value="FR">Fransa (FR)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="city">
                Şehir <span className="req">*</span>
              </label>
              <input
                id="city"
                type="text"
                required
                placeholder="Ankara, İstanbul, Berlin..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>

          <div className="divider" />
          <div className="form-section-title">2. Vergi ve Yetki Bilgileri</div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="taxOffice">
                Vergi Dairesi <span className="req">*</span>
              </label>
              <input
                id="taxOffice"
                type="text"
                required
                placeholder="Örn: Çankaya Vergi Dairesi"
                value={taxOffice}
                onChange={(e) => setTaxOffice(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="taxNumber">
                Vergi No / Avrupa VAT ID <span className="req">*</span>
              </label>
              <input
                id="taxNumber"
                type="text"
                required
                placeholder="10 haneli vergi numaranız"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tradeLicense">
              Ticaret Bakanlığı Yetki Belgesi No{" "}
              <span className="opt">(Opsiyonel · Onaylı Rozet İçin Önerilir)</span>
            </label>
            <input
              id="tradeLicense"
              type="text"
              placeholder="Örn: 0601234"
              value={tradeLicenseNo}
              onChange={(e) => setTradeLicenseNo(e.target.value)}
            />
          </div>

          <div className="divider" />
          <div className="form-section-title">
            3. Resmi Evrak Yükleme <span className="opt">(PDF, JPG, PNG · Maks. 5 MB)</span>
          </div>

          <div className="form-grid">
            <label className={`upload-box ${taxDoc ? "has-file" : ""}`}>
              <input
                type="file"
                required
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => handleFileChange(e, setTaxDoc)}
                className="hidden-input"
              />
              <span className="upload-title">
                Vergi Levhası <span className="req">*</span>
              </span>
              <span className="upload-desc">
                {taxDoc ? `✓ ${taxDoc.name}` : "Dosya seçmek için tıklayın"}
              </span>
            </label>



