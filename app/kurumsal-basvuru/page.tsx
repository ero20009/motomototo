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
        throw new Error("Kurumsal başvuru yapabilmek için önce ana sayfadan giriş yapmalısınız.");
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
    padding: "12px 14px",
    borderRadius: "10px",
    backgroundColor: "#020617",
    border: "1px solid #1e293b",
    color: "#f8fafc",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    color: "#cbd5e1",
    marginBottom: "6px",
  };

  if (success) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#050811", color: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div style={{ maxWidth: "480px", width: "100%", padding: "32px", backgroundColor: "#064e3b", border: "1px solid #059669", borderRadius: "16px", textAlign: "center" }}>
          <h2 style={{ fontSize: "22px", fontWeight: 800, color: "#6ee7b7", marginBottom: "10px" }}>Kurumsal Başvurunuz Alındı!</h2>
          <p style={{ fontSize: "14px", color: "#d1fae5", lineHeight: 1.6 }}>
            Belgeleriniz şifreli alana yüklendi ve mağazanız oluşturuldu. Onay sürecinin ardından <strong>Onaylı Kurumsal Satıcı</strong> rozetiniz aktif edilecektir.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#050811", color: "#f8fafc", padding: "40px 16px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ maxWidth: "680px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#3b82f6", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              MOTOMOTOTO B2B · GALERİ &amp; BAYİ
            </span>
            <h1 style={{ fontSize: "28px", fontWeight: 800, margin: "4px 0" }}>Kurumsal Mağaza Başvurusu</h1>
            <p style={{ fontSize: "14px", color: "#94a3b8", margin: 0 }}>
              Türkiye ve Avrupa genelinde sınırsız ilan yayınlayın, danışman ekleyin ve kurumsal rozet kazanın.
            </p>
          </div>
          <Link href="/" style={{ padding: "10px 16px", backgroundColor: "#1e293b", color: "#f8fafc", borderRadius: "10px", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}>
            ← Ana Sayfa
          </Link>
        </div>

        {errorMsg && (
          <div style={{ marginBottom: "20px", padding: "14px 16px", backgroundColor: "#450a0a", border: "1px solid #b91c1c", color: "#fecaca", borderRadius: "10px", fontSize: "13px" }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "28px", display: "flex", flexDirection: "column", gap: "18px" }}>
          <div>
            <label style={labelStyle}>Galeri / Şirket Ticari Unvanı *</label>
            <input type="text" required placeholder="Örn: Yıldız Otomotiv A.Ş." value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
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

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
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

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", paddingTop: "6px" }}>
            <div style={{ padding: "14px", backgroundColor: "#020617", border: "1px dashed #334155", borderRadius: "10px" }}>
              <label style={labelStyle}>Vergi Levhası (PDF / Görsel) *</label>
              <input type="file" required accept=".pdf,image/jpeg,image/png,image/webp" onChange={(e) => setTaxDoc(e.target.files?.[0] || null)} style={{ fontSize: "12px", color: "#94a3b8", width: "100%" }} />
            </div>

            <div style={{ padding: "14px", backgroundColor: "#020617", border: "1px dashed #334155", borderRadius: "10px" }}>
              <label style={labelStyle}>Yetki Belgesi (PDF / Görsel)</label>
              <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={(e) => setLicenseDoc(e.target.files?.[0] || null)} style={{ fontSize: "12px", color: "#94a3b8", width: "100%" }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "8px",
              width: "100%",
              padding: "15px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "15px",
              borderRadius: "12px",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Belgeler Yükleniyor ve Mağaza Oluşturuluyor..." : "Kurumsal Hesabı Oluştur"}
          </button>
        </form>
      </div>
    </div>
  );
}

