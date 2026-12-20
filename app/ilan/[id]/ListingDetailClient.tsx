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
  background: "#fff",
  border: "1px solid var(--line)",
  borderRadius: 12,
  padding: 24,
} as const;

const cell = {
  padding: 12,
  background: "var(--bg)",
  border: "1px solid var(--line)",
  borderRadius: 10,
} as const;

export default function ListingDetailClient({ listing, media }: Props) {
  const [active, setActive] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [phoneLoaded, setPhoneLoaded] = useState(false);
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [needLogin, setNeedLogin] = useState(false);

  const isHours = listing.category === "Tarım traktörü";
  const unit = isHours ? "saat" : "km";
  const verified = listing.organizations?.verification_status === "approved";
  const title = `${listing.year} ${listing.brand} ${listing.model}`;

  // Telefon yalnızca düğmeye basılınca ve yalnızca giriş yapmış kullanıcıya gelir.
  const togglePhone = async () => {
    if (showPhone) {
      setShowPhone(false);
      return;
    }
    setShowPhone(true);
    if (phoneLoaded) return;

    setPhoneLoading(true);
    setNeedLogin(false);
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
    );
    const { data: sess } = await supabase.auth.getSession();
    if (!sess.session) {
      setNeedLogin(true);
      setPhoneLoading(false);
      return;
    }
    const { data } = await supabase.rpc("get_listing_phone", {
      p_listing_id: listing.id,
    });
    setPhone((data as string | null) ?? null);
    setPhoneLoaded(true);
    setPhoneLoading(false);
  };

  const specs: [string, string][] = [
    ["Marka", listing.brand],
    ["Model", listing.model],
    ["Model yılı", String(listing.year)],
    [
      isHours ? "Çalışma saati" : "Kilometre",
      `${Number(listing.mileage).toLocaleString("tr-TR")} ${unit}`,
    ],
    ["Yakıt", listing.fuel_type],
    ["Vites", listing.transmission],
  ];

  return (
    <main className="wrap" style={{ padding: "28px 0 64px", color: "var(--ink)" }}>
      <nav
        aria-label="Konum"
        style={{ fontSize: 13, color: "var(--muted)", marginBottom: 18 }}
      >
        <a href="/" style={{ color: "var(--blue)", fontWeight: 600 }}>
          Ana sayfa
        </a>{" "}
        / {listing.category} / {listing.brand} / {listing.model}
      </nav>

      <div
        style={{
          display: "grid",
          gap: 24,
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          alignItems: "start",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              position: "relative",
              aspectRatio: "16 / 10",
              background: "#edf1f5",
              borderRadius: 12,
              overflow: "hidden",
              border: "1px solid var(--line)",
            }}
          >
            {media[active] ? (
              <img
                src={media[active].url}
                alt={title}
                fetchPriority="high"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <img
                src="/placeholder-car.svg"
                alt={title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
            {media.length > 1 && (
              <span
                style={{
                  position: "absolute",
                  right: 12,
                  bottom: 12,
                  background: "rgba(20,44,75,0.85)",
                  color: "#fff",
                  padding: "4px 10px",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              >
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
                    width: 96,
                    height: 64,
                    flexShrink: 0,
                    padding: 0,
                    borderRadius: 8,
                    overflow: "hidden",
                    cursor: "pointer",
                    background: "#fff",
                    border: i === active ? "2px solid var(--red)" : "2px solid var(--line)",
                    opacity: i === active ? 1 : 0.7,
                  }}
                >
                  <img
                    src={m.url}
                    alt={`${listing.brand} ${listing.model} önizleme ${i + 1}`}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </button>
              ))}
            </div>
          )}

          <section style={box}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 14px", color: "var(--navy)" }}>
              Araç bilgileri
            </h2>
            <div
              style={{
                display: "grid",
                gap: 12,
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              }}
            >
              {specs.map(([label, value]) => (
                <div key={label} style={cell}>
                  <span style={{ display: "block", fontSize: 12, color: "var(--muted)" }}>
                    {label}
                  </span>
                  <strong style={{ color: "var(--navy)" }}>{value}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside style={box}>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            {listing.category} · {listing.city}
          </span>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 800,
              margin: "4px 0 16px",
              color: "var(--navy)",
              letterSpacing: "-0.5px",
            }}
          >
            {title}
          </h1>
          <div
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: "var(--red)",
              paddingBottom: 18,
              borderBottom: "1px solid var(--line)",
            }}
          >
            {Number(listing.price).toLocaleString("tr-TR")}{" "}
            {listing.currency === "EUR" ? "€" : "₺"}
          </div>

          <div style={{ ...cell, margin: "18px 0 14px" }}>
            {listing.organizations ? (
              <>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>
                  Kurumsal satıcı{" "}
                  {verified && (
                    <b style={{ color: "#15803d" }}>· ✓ Onaylı galeri</b>
                  )}
                </span>
                <strong style={{ display: "block", fontSize: 16, color: "var(--navy)" }}>
                  {listing.organizations.name}
                </strong>
                {listing.organizations.trade_license_no && (
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>
                    Yetki belge no: {listing.organizations.trade_license_no}
                  </span>
                )}
              </>
            ) : (
              <>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>Bireysel satıcı</span>
                <strong style={{ display: "block", fontSize: 16, color: "var(--navy)" }}>
                  {listing.profiles?.full_name || "Üye"}
                </strong>
                {listing.profiles?.is_identity_verified && (
                  <span style={{ fontSize: 12, color: "#15803d" }}>✓ Kimlik doğrulanmış</span>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={togglePhone}
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: 8,
              background: "var(--red)",
              color: "#fff",
              fontWeight: 700,
              border: "none",
              cursor: "pointer",
            }}
          >
            {showPhone
              ? phoneLoading
                ? "Yükleniyor..."
                : needLogin
                ? "Telefonu görmek için giriş yapın"
                : phone || "Telefon bilgisi belirtilmemiş"
              : "Satıcı telefonunu göster"}
          </button>
          {showPhone && needLogin && (
            <a
              href="/giris"
              style={{
                display: "block",
                textAlign: "center",
                marginTop: 10,
                fontSize: 13,
                color: "var(--blue)",
                fontWeight: 700,
              }}
            >
              Giriş yap →
            </a>
          )}
        </aside>
      </div>
    </main>
  );
}
