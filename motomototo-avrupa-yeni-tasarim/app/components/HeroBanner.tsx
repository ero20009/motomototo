"use client";

import { Check, Search } from "lucide-react";
import "./HeroBanner.css";

/**
 * Ana sayfa hero banner'ı.
 * Showroom fotoğrafı arka plandadır; yazı ve arama formu fotoğrafın üstünde durur.
 * Arama formu mevcut ana sayfa filtresine gider: /?q=...&brand=...&yearMin=...#ilanlar
 * Böylece gelişmiş arama paneli aynı parametreleri uygular.
 */
export default function HeroBanner({ brands = [] }: { brands?: string[] }) {
  return (
    <section className="motomoto-hero" aria-labelledby="hero-baslik">
      <img
        className="motomoto-photo"
        src="/images/motomototo-showroom.webp"
        alt=""
        aria-hidden="true"
        width={1493}
        height={640}
        fetchPriority="high"
      />
      <div className="motomoto-overlay" aria-hidden="true" />

      <div className="motomoto-inner">
        <div className="motomoto-copy">
          <span className="motomoto-label">
            TÜRKİYE&apos;NİN OTOMOBİL PAZARYERİ
          </span>

          <h1 id="hero-baslik">
            Aradığın Araç
            <br />
            <span>Burada.</span>
          </h1>

          <p>
            Binlerce araç ilanını keşfet.
            <br />
            Hayalindeki otomobile kolayca ulaş.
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
            <label htmlFor="hb-q">Ne arıyorsun?</label>
            <input
              id="hb-q"
              type="search"
              name="q"
              placeholder="Marka veya model ara"
              autoComplete="off"
            />
          </div>

          <div className="moto-field">
            <label htmlFor="hb-brand">Marka</label>
            <select id="hb-brand" name="brand" defaultValue="">
              <option value="">Tüm markalar</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          <div className="moto-field">
            <label htmlFor="hb-year">Model yılı</label>
            <select id="hb-year" name="yearMin" defaultValue="">
              <option value="">Tüm yıllar</option>
              {Array.from({ length: 27 }, (_, i) => 2026 - i).map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="moto-search-btn">
            <Search size={18} aria-hidden="true" /> Ara
          </button>
        </form>

        <div className="motomoto-trust">
          <span>
            <Check size={14} aria-hidden="true" /> Güvenilir ilanlar
          </span>
          <span>
            <Check size={14} aria-hidden="true" /> Kolay araç arama
          </span>
          <span>
            <Check size={14} aria-hidden="true" /> Türkiye genelinde
          </span>
        </div>
      </div>
    </section>
  );
}
