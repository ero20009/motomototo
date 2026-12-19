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
  BadgeCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";

export interface ListingItem {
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
}

const CATEGORIES = [
  { name: "Tümü", icon: Grid2X2 },
  { name: "Otomobil", icon: CarFront },
  { name: "SUV & 4x4", icon: CarFront },
  { name: "Motosiklet", icon: Bike },
  { name: "Ticari Araç", icon: Truck },
  { name: "Karavan", icon: Caravan },
  { name: "Tarım traktörü", icon: Tractor },
];

export default function HomeClient({
  initialListings = [],
}: {
  initialListings?: ListingItem[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [searchText, setSearchText] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(
    null
  );

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const cities = useMemo(() => {
    const unique = new Set<string>();
    initialListings.forEach((item) => {
      if (item.city) unique.add(item.city);
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "tr"));
  }, [initialListings]);

  const filteredListings = useMemo(() => {
    return initialListings.filter((item) => {
      const matchCat =
        selectedCategory === "Tümü" ||
        item.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchCity = !selectedCity || item.city === selectedCity;
      const q = searchText.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.brand?.toLowerCase().includes(q) ||
        item.model?.toLowerCase().includes(q) ||
        item.city?.toLowerCase().includes(q) ||
        String(item.year).includes(q);
      return matchCat && matchCity && matchSearch;
    });
  }, [initialListings, selectedCategory, selectedCity, searchText]);

  const formatPrice = (val: string) => {
    const num = Number(val);
    if (Number.isNaN(num)) return val;
    return num.toLocaleString("tr-TR") + " ₺";
  };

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
          <span>Türkiye’nin yeni nesil araç ilan platformu</span>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <Link
              href="/guvenli-alisveris"
              style={{ color: "#94a3b8", textDecoration: "none" }}
            >
              Güvenli Alışveriş
            </Link>
            <Link
              href="/kurumsal-basvuru"
              style={{ color: "#94a3b8", textDecoration: "none" }}
            >
              Kurumsal Başvuru
            </Link>
          </div>
        </div>
      </div>

      {/* Header */}
      <header
        style={{
          background: "rgba(15, 23, 42, 0.92)",
          backdropFilter: "blur(10px)",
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
              <div style={{ fontWeight: 900, fontSize: "18px", letterSpacing: "0.5px" }}>
                MOTOMOTOTO
              </div>
              <div style={{ fontSize: "10px", color: "#94a3b8", letterSpacing: "1px" }}>
                ARAÇ PAZARYERİ
              </div>
            </div>
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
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

      {/* Hero & Arama */}
      <section
        style={{
          background:
            "linear-gradient(180deg, rgba(15,23,42,0.85) 0%, #0b1120 100%)",
          borderBottom: "1px solid #1e293b",
          padding: "48px 16px",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 12px",
              borderRadius: "999px",
              background: "rgba(239, 68, 68, 0.15)",
              color: "#fca5a5",
              fontSize: "12px",
              fontWeight: 700,
              marginBottom: "16px",
            }}
          >
            <ShieldCheck size={14} /> ŞEFFAF İLAN · KOLAY ARAMA · GÜVENLİ İLETİŞİM
          </div>
          <h1
            style={{
              fontSize: "clamp(28px, 5vw, 46px)",
              fontWeight: 900,
              lineHeight: 1.15,
              margin: "0 0 12px 0",
            }}
          >
            Doğru araç, <span style={{ color: "#ef4444" }}>doğru yerde.</span>
          </h1>
          <p
            style={{
              color: "#94a3b8",
              fontSize: "16px",
              maxWidth: "600px",
              margin: "0 0 28px 0",
            }}
          >
            Türkiye genelindeki otomobil, motosiklet, ticari araç ve karavan
            ilanlarını inceleyin, satıcılarla doğrudan iletişime geçin.
          </p>

          {/* Arama Kutusu */}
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
                background: "#1e293b",
                padding: "10px 14px",
                borderRadius: "10px",
              }}
            >
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Marka, model veya yıl ara..."
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#fff",
                  width: "100%",
                  fontSize: "14px",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "#1e293b",
                padding: "10px 14px",
                borderRadius: "10px",
              }}
            >
              <MapPin size={18} color="#94a3b8" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",


 

    

