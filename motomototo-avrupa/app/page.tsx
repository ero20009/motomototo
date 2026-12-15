'use client';

import { useMemo, useState } from "react";
import { Search, MapPin, ChevronDown, Heart, SlidersHorizontal, ShieldCheck, CarFront, Menu, ArrowRight, BadgeCheck, Gauge, CalendarDays, Fuel, Plus } from "lucide-react";

const cars = [
  { id: 1, brand: "BMW", model: "320i M Sport", year: 2022, km: "42.500", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "2.485.000", image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=85", tag: "Öne çıkan" },
  { id: 2, brand: "Mercedes-Benz", model: "C 200 AMG", year: 2021, km: "58.000", fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: "2.675.000", image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=85", tag: "Yeni ilan" },
  { id: 3, brand: "Audi", model: "A4 2.0 TDI", year: 2020, km: "76.200", fuel: "Dizel", gear: "Otomatik", city: "İzmir", price: "1.895.000", image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1000&q=85", tag: "Fiyatı düştü" },
  { id: 4, brand: "Volkswagen", model: "Tiguan Elegance", year: 2023, km: "19.800", fuel: "Benzin", gear: "Otomatik", city: "Bursa", price: "2.350.000", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85", tag: "Yeni ilan" },
  { id: 5, brand: "Volvo", model: "XC60 B4", year: 2022, km: "35.000", fuel: "Dizel", gear: "Otomatik", city: "Antalya", price: "3.150.000", image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1000&q=85", tag: "Kurumsal" },
  { id: 6, brand: "Toyota", model: "Corolla Hybrid", year: 2023, km: "12.400", fuel: "Hibrit", gear: "Otomatik", city: "Konya", price: "1.675.000", image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85", tag: "Öne çıkan" },
];

const brands = ["Tüm markalar", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Volvo", "Toyota"];

export default function Home() {
  const [brand, setBrand] = useState("Tüm markalar");
  const [city, setCity] = useState("Tüm şehirler");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [currency, setCurrency] = useState("TL");
  const filtered = useMemo(() => cars.filter(c =>
    (brand === "Tüm markalar" || c.brand === brand) &&
    (city === "Tüm şehirler" || c.city === city) &&
    (`${c.brand} ${c.model}`.toLowerCase().includes(query.toLowerCase()))
  ), [brand, city, query]);
  const toggleFav = (id: number) => setFavorites(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);

  return (
    <main>
      <div className="topline"><div className="wrap topline-inner"><span>Türkiye'nin otomobil pazaryeri</span><div><a href="#guven">Güvenli alışveriş</a><a href="#yardim">Yardım</a><span>TR <ChevronDown size={12}/></span></div></div></div>
      <header className="header"><div className="wrap nav">
        <a className="logo" href="#"><span className="logo-mark">M</span><span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span></a>
        <nav><a className="active" href="#">Araç bul</a><a href="#ilanlar">Vitrin ilanları</a><a href="#kurumsal">Kurumsal</a><a href="#guven">Nasıl çalışır?</a></nav>
        <div className="nav-actions"><button className="login">Giriş yap</button><a className="sell" href="#ilanver"><Plus size={17}/> Ücretsiz ilan ver</a><button className="mobile-menu" aria-label="Menü"><Menu/></button></div>
      </div></header>

      <section className="hero">
        <div className="hero-bg"/>
        <div className="wrap hero-content">
          <div className="eyebrow"><span/> YENİ NESİL ARAÇ PAZARYERİ</div>
          <h1>Doğru araç,<br/><em>doğru yerde.</em></h1>
          <p>Aradığınız otomobili kolayca bulun. Binlerce ilanı keşfedin, karşılaştırın ve satıcılarla güvenle iletişime geçin.</p>
          <div className="hero-note"><ShieldCheck size={17}/> Şeffaf ilanlar. Kolay arama. Güvenli iletişim.</div>
        </div>
        <div className="wrap search-wrap">
          <div className="search-panel">
            <div className="search-tabs"><span className="selected"><CarFront size={17}/> Otomobil</span><span><span className="tab-dot"/> Ticari</span><span><span className="tab-dot"/> SUV & 4x4</span><span><span className="tab-dot"/> Motosiklet</span></div>
            <div className="search-fields">
              <label className="field"><span>MARKA</span><select value={brand} onChange={e=>setBrand(e.target.value)}>{brands.map(b=><option key={b}>{b}</option>)}</select></label>
              <label className="field"><span>MODEL / ANAHTAR KELİME</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Örn. 320i, Corolla..."/></label>
              <label className="field"><span>ŞEHİR</span><select value={city} onChange={e=>setCity(e.target.value)}>{["Tüm şehirler","İstanbul","Ankara","İzmir","Bursa","Antalya","Konya"].map(c=><option key={c}>{c}</option>)}</select></label>
              <button className="search-btn" onClick={()=>document.getElementById("ilanlar")?.scrollIntoView({behavior:"smooth"})}><Search size={19}/> Araçları bul</button>
            </div>
            <div className="search-bottom"><span><SlidersHorizontal size={14}/> Detaylı arama yakında</span><span>Toplam <b>{filtered.length}</b> örnek ilan gösteriliyor</span></div>
          </div>
        </div>
      </section>

      <section className="wrap trust-row" id="guven">
        <div><span className="trust-icon"><ShieldCheck/></span><span><b>Güven odaklı</b><small>Şeffaf ilan deneyimi</small></span></div>
        <div><span className="trust-icon"><Search/></span><span><b>Kolay keşif</b><small>Aradığınız araca hızlı ulaşın</small></span></div>
        <div><span className="trust-icon"><BadgeCheck/></span><span><b>Kurumsal vitrin</b><small>Profesyonel satıcı alanı</small></span></div>
        <div><span className="trust-icon"><Heart/></span><span><b>Favorileriniz</b><small>Beğendiklerinizi kaydedin</small></span></div>
      </section>

      <section className="wrap listings" id="ilanlar">
        <div className="section-head"><div><div className="eyebrow dark">SİZİN İÇİN SEÇTİKLERİMİZ</div><h2>Öne çıkan <em>ilanlar</em></h2><p>Özenle seçilmiş güncel araç ilanlarını keşfedin.</p></div><a className="all-link" href="#ilanlar">Tüm ilanları gör <ArrowRight size={16}/></a></div>
        <div className="listing-tools"><span>{filtered.length} ilan listeleniyor</span><div><button className="currency" onClick={()=>setCurrency(currency==="TL"?"EUR":"TL")}>{currency} <ChevronDown size={14}/></button><button className="filter"><SlidersHorizontal size={15}/> Filtrele</button></div></div>
        <div className="car-grid">{filtered.map(car=><article className="car-card" key={car.id}>
          <div className="car-image"><img src={car.image} alt={`${car.brand} ${car.model}`}/><span className="car-tag">{car.tag}</span><button className={`fav ${favorites.includes(car.id)?"saved":""}`} onClick={()=>toggleFav(car.id)} aria-label="Favorilere ekle"><Heart size={18} fill={favorites.includes(car.id)?"currentColor":"none"}/></button></div>
          <div className="car-info"><div className="car-brand">{car.brand}</div><h3>{car.model}</h3><div className="specs"><span><CalendarDays size={14}/>{car.year}</span><span><Gauge size={14}/>{car.km} km</span></div><div className="specs second"><span><Fuel size={14}/>{car.fuel}</span><span><MapPin size={14}/>{car.city}</span></div><div className="car-foot"><b>{currency==="TL"?`${car.price} ₺`:`€${Math.round(Number(car.price.replaceAll(".",""))/35).toLocaleString("tr-TR")}`}</b><span>{car.gear}</span></div></div>
        </article>)}</div>
        {filtered.length===0 && <div className="empty">Aramanızla eşleşen örnek ilan bulunamadı. Filtreleri değiştirebilirsiniz.</div>}
        <div className="disclaimer">Not: Bu ekrandaki araçlar tasarım örneğidir; gerçek satılık ilan değildir. Canlı ilan sistemi bağlandığında veritabanındaki ilanlar gösterilecektir.</div>
      </section>

      <section className="dealer" id="kurumsal"><div className="wrap dealer-inner"><div><div className="eyebrow">MOTOMOTOTO KURUMSAL</div><h2>İşinizi büyüten<br/><em>dijital vitrin.</em></h2><p>Otomotiv profesyonelleri için markanızı öne çıkaran, ilanlarınızı daha görünür kılan kurumsal çözümler.</p><a href="#ilanver" className="dealer-link">Kurumsal çözümleri keşfedin <ArrowRight size={16}/></a></div><div className="dealer-art"><div className="dealer-stat"><strong>360°</strong><span>Kurumsal görünürlük</span></div><div className="dealer-car"><img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1100&q=85" alt="Premium otomobil"/></div></div></div></section>

      <footer id="yardim"><div className="wrap footer-main"><div className="footer-brand"><a className="logo light" href="#"><span className="logo-mark">M</span><span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span></a><p>Türkiye'nin yeni nesil otomobil pazaryeri.</p></div><div><b>Keşfet</b><a href="#ilanlar">Otomobil ilanları</a><a href="#ilanlar">SUV & 4x4</a><a href="#ilanlar">Ticari araçlar</a></div><div><b>Motomototo</b><a href="#kurumsal">Hakkımızda</a><a href="#guven">Güvenli alışveriş</a><a href="#yardim">İletişim</a></div><div><b>Satıcılar</b><a href="#ilanver">Ücretsiz ilan ver</a><a href="#kurumsal">Kurumsal üyelik</a><a href="#yardim">Yardım merkezi</a></div></div><div className="wrap footer-bottom"><span>© 2026 Motomototo. Tüm hakları saklıdır.</span><span>Türkiye · TL / EUR</span></div></footer>
      <div id="ilanver" className="floating-note"><span><Plus size={16}/></span> İlan verme özelliği, üyelik ve veritabanı bağlantısı tamamlandığında etkinleştirilecek.</div>
    </main>
  );
}
