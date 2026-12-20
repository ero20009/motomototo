
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight,
  Fuel, Gauge, Heart, MapPin, SlidersHorizontal
} from "lucide-react";
import type { Car } from "../data/cars";
import { useExplorer } from "./ExplorerProvider";

const EUR_RATE = 35;
const nf = new Intl.NumberFormat("tr-TR");

function formatPrice(price: number, currency: "TL" | "EUR") {
  return currency === "TL"
    ? `${nf.format(price)} ₺`
    : `≈ €${nf.format(Math.round(price / EUR_RATE))}`;
}

function CarCard({
  car, currency, saved, onToggle,
}: {
  car: Car; currency: "TL" | "EUR"; saved: boolean; onToggle: () => void;
}) {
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
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="car-info">
        <div className="car-brand">{car.brand}</div>
        <h3>{car.model}</h3>
        <div className="specs">
          <span><CalendarDays size={14} />{car.year}</span>
          <span><Gauge size={14} />{nf.format(car.km)} km</span>
        </div>
        <div className="specs second">
          <span><Fuel size={14} />{car.fuel}</span>
          <span><MapPin size={14} />{car.city}</span>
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
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (filtered.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % filtered.length);
    }, 1500);

    return () => window.clearInterval(timer);
  }, [filtered.length]);

  const toggleFav = (id: number) =>
    setFavorites((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id]
    );

  const activeCar = filtered.length
    ? filtered[activeIndex % filtered.length]
    : null;

  const changeSlide = (direction: number) => {
    if (!filtered.length) return;
    setActiveIndex((current) =>
      (current + direction + filtered.length) % filtered.length
    );
  };

  return (
    <section className="wrap listings" id="ilanlar" aria-labelledby="ilanlar-baslik">

      <div className="section-head">
        <div>
          <div className="eyebrow dark">SEÇİLİ İLANLAR</div>
          <h2 id="ilanlar-baslik">Öne çıkan <em>ilanlar</em></h2>
          <p>Güncel ve özenle seçilmiş araç ilanları.</p>
        </div>
        <a className="all-link" href="#ilanlar">
          Tüm ilanları görüntüle <ArrowRight size={16} />
        </a>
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
            {currency} <ChevronDown size={14} />
          </button>
          <button type="button" className="filter">
            <SlidersHorizontal size={15} /> Filtrele
          </button>
        </div>
      </div>

      {/* MOTOMOTOTO OTOMATİK ANA VİTRİN */}
      {activeCar && (
        <div className="showcase">
          <div className="showcase-image">
            <Image
              key={activeCar.id}
              src={activeCar.image}
              alt={`${activeCar.brand} ${activeCar.model}`}
              fill
              priority
              sizes="(max-width: 700px) 100vw, 1180px"
            />
            <div className="showcase-overlay" />

            <div className="showcase-label">
              <span className="showcase-dot" />
              MOTOMOTOTO ANA VİTRİN
            </div>

            <div className="showcase-content" key={activeCar.id}>
              <span className="showcase-tag">
                {activeCar.tag || "ÖNE ÇIKAN İLAN"}
              </span>

              <div className="showcase-brand">{activeCar.brand}</div>
              <h2>{activeCar.model}</h2>

              <div className="showcase-specs">
                <span><CalendarDays size={16} /> {activeCar.year}</span>
                <span><Gauge size={16} /> {nf.format(activeCar.km)} km</span>
                <span><MapPin size={16} /> {activeCar.city}</span>
              </div>

              <div className="showcase-bottom">
                <div>
                  <small>İLAN FİYATI</small>
                  <strong>{formatPrice(activeCar.price, currency)}</strong>
                </div>
                <a href="#ilanlar" className="showcase-link">
                  İlanları incele <ArrowRight size={17} />
                </a>
              </div>
            </div>

            {filtered.length > 1 && (
              <div className="showcase-controls">
                <button
                  type="button"
                  onClick={() => changeSlide(-1)}
                  aria-label="Önceki ilan"
                >
                  <ChevronLeft size={22} />
                </button>
                <span>{(activeIndex % filtered.length) + 1} / {filtered.length}</span>
                <button
                  type="button"
                  onClick={() => changeSlide(1)}
                  aria-label="Sonraki ilan"
                >
                  <ChevronRight size={22} />
                </button>
              </div>
            )}
          </div>

          {filtered.length > 1 && (
            <div className="showcase-progress" aria-hidden="true">
              {filtered.map((car, index) => (
                <span
                  key={car.id}
                  className={index === activeIndex % filtered.length ? "active" : ""}
                />
              ))}
            </div>
          )}
        </div>
      )}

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
        <div className="empty">
          Aramanızla eşleşen ilan bulunamadı. Lütfen filtreleri değiştirerek tekrar deneyin.
        </div>
      )}

      <div className="disclaimer">
        Not: Bu bölümdeki ilanlar örnek amaçlıdır. Canlı ilanlar yayına alındığında burada listelenecektir.
      </div>
    </section>
  );
}

