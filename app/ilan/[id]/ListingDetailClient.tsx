"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

export interface FullListingDetail {
  id: string;
  category: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuel_type: string;
  transmission: string;
  price: number;
  currency: string;
  city: string;
  created_at: string;
  profiles: { full_name: string; is_identity_verified: boolean } | null;
  organizations: {
    name: string;
    slug: string;
    city: string;
    trade_license_no: string | null;
    verification_status: string;
  } | null;
  listing_media: {
    id: string;
    storage_key: string;
    sort_order: number;
    is_cover: boolean;
  }[];
}

type Props = {
  listing: FullListingDetail;
  media: { id: string; url: string }[];
};

const box = {
  background: "#0f172a",
  border: "1px solid #1e293b",
  borderRadius: 16,
  padding: 24,
} as const;

const cell = {
  padding: 12,
  background: "#020617",
  border: "1px solid #1e293b",
  borderRadius: 12,
} as const;

export default function ListingDetailClient({ listing, media }: Props) {
  const [active, setActive] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [phoneLoaded, setPhoneLoaded] = useState(false);
  const [phoneLoading, setPhoneLoading] = useState(false);

  const isHours = listing.category === "Tarım traktörü";
  const unit = isHours ? "saat" : "km";
  const verified = listing.organizations?.verification_status === "approved";
  const title = `${listing.year} ${listing.brand} ${listing.model}`;

  // Telefon yalnızca düğmeye basılınca çekilir.
  const togglePhone = async () => {
    if (showPhone) {
      setShowPhone(false);
      return;
    }
    setShowPhone(true);
    if (phoneLoaded) return;
    setPhoneLoading(true);
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
    );
    const { data } = await supabase
      .from("listings")
      .select("profiles ( phone )")
      .eq("id", listing.id)
      .maybeSingle();
    setPhone((data as any)?.profiles?.phone ?? null);
    setPhoneLoaded(true);
    setPhoneLoading(false);
  };

  const specs: [string, string][] = [
    ["Marka", listing.brand],
    ["Model", listing.model],
    ["Model Yılı", String(listing.year)],
    [isHours ? "Çalışma Saati" : "Kilometre", `${Number(listing.mileage).toLocaleString("tr-TR")} ${unit}`],
    ["Yakıt Tipi", listing.fuel_type],
    ["Vites", listing.transmission],
  ];

  return (
    <main className="wrap" style={{ padding: "24px 16px", color: "#fff" }}>
      <nav aria-label="Konum" style={{ fontSize: 13, color: "#94a3b8", marginBottom: 16 }}>
        <a href="/" style={{ color: "#60a5fa" }}>Ana Sayfa</a> / {listing.category} / {listing.brand} / {listing.model}
      </nav>

      <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ position: "relative", aspectRatio: "16 / 10", background: "#020617", borderRadius: 16, overflow: "hidden", border: "1px solid #1e293b" }}>
            {media[active] ? (
              <img
                src={media[active].url}
                alt={title}
                fetchPriority="high"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "#64748b" }}>
                Fotoğraf Mevcut Değil
              </div>
            )}
            {media.length > 1 && (
              <span style={{ position: "absolute", right: 12, bottom: 12, background: "rgba(0,0,0,0.7)", padding: "4px 10px", borderRadius: 8, fontSize: 12 }}>
                {active + 1} / {media.length}
              </span>
            )}
          </div>

          {media.length > 1 && (
            <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 6 }}>
              {media.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  aria-label={`Fotoğraf ${i + 1}`}
                  onClick={() => setActive(i)}
                  style={{
                    width: 96, height: 64, flexShrink: 0, padding: 0, borderRadius: 10, overflow: "hidden", cursor: "pointer",
                    border: i === active ? "2px solid #3b82f6" : "2px solid #1e293b",
                    opacity: i === active ? 1 : 0.6,
                  }}
                >
                  <img src={m.url} alt={`${listing.brand} ${listing.model} önizleme ${i + 1}`} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </button>
              ))}
            </div>
          )}

          <section style={box}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>Araç Teknik Özellikleri</h2>
            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))" }}>
              {specs.map(([label, value]) => (
                <div key={label} style={cell}>
                  <span style={{ display: "block", fontSize: 12, color: "#94a3b8" }}>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside style={{ ...box, alignSelf: "start" }}>
          <span style={{ fontSize: 12, color: "#94a3b8" }}>{listing.category} · {listing.city}</span>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: "4px 0 16px" }}>{title}</h1>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#60a5fa", paddingBottom: 18, borderBottom: "1px solid #1e293b" }}>
            {Number(listing.price).toLocaleString("tr-TR")} {listing.currency === "EUR" ? "€" : "₺"}
          </div>

          <div style={{ ...cell, margin: "18px 0 14px" }}>
            {listing.organizations ? (
              <>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>
                  Kurumsal Satıcı {verified && <b style={{ color: "#34d399" }}>· ✓ Onaylı Galeri</b>}
                </span>
                <strong style={{ display: "block", fontSize: 16 }}>{listing.organizations.name}</strong>
                {listing.organizations.trade_license_no && (
                  <span style={{ fontSize: 12, color: "#94a3b8" }}>Yetki Belge No: {listing.organizations.trade_license_no}</span>
                )}
              </>
            ) : (
              <>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>Bireysel Satıcı</span>
                <strong style={{ display: "block", fontSize: 16 }}>{listing.profiles?.full_name || "Doğrulanmış Üye"}</strong>
                {listing.profiles?.is_identity_verified && (
                  <span style={{ fontSize: 12, color: "#34d399" }}>✓ Kimlik Doğrulanmış</span>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={togglePhone}
            style={{ width: "100%", padding: "14px 16px", borderRadius: 12, background: "#059669", color: "#fff", fontWeight: 700, border: "none", cursor: "pointer" }}
          >
            {showPhone
              ? phoneLoading
                ? "Yükleniyor..."
                : phone || "Telefon bilgisi belirtilmemiş"
              : "Satıcı Telefonunu Göster"}
          </button>
        </aside>
      </div>
    </main>
  );
}
