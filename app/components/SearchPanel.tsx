"use client";

import { CarFront, Search, SlidersHorizontal } from "lucide-react";
import { BRANDS, CITIES } from "../data/cars";
import { useExplorer } from "./ExplorerProvider";

export default function SearchPanel() {
  const { brand, setBrand, city, setCity, query, setQuery, filtered } = useExplorer();

  const goToListings = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("ilanlar")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="search-panel">
      <div className="search-tabs">
        <span className="selected"><CarFront size={17} aria-hidden /> Otomobil</span>
        <span><span className="tab-dot" /> Ticari</span>
        <span><span className="tab-dot" /> SUV &amp; 4x4</span>
        <span><span className="tab-dot" /> Motosiklet</span>
      </div>

      <div className="search-fields" role="search">
        <label className="field">
          <span>MARKA</span>
          <select value={brand} onChange={(e) => setBrand(e.target.value)}>
            {BRANDS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label className="field">
          <span>MODEL / ANAHTAR KELİME</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Örn. 320i, Corolla"
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>ŞEHİR</span>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <button type="button" className="search-btn" onClick={goToListings}>
          <Search size={19} aria-hidden /> İlanları listele
        </button>
      </div>

      <div className="search-bottom">
        <span><SlidersHorizontal size={14} aria-hidden /> Detaylı arama yakında</span>
        <span aria-live="polite">Toplam <b>{filtered.length}</b> örnek ilan listeleniyor</span>
      </div>
    </div>
  );
}
