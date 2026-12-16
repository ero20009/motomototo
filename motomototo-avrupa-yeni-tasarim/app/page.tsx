"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Search, MapPin, ChevronDown, Heart, SlidersHorizontal, ShieldCheck,
  CarFront, Menu, ArrowRight, BadgeCheck, Gauge, CalendarDays, Fuel,
  Plus, Bike, Truck, Caravan, Tractor, Grid2X2, Headphones, Globe2
} from "lucide-react";
import { AuthModal, PostModal } from "./Modals";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

const cars = [
  { id: 1, brand: "BMW", model: "320i M Sport", year: 2022, km: "42.500", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "2.485.000", image: "https://unsplash.com", tag: "Öne çıkan" },
  { id: 2, brand: "Mercedes-Benz", model: "C 200 AMG", year: 2021, km: "58.000", fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: "2.675.000", image: "https://unsplash.com", tag: "Yeni ilan" },
  { id: 3, brand: "Audi", model: "A4 2.0 TDI", year: 2020, km: "76.200", fuel: "Dizel", gear: "Otomatik", city: "İzmir", price: "1.895.000", image: "https://unsplash.com", tag: "Fiyatı düştü" },
  { id: 4, brand: "Volkswagen", model: "Tiguan Elegance", year: 2023, km: "19.800", fuel: "Benzin", gear: "Otomatik", city: "Bursa", price: "2.350.000", image: "https://unsplash.com", tag: "Yeni ilan" },
  { id: 5, brand: "Volvo", model: "XC60 B4", year: 2022, km: "35.000", fuel: "Dizel", gear: "Otomatik", city: "Antalya", price: "3.150.000", image: "https://unsplash.com", tag: "Kurumsal" },
  { id: 6, brand: "Toyota", model: "Corolla Hybrid", year: 2023, km: "12.400", fuel: "Hibrit", gear: "Otomatik", city: "Konya", price: "1.675.000", image: "https://unsplash.com", tag: "Öne çıkan" }
];

const brands = ["Tüm markalar", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Volvo", "Toyota"];
const categories = [
  { name: "Otomobil", detail: "12.450 ilan", icon: CarFront },
  { name: "Motosiklet", detail: "2.180 ilan", icon: Bike },
  { name: "Ticari araç", detail: "1.640 ilan", icon: Truck },
  { name: "Kamyon & çekici", detail: "860 ilan", icon: Truck },
  { name: "Karavan", detail: "420 ilan", icon: Caravan },
  { name: "Tarım traktörü", detail: "315 ilan", icon: Tractor },
  { name: "Diğer araçlar", detail: "750 ilan", icon: Grid2X2 }
];

export default function Home() {
  const [brand, setBrand] = useState("Tüm markalar");
  const [city, setCity] = useState("Tüm şehirler");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<any[]>([]);
  const [currency, setCurrency] = useState("TL");
  const [dbCars, setDbCars] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showPost, setShowPost] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    supabase.from("ilanlar").select("*").order("id", { ascending: false }).then(({ data }) => {
      if (data && data.length > 0) setDbCars(data);
    });
  }, []);

  const list = dbCars.length > 0 ? dbCars : cars;

  const filtered = useMemo(() => list.filter((car) =>
    (brand === "Tüm markalar" || car.brand === brand) &&
    (city === "Tüm şehirler" || car.city === city) &&
    (`${car.brand} ${car.model}`.toLowerCase().includes(query.toLowerCase()))
  ), [list, brand, city, query]);

  const toggleFav = (id: any) => setFavorites((old) =>
    old.includes(id) ? old.filter((item) => item !== id) : [...old, id]
  );

  const displayPrice = (price: string) => currency === "TL"
    ? `${price} ₺`
    : `€${Math.round(Number(String(price).replaceAll(".", "")) / 35).toLocaleString("tr-TR")}`;

  return (
    <main>
      <div className="topline">
        <div className="wrap topline-inner">
          <span>Türkiye ve Avrupa'da araç alım satımının yeni adresi</span>
          <div><a href="#guven">Güvenli alışveriş</a><a href="#yardim">Yardım merkezi</a><span><Globe2 size={13}/> TR <ChevronDown size={12}/></span></div>
        </div>
      </div>

      <header className="header">
        <div className="wrap nav">
          <a className="logo" href="#" aria-label="Motomototo ana sayfa">
            <span className="logo-mark">M</span><span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span>
          </a>
          <nav><a className="active" href="#">Ana sayfa</a><a href="#ilanlar">Tüm ilanlar</a><a href="#kategoriler">Kategoriler</a><a href="#kurumsal">Kurumsal</a><a href="#yardim">İletişim</a></nav>
          <div className="nav-actions">
            {user ? (
              <button className="login" onClick={() => { supabase.auth.signOut(); setUser(null); }}>Çıkış ({user.email?.split("@")[0]})</button>
            ) : (
              <button className="login" onClick={() => setShowAuth(true)}>Giriş yap</button>
            )}
            <button className="sell" onClick={() => setShowPost(true)}><Plus size={17}/> İlan ver</button>
            <button className="mobile-menu" aria-label="Menü"><Menu/></button>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span/> MOTOMOTOTO'YA HOŞ GELDİNİZ</div>
            <h1>Araç alım satımında<br/><em>güvenilir adres.</em></h1>
            <p>Hayalinizdeki aracı kolayca bulun. Türkiye ve Avrupa'dan binlerce ilanı keşfedin, karşılaştırın ve güvenle iletişime geçin.</p>
            <div className="hero-points"><span><ShieldCheck size={16}/> Güvenli alışveriş</span><span><BadgeCheck size={16}/> Kolay ilan yönetimi</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-glow"/>
            <img src="https://unsplash.com" alt="Premium BMW otomobil"/>
            <div className="hero-stamp"><b>DOĞRU ARAÇ</b><span>DOĞRU YERDE</span></div>
          </div>
        </div>
      </section>

      <div className="wrap search-wrap" id="arama">
        <div className="search-panel">
          <div className="search-heading"><div><b>Aracınızı hemen bulun</b><span>Size en uygun ilanları listeleyin</span></div><span className="search-type"><CarFront size={17}/> Otomobil</span></div>
          <div className="search-fields">
            <label className="field"><span>MARKA</span><select value={brand} onChange={(e) => setBrand(e.target.value)}>{brands.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="field"><span>MODEL / ANAHTAR KELİME</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Örn. 320i, Corolla..."/></label>
            <label className="field"><span>ŞEHİR</span><select value={city} onChange={(e) => setCity(e.target.value)}>{["Tüm şehirler", "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <button className="search-btn" onClick={() => document.getElementById("ilanlar")?.scrollIntoView({ behavior: "smooth" })}><Search size={18}/> Ara</button>
          </div>
          <div className="search-bottom"><span><SlidersHorizontal size={14}/> Marka, model ve konuma göre arayın</span><span><b>{filtered.length}</b> ilan listeleniyor</span></div>
        </div>
      </div>

      <section className="wrap categories" id="kategoriler">
        <div className="section-mini-head"><div><span className="eyebrow dark">ARADIĞINIZ HER ARAÇ</span><h2>Kategorileri <em>keşfedin</em></h2></div><a className="all-link" href="#ilanlar">Tüm kategoriler <ArrowRight size={16}/></a></div>
        <div className="category-grid">{categories.map(({ name, detail, icon: Icon }) => <a className="category-card" href="#ilanlar" key={name}><span className="category-icon"><Icon size={22}/></span><b>{name}</b><small>{detail}</small></a>)}</div>
      </section>

      <section className="wrap trust-row" id="guven">
        <div><span className="trust-icon"><ShieldCheck/></span><span><b>Güvenli alışveriş</b><small>Şeffaf ilan deneyimi</small></span></div>
        <div><span className="trust-icon"><Search/></span><span><b>Hızlı ve kolay</b><small>Aradığınız araca kolay ulaşın</small></span></div>
        <div><span className="trust-icon"><Headphones/></span><span><b>7/24 destek</b><small>Her zaman yanınızdayız</small></span></div>
        <div><span className="trust-icon"><Globe2/></span><span><b>Türkiye ve Avrupa</b><small>Geniş ilan ağı</small></span></div>
      </section>

      <section className="wrap listings" id="ilanlar">
        <div className="section-head"><div><span className="eyebrow dark">SİZİN İÇİN SEÇTİKLERİMİZ</span><h2>Öne çıkan <em>ilanlar</em></h2><p>Özenle seçilmiş araç ilanlarını keşfedin.</p></div><a className="all-link" href="#ilanlar">Tüm ilanları gör <ArrowRight size={16}/></a></div>
        <div className="listing-tools"><span>{filtered.length} ilan listeleniyor</span><div><button className="currency" onClick={() => setCurrency(currency === "TL" ? "EUR" : "TL")}>{currency} <ChevronDown size={14}/></button><button className="filter" onClick={() => document.getElementById("arama")?.scrollIntoView({ behavior: "smooth" })}><SlidersHorizontal size={15}/> Filtrele</button></div></div>
        <div className="listing-layout">
          <div className="car-grid">{filtered.map((car) => <article className="car-card" key={car.id}>



