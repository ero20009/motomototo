"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, CalendarDays, ChevronDown, Fuel, Gauge, Heart, MapPin, SlidersHorizontal } from "lucide-react";
import type { Car } from "../data/cars";
import { useExplorer } from "./ExplorerProvider";

// Yaklaşık kur. Sabit bir değerdir; gerçek kuru buraya yazın ya da bir kur servisine bağlayın.
const EUR_RATE = 35;

const nf = new Intl.NumberFormat("tr-TR");

function formatPrice(price: number, currency: "TL" | "EUR") {
  return currency === "TL"
    ? `${nf.format(price)} ₺`
    : `≈ €${nf.format(Math.round(price / EUR_RATE))}`;
}

function CarCard({
  car, currency, saved, onToggle,
}: { car: Car; currency: "TL" | "EUR"; saved: boolean; onToggle: () => void }) {
  const name = `${car.brand} ${car.model}`;
  return (
    <article className="car-card">
      <div className="car-image">
        <Image
          src={car.image}
          alt={`${name}, ${car.year} model`}
          width={800}
          height={600}
          sizes="(min-width: 1100px) 380px, (min-width: 700px) 50vw, 100vw"
        />
        <span className="car-tag">{car.tag}</span>
        <button
          type="button"
          className={`fav ${saved ? "saved" : ""}`}
          onClick={onToggle}
          aria-pressed={saved}
          aria-label={saved ? `${name} favorilerden çıkar` : `${name} favorilere ekle`}
        >
          <Heart size={18} fill={saved ? "currentColor" : "none"} aria-hidden />
        </button>
      </div>
      <div className="car-info">
        <div className="car-brand">{car.brand}</div>
        <h3>{car.model}</h3>
        <div className="specs">
          <span><CalendarDays size={14} aria-hidden />{car.year}</span>
          <span><Gauge size={14} aria-hidden />{nf.format(car.km)} km</span>
        </div>
        <div className="specs second">
          <span><Fuel size={14} aria-hidden />{car.fuel}</span>
          <span><MapPin size={14} aria-hidden />{car.city}</span>
        </div>
        <div className="car-foot">
          <b>{formatPrice(car.price, currency)}</b>
          <span>{car.gear}</span>
        </div>
      </div>
    </article>
  );
}

export default function Listings() {
  const { filtered } = useExplorer();
  const [favorites, setFavorites] = useState<number[]>([]);
  const [currency, setCurrency] = useState<"TL" | "EUR">("TL");

  const toggleFav = (id: number) =>
    setFavorites((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));

  return (
    <section className="wrap listings" id="ilanlar" aria-labelledby="ilanlar-baslik">
      <div className="section-head">
        <div>
          <div className="eyebrow dark">SEÇİLİ İLANLAR</div>
          <h2 id="ilanlar-baslik">Öne çıkan <em>ilanlar</em></h2>
          <p>Güncel ve özenle seçilmiş araç ilanları.</p>
        </div>
        <a className="all-link" href="#ilanlar">Tüm ilanları görüntüle <ArrowRight size={16} aria-hidden /></a>
      </div>

      <div className="listing-tools">
        <span aria-live="polite">{filtered.length} ilan listeleniyor</span>
        <div>
          <button
            type="button"
            className="currency"
            onClick={() => setCurrency(currency === "TL" ? "EUR" : "TL")}
            aria-label={`Para birimi: ${currency}. Değiştirmek için tıklayın`}
          >
            {currency} <ChevronDown size={14} aria-hidden />
          </button>
          <button type="button" className="filter"><SlidersHorizontal size={15} aria-hidden /> Filtrele</button>
        </div>
      </div>

      <div className="car-grid">
        {filtered.map((car) => (
          <CarCard
            key={car.id}
            car={car}
            currency={currency}
            saved={favorites.includes(car.id)}
            onToggle={() => toggleFav(car.id)}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty">Aramanızla eşleşen ilan bulunamadı. Lütfen filtreleri değiştirerek tekrar deneyin.</div>
      )}

      <div className="disclaimer">
        Not: Bu bölümdeki ilanlar örnek amaçlıdır. Canlı ilanlar yayına alındığında burada listelenecektir.
      </div>
    </section>
  );
}
