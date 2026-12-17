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

  if (success) {
    return (
      <div className="max-w-lg mx-auto mt-16 p-8 bg-emerald-950/40 border border-emerald-700 rounded-2xl text-center">
        <h2 className="text-2xl font-bold text-emerald-400 mb-2">Kurumsal Başvurunuz Alındı!</h2>
        <p className="text-slate-300 text-sm">
          Belgeleriniz şifreli alana yüklendi ve mağazanız oluşturuldu. Onay sürecinin ardından
          <strong> Onaylı Kurumsal Satıcı</strong> rozetiniz aktif edilecektir.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-1">Kurumsal Mağaza (Galeri) Başvurusu</h1>
          <p className="text-slate-400 text-sm">
            Türkiye ve Avrupa genelinde sınırsız ilan yayınlayın, danışman ekleyin ve kurumsal rozet kazanın.
          </p>
        </div>
        <Link href="/" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold">
          ← Ana Sayfa
        </Link>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-950/50 border border-red-700 text-red-300 rounded-xl text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
        <div>
          <label className="block text-sm font-medium mb-1">Galeri / Şirket Ticari Unvanı *</label>
          <input
            type="text"
            required
            placeholder="Örn: Yıldız Otomotiv A.Ş."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Ülke *</label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800"
            >
              <option value="TR">Türkiye (TR)</option>
              <option value="DE">Almanya (DE)</option>
              <option value="NL">Hollanda (NL)</option>
              <option value="BE">Belçika (BE)</option>
              <option value="FR">Fransa (FR)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Şehir *</label>
            <input
              type="text"
              required
              placeholder="Ankara, İstanbul, Berlin..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Vergi Dairesi *</label>
            <input
              type="text"
              required
              placeholder="Örn: Çankaya Vergi Dairesi"
              value={taxOffice}
              onChange={(e) => setTaxOffice(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Vergi No / Avrupa VAT ID *</label>
            <input
              type="text"
              required
              placeholder="10 haneli vergi numaranız"
              value={taxNumber}
              onChange={(e) => setTaxNumber(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Ticaret Bakanlığı Yetki Belgesi No (Opsiyonel / Türkiye için önerilir)
          </label>
          <input
            type="text"
            placeholder="Örn: 0601234"
            value={tradeLicenseNo}
            onChange={(e) => setTradeLicenseNo(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-sm font-medium mb-1">Vergi Levhası (PDF/Görsel) *</label>
            <input
              type="file"
              required
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setTaxDoc(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-800 file:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Yetki Belgesi (PDF/Görsel)</label>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setLicenseDoc(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-800 file:text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition disabled:opacity-50"
        >
          {loading ? "Belgeler Yükleniyor ve Mağaza Oluşturuluyor..." : "Kurumsal Hesabı Oluştur"}
        </button>
      </form>
    </div>
  );
}
