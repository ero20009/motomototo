"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Calendar, Car, MapPin, Search } from "lucide-react";
import { MODELS_BY_BRAND } from "@/lib/carModels";
import { PROVINCES } from "@/lib/listings";
import "./HeroBanner.css";

/* Popüler markalar şeridi: tıklanınca o markanın ilanlarına gider. */
const POPULAR_BRANDS: { name: string; icon: ReactNode }[] = [
  {
    name: "BMW",
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14.4" fill="#fff" stroke="#14181f" strokeWidth="2.2" />
        <circle cx="16" cy="16" r="8.8" fill="#fff" stroke="#14181f" strokeWidth="1.7" />
        <path d="M16 7.2a8.8 8.8 0 0 1 8.8 8.8H16z" fill="#0a67b3" />
        <path d="M16 24.8a8.8 8.8 0 0 1-8.8-8.8H16z" fill="#0a67b3" />
      </svg>
    ),
  },
  {
    name: "Mercedes-Benz",
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14.4" fill="none" stroke="#1b222c" strokeWidth="2.2" />
        <path
          d="M16 16V2.6M16 16 5 22.9M16 16l11 6.9"
          fill="none"
          stroke="#1b222c"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: "Volkswagen",
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14.4" fill="none" stroke="#12325c" strokeWidth="2.2" />
        <path
          d="M7.6 8.6 12.3 19.8 16 11.2l3.7 8.6 4.7-11.2"
          fill="none"
          stroke="#12325c"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "Renault",
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M16 2.8 26.4 16 16 29.2 5.6 16z"
          fill="none"
          stroke="#16263d"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M16 9.2 21.2 16 16 22.8 10.8 16z"
          fill="none"
          stroke="#16263d"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "Fiat",
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="2.5" y="6.5" width="27" height="19" rx="6.5" fill="#DB3000" />
        <text
          x="16"
          y="19.7"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          letterSpacing="0.4"
          fill="#fff"
        >
          FIAT
        </text>
      </svg>
    ),
  },
];

/**
 * Ana sayfa hero banner'ı.
 * Showroom fotoğrafı arka plandadır; üstte marka yazısı ve tanıtım,
 * altta arama çubuğu ile popüler markalar şeridi vardır.
 * Arama formu mevcut ana sayfa filtresine gider: /?q=...&brand=...&yearMin=...#ilanlar
 */
export default function HeroBanner({
  brands = [],
  brand = "",
  model = "",
  listingModels = [],
}: {
  brands?: string[];
  brand?: string;
  model?: string;
  listingModels?: { brand: string; model: string }[];
}) {
  const [selectedBrand, setSelectedBrand] = useState(brand);
  const [selectedModel, setSelectedModel] = useState(model);
  const videoRef = useRef<HTMLVideoElement>(null);

  /* Video yalnızca hareket azaltma kapalıysa oynar; değilse poster (fotoğraf) görünür. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.play().catch(() => {});
  }, []);

  const modelOptions = useMemo(() => {
    if (!selectedBrand) return [];
    return Array.from(
      new Set([
        ...(MODELS_BY_BRAND[selectedBrand] ?? []),
        ...listingModels
          .filter((i) => i.brand === selectedBrand)
          .map((i) => i.model),
      ])
    )
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "tr"));
  }, [selectedBrand, listingModels]);

  return (
    <section className="motomoto-hero" aria-labelledby="hero-baslik">
      <video
        ref={videoRef}
        className="motomoto-photo motomoto-video"
        poster="/images/motomototo-showroom.webp"
        width={1920}
        height={822}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src="/videos/hero-banner.mp4" type="video/mp4" />
      </video>
      <div className="motomoto-overlay" aria-hidden="true" />

      <div className="motomoto-inner">
        <div className="motomoto-copy">
          <span className="motomoto-label">
            TÜRKİYE&apos;NİN ARAÇ PAZARYERİ
          </span>

          <h1 id="hero-baslik">
            Aradığın Araç
            <br />
            <span>Burada.</span>
          </h1>

          <p>
            Binlerce araç ilanını keşfet.
            <br />
            Hayalindeki araca kolayca ulaş.
          </p>
        </div>

        <form
          action="/#ilanlar"
          method="GET"
          className="motomoto-search"
          role="search"
          aria-label="Hızlı araç arama"
        >
          <div className="moto-field moto-keyword">
            <span className="moto-field-icon" aria-hidden="true">
              <Search size={21} />
            </span>
            <div className="moto-field-body">
              <label htmlFor="hb-q">Ne arıyorsun?</label>
              <input
                id="hb-q"
                type="search"
                name="q"
                placeholder="Marka, model veya ilan numarası"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="moto-field">
            <span className="moto-field-icon" aria-hidden="true">
              <Car size={21} />
            </span>
            <div className="moto-field-body">
              <label htmlFor="hb-brand">Marka</label>
              <select
                id="hb-brand"
                name="brand"
                value={selectedBrand}
                onChange={(e) => {
                  setSelectedBrand(e.target.value);
                  setSelectedModel("");
                }}
              >
                <option value="">Tüm markalar</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="moto-field">
            <span className="moto-field-icon" aria-hidden="true">
              <Car size={21} />
            </span>
            <div className="moto-field-body">
              <label htmlFor="hb-model">Model</label>
              <select
                id="hb-model"
                name="model"
                value={selectedModel}
                disabled={!selectedBrand}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                <option value="">
                  {selectedBrand ? "Tüm modeller" : "Önce marka seçin"}
                </option>
                {modelOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="moto-field">
            <span className="moto-field-icon" aria-hidden="true">
              <Calendar size={21} />
            </span>
            <div className="moto-field-body">
              <label htmlFor="hb-year">Model yılı</label>
              <select id="hb-year" name="year" defaultValue="">
                <option value="">Tüm yıllar</option>
                {Array.from({ length: 27 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="moto-field">
            <span className="moto-field-icon" aria-hidden="true">
              <MapPin size={21} />
            </span>
            <div className="moto-field-body">
              <label htmlFor="hb-city">Şehir</label>
              <select id="hb-city" name="province" defaultValue="">
                <option value="">Tüm şehirler</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="moto-field moto-range">
            <div className="moto-field-body">
              <label>Fiyat (₺)</label>
              <div className="moto-range-inputs">
                <input
                  type="number"
                  name="priceMin"
                  min={0}
                  inputMode="numeric"
                  placeholder="Min"
                  aria-label="Minimum fiyat"
                />
                <i aria-hidden="true">—</i>
                <input
                  type="number"
                  name="priceMax"
                  min={0}
                  inputMode="numeric"
                  placeholder="Maks"
                  aria-label="Maksimum fiyat"
                />
              </div>
            </div>
          </div>

          <button type="submit" className="moto-search-btn">
            <Search size={19} aria-hidden="true" /> Ara
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <nav className="motomoto-brands" aria-label="Popüler markalar">
          {POPULAR_BRANDS.map((brand) => (
            <a
              key={brand.name}
              href={`/?brand=${encodeURIComponent(brand.name)}#ilanlar`}
            >
              {brand.icon}
              <span>{brand.name}</span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
