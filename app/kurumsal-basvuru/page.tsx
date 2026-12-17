"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        throw new Error("Kurumsal başvuru yapabilmek için önce giriş yapmalısınız.");
      }

      if (!taxDoc) {
        throw new Error("Lütfen Vergi Levhası (veya Avrupa VAT belgesi) yükleyin.");
      }

      const taxFileExt = taxDoc.name.split(".").pop();
      const taxPath = `${user.id}/vergi-levhasi-${Date.now()}.${taxFileExt}`;

      const { error: taxUploadError } = await supabase.storage
        .from("corporate-documents")
        .upload(taxPath, taxDoc);

      if (taxUploadError) throw new Error("Vergi levhası yüklenemedi: " + taxUploadError.message);

      if (licenseDoc) {
        const licFileExt = licenseDoc.name.split(".").pop();
        const licPath = `${user.id}/yetki-belgesi-${Date.now()}.${licFileExt}`;
        const { error: licUploadError } = await supabase.storage
          .from("corporate-documents")
          .upload(licPath, licenseDoc);

        if (licUploadError) throw new Error("Yetki belgesi yüklenemedi: " + licUploadError.message);
      }

      const slug = generateSlug(name);
      const { error: rpcError } = await supabase.rpc("create_corporate_account", {
        p_name: name,
        p_slug: slug,
        p_tax_office: taxOffice,
        p_tax_number: taxNumber,
        p_trade_license_no: tradeLicenseNo || null,
        p_country_code: countryCode,
        p_city: city,
      });

      if (rpcError) throw rpcError;

      setSuccess(true);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Başvuru sırasında bir hata oluştu.");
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

  if (success) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#060913", color: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
        <div style={{ maxWidth: "460px", width: "100%", padding: "28px", backgroundColor: "#0c1222", border: "1px solid rgba(16,185,129,0.4)", borderRadius: "12px", textAlign: "center" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#34d399", margin: "0 0 8px 0" }}>
            Kurumsal Başvurunuz Alındı
          </h2>
          <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
            Belgeleriniz şifreli alana yüklendi ve mağazanız oluşturuldu. Onay sürecinin ardından <strong>Onaylı Kurumsal Satıcı</strong> rozetiniz aktif edilecektir.
          </p>
        </div>
      </div>
    );
  }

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

      {/* Kompakt Başvuru Formu */}
      <main style={{ maxWidth: "660px", margin: "0 auto", padding: "32px 20px" }}>
        <div style={{ marginBottom: "20px" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, color: "#3b82f6", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            MOTOMOTOTO B2B · GALERİ &amp; YETKİLİ SATICI
          </span>
          <h1 style={{ fontSize: "21px", fontWeight: 700, color: "#ffffff", margin: "4px 0 4px 0" }}>
            Kurumsal Mağaza Başvurusu
          </h1>
          <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>
            Türkiye ve Avrupa genelinde sınırsız ilan yayınlayın, danışman ekleyin ve onaylı galeri rozeti kazanın.
          </p>
        </div>

        {errorMsg && (
          <div style={{ marginBottom: "16px", padding: "11px 14px", backgroundColor: "rgba(185,28,28,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#fca5a5", borderRadius: "8px", fontSize: "12.5px" }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ backgroundColor: "#0c1222", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "22px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={labelStyle}>Galeri / Şirket Ticari Unvanı *</label>
            <input type="text" required placeholder="Örn: Yıldız Otomotiv A.Ş." value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Ülke *</label>
              <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} style={inputStyle}>
                <option value="TR">Türkiye (TR)</option>
                <option value="DE">Almanya (DE)</option>
                <option value="NL">Hollanda (NL)</option>
                <option value="BE">Belçika (BE)</option>
                <option value="FR">Fransa (FR)</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Şehir *</label>
              <input type="text" required placeholder="Ankara, İstanbul, Berlin..." value={city} onChange={(e) => setCity(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Vergi Dairesi *</label>
              <input type="text" required placeholder="Örn: Çankaya Vergi Dairesi" value={taxOffice} onChange={(e) => setTaxOffice(e.target.value)} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Vergi No / Avrupa VAT ID *</label>
              <input type="text" required placeholder="10 haneli vergi numaranız" value={taxNumber} onChange={(e) => setTaxNumber(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Ticaret Bakanlığı Yetki Belgesi No (Opsiyonel)</label>
            <input type="text" placeholder="Örn: 0601234" value={tradeLicenseNo} onChange={(e) => setTradeLicenseNo(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px", paddingTop: "4px" }}>
            <div style={{ padding: "12px 14px", backgroundColor: "#060913", border: "1px dashed rgba(255,255,255,0.15)", borderRadius: "8px" }}>
              <label style={labelStyle}>Vergi Levhası (PDF / Görsel) *</label>
              <input type="file" required accept=".pdf,image/jpeg,image/png,image/webp" onChange={(e) => setTaxDoc(e.target.files?.[0] || null)} style={{ fontSize: "12px", color: "#94a3b8", width: "100%" }} />
            </div>

            <div style={{ padding: "12px 14px", backgroundColor: "#060913", border: "1px dashed rgba(255,255,255,0.15)", borderRadius: "8px" }}>
              <label style={labelStyle}>Yetki Belgesi (PDF / Görsel)</label>
              <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={(e) => setLicenseDoc(e.target.files?.[0] || null)} style={{ fontSize: "12px", color: "#94a3b8", width: "100%" }} />
            </div>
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
            {loading ? "Belgeler Yükleniyor..." : "Kurumsal Başvuruyu Tamamla"}
          </button>
        </form>
      </main>
    </div>
  );
}

