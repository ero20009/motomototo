"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Heart,
  ShieldCheck,
  CarFront,
  Plus,
  Bike,
  Truck,
  Caravan,
  Tractor,
  Grid2X2,
  Building2,
  CheckCircle2,
} from "lucide-react";

type Listing = {
  id: string;
  user_id?: string;
  category: string;
  brand: string;
  model: string;
  year: number;
  km: string;
  unit: string;
  fuel: string;
  gear: string;
  city: string;
  price: string;
  image: string;
  isFeatured?: boolean;
  isCorporateVerified?: boolean;
  orgName?: string | null;
  orgSlug?: string | null;
};

const CATEGORIES = [
  { label: "Tümü", value: "ALL", icon: Grid2X2 },
  { label: "Otomobil", value: "Otomobil", icon: CarFront },
  { label: "SUV & Arazi", value: "SUV", icon: CarFront },
  { label: "Motosiklet", value: "Motosiklet", icon: Bike },
  { label: "Ticari", value: "Ticari", icon: Truck },
  { label: "Karavan", value: "Karavan", icon: Caravan },
  { label: "Traktör", value: "Tarım traktörü", icon: Tractor },
];

export default function HomeClient({
  initialListings = [],
}: {
  initialListings?: Listing[];
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedCity, setSelectedCity] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);

  const toggleFav = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const cities = useMemo(() => {
    const set = new Set<string>();
    initialListings.forEach((item) => {
      if (item.city) set.add(item.city);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "tr"));
  }, [initialListings]);

  const filtered = useMemo(() => {
    return initialListings.filter((item) => {
      const matchesCat =
        selectedCategory === "ALL" ||
        item.category?.toLowerCase().includes(selectedCategory.toLowerCase());
      const matchesCity = !selectedCity || item.city === selectedCity;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        `${item.brand} ${item.model} ${item.city} ${item.year}`
          .toLowerCase()
          .includes(q);
      return matchesCat && matchesCity && matchesQuery;
    });
  }, [initialListings, selectedCategory, selectedCity, query]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0b1120",
        color: "#f8fafc",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Üst Bilgi Bandı */}
      <div
        style={{
          background: "#060913",
          borderBottom: "1px solid #1e293b",
          fontSize: "12px",
          color: "#94a3b8",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "8px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <span>Türkiye’nin Yeni Nesil Araç İlan Platformu</span>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <Link
              href="/guvenli-alisveris"
              style={{ color: "#cbd5e1", textDecoration: "none" }}
            >
              Güvenli Alışveriş
            </Link>
            <Link
              href="/kurumsal-basvuru"
              style={{ color: "#cbd5e1", textDecoration: "none" }}
            >
              Kurumsal Başvuru
            </Link>
          </div>
        </div>
      </div>

      {/* Üst Menü (Header) */}
      <header
        style={{
          background: "#0f172a",
          borderBottom: "1px solid #1e293b",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "14px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              textDecoration: "none",
              color: "#fff",
            }}
          >
            <span
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                fontSize: "18px",
              }}
            >
              M
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: "18px", lineHeight: 1 }}>
                MOTOMOTOTO
              </div>
              <div
                style={{
                  fontSize: "10px",
                  color: "#94a3b8",
                  letterSpacing: "1px",
                }}
              >
                ARAÇ PAZARYERİ
              </div>
            </div>
          </Link>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <Link
              href="/giris"
              style={{
                padding: "9px 16px",
                borderRadius: "10px",
                border: "1px solid #334155",
                color: "#f8fafc",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              Giriş Yap
            </Link>
            <Link
              href="/ilan-ver"
              style={{
                padding: "9px 16px",
                borderRadius: "10px",
                background: "#ef4444",
                color: "#fff",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <Plus size={16} /> Ücretsiz İlan Ver
            </Link>
          </div>
        </div>
      </header>

      {/* Hero & Arama Alanı */}
      <section
        style={{
          background:
            "radial-gradient(circle at top right, #1e293b 0%, #0b1120 65%)",
          borderBottom: "1px solid #1e293b",
          padding: "48px 16px",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(239, 68, 68, 0.15)",
              color: "#fca5a5",
              padding: "6px 12px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: 700,
              marginBottom: "16px",
            }}
          >
            <ShieldCheck size={15} /> Şeffaf İlan · Doğrulanmış Satıcılar
          </div>

          <h1
            style={{
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 900,
              lineHeight: 1.15,
              marginBottom: "12px",
            }}
          >
            Hayalinizdeki aracı güvenle bulun.
          </h1>
          <p
            style={{
              color: "#94a3b8",
              fontSize: "16px",
              maxWidth: "600px",
              marginBottom: "28px",
            }}
          >
            Türkiye genelindeki bireysel ve kurumsal araç ilanlarını marka,
            model ve şehre göre saniyeler içinde filtreleyin.
          </p>

          {/* Arama Çubuğu */}
          <div
            style={{
              background: "#0f172a",
              border: "1px solid #1e293b",
              borderRadius: "16px",
              padding: "12px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "#0b1120",
                border: "1px solid #1e293b",
                borderRadius: "10px",
                padding: "0 12px",
              }}
            >
              <Search size={18} color="#64748b" />
              <input
                type="text"
                placeholder="Marka, model veya yıl ara..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#fff",
                  fontSize: "14px",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "#0b1120",
                border: "1px solid #1e293b",
                borderRadius: "10px",
                padding: "0 12px",
              }}
            >
              <MapPin size={18} color="#64748b" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#fff",
                  fontSize: "14px",
                }}
              >



 

    

