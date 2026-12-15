"use client";

import { useMemo, useState } from "react";

type Listing = {
  id: number; title: string; year: number; km: number; price: number;
  city: string; fuel: string; transmission: string; category: string;
  image: string; tag?: string;
};

const listings: Listing[] = [
  { id: 1, title: "BMW 320i M Sport", year: 2021, km: 48500, price: 2190000, city: "İstanbul", fuel: "Benzin", transmission: "Otomatik", category: "Otomobil", image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=85", tag: "Öne çıkan" },
  { id: 2, title: "Mercedes-Benz C 200", year: 2020, km: 62000, price: 1985000, city: "Ankara", fuel: "Benzin", transmission: "Otomatik", category: "Otomobil", image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=85" },
  { id: 3, title: "Volkswagen Golf 1.5 TSI", year: 2022, km: 31500, price: 1475000, city: "İzmir", fuel: "Benzin", transmission: "Otomatik", category: "Otomobil", image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1000&q=85", tag: "Yeni ilan" },
  { id: 4, title: "Toyota Corolla Hybrid", year: 2023, km: 18500, price: 1725000, city: "Bursa", fuel: "Hibrit", transmission: "Otomatik", category: "Otomobil", image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85" },
  { id: 5, title: "Honda CB 650R", year: 2022, km: 9200, price: 465000, city: "Antalya", fuel: "Benzin", transmission: "Manuel", category: "Motosiklet", image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=85" },
  { id: 6, title: "Ford Transit Custom", year: 2021, km: 78000, price: 1125000, city: "Konya", fuel: "Dizel", transmission: "Manuel", category: "Ticari", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85" },
];

const categories = ["Tümü", "Otomobil", "Motosiklet", "Ticari", "Karavan"];
const formatPrice = (price: number, currency: "TRY" | "EUR") =>
  new Intl.NumberFormat(currency === "TRY" ? "tr-TR" : "de-DE", {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(currency === "TRY" ? price : price / 35);

export default function Marketplace() {
  const [currency, setCurrency] = useState<"TRY" | "EUR">("TRY");
  const [category, setCategory] = useState("Tümü");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("Tüm şehirler");
  const [sort, setSort] = useState("recommended");
  const [showForm, setShowForm] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const filtered = useMemo(() => {
    const result = listings.filter((item) =>
      (category === "Tümü" || item.category === category) &&
      (city === "Tüm şehirler" || item.city === city) &&
      item.title.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr"))
    );
    if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") result.sort((a, b) => b.price - a.price);
    if (sort === "year-desc") result.sort((a, b) => b.year - a.year);
    return result;
  }, [category, city, query, sort]);

  return <main>
    <div className="topbar"><div className="wrap topbarInner"><span>Türkiye'nin araç ilan pazaryeri</span><div className="topLinks"><a href="#how">Nasıl çalışır?</a><a href="#help">Yardım</a><button className="currency" onClick={() => setCurrency(currency === "TRY" ? "EUR" : "TRY")}>{currency === "TRY" ? "₺ TL" : "€ EUR"} <span>⌄</span></button></div></div></div>
    <header className="header"><div className="wrap headerInner"><a className="logo" href="#"><span className="logoMark">m</span> moto<span>moto</span>to</a><nav><a href="#listings">Vasıta ilanları</a><a href="#how">Nasıl çalışır?</a></nav><div className="headerActions"><button className="login" onClick={() => alert("Üyelik sistemi sonraki geliştirme aşamasında eklenecek.")}>Giriş yap</button><button className="primary small" onClick={() => setShowForm(true)}>＋ Ücretsiz ilan ver</button></div></div></header>
    <section className="hero"><div className="wrap heroContent"><div className="eyebrow"><span></span> YENİ NESİL ARAÇ PAZARYERİ</div><h1>Aradığın araç,<br/><em>doğru yerde.</em></h1><p>Binlerce ilanı keşfet. Hayalindeki aracı kolayca bul veya<br className="desktop"/> aracını güvenle satışa çıkar.</p>
      <div className="searchPanel"><div className="searchTop"><strong>Hayalindeki aracı bul</strong><span>Hızlı arama</span></div><div className="searchFields"><label className="queryField"><span>MARKA VEYA MODEL</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Örn. BMW, Golf, Corolla"/></label><label><span>KATEGORİ</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label><span>ŞEHİR</span><select value={city} onChange={e => setCity(e.target.value)}>{["Tüm şehirler","İstanbul","Ankara","İzmir","Bursa","Antalya","Konya"].map(c => <option key={c}>{c}</option>)}</select></label><button className="primary searchButton" onClick={() => document.getElementById("listings")?.scrollIntoView({behavior:"smooth"})}>İlanları keşfet <b>→</b></button></div></div>
      <div className="heroStats"><div><b>12.500+</b><span>Aktif ilan hedefi</span></div><i></i><div><b>81 il</b><span>Türkiye genelinde</span></div><i></i><div><b>7/24</b><span>Kolay erişim</span></div></div>
    </div><div className="heroGlow"></div></section>
    <section className="wrap categories"><div className="sectionIntro"><div><div className="eyebrow dark">KATEGORİLER</div><h2>Her ihtiyaca uygun <em>araç.</em></h2></div><a href="#listings" className="textLink">Tüm ilanları gör →</a></div><div className="categoryGrid">{[{name:"Otomobil",sub:"Binek araçlar",icon:"🚘",count:"Otomobil ilanları"},{name:"Motosiklet",sub:"İki teker özgürlük",icon:"🏍️",count:"Motosiklet ilanları"},{name:"Ticari",sub:"İşinin gücü",icon:"🚐",count:"Ticari araç ilanları"},{name:"Karavan",sub:"Yol senin",icon:"🚙",count:"Karavan ilanları"}].map(x=><button key={x.name} className={`categoryCard ${category===x.name?"selected":""}`} onClick={()=>{setCategory(category===x.name?"Tümü":x.name);document.getElementById("listings")?.scrollIntoView({behavior:"smooth"})}}><span className="catIcon">{x.icon}</span><b>{x.name}</b><small>{x.sub}</small><span className="catArrow">↗</span></button>)}</div></section>
    <section className="listingsSection" id="listings"><div className="wrap"><div className="sectionIntro"><div><div className="eyebrow dark">SENİN İÇİN SEÇTİK</div><h2>Öne çıkan <em>ilanlar.</em></h2><p className="muted">Örnek ilanları incele. Gerçek ilanlar için veritabanı bağlantısı gereklidir.</p></div><div className="listingTools"><span>{filtered.length} ilan gösteriliyor</span><select aria-label="Sıralama" value={sort} onChange={e => setSort(e.target.value)}><option value="recommended">Önerilen sıralama</option><option value="price-asc">Fiyat: artan</option><option value="price-desc">Fiyat: azalan</option><option value="year-desc">Model yılı: yeni</option></select></div></div>
      {filtered.length ? <div className="listingGrid">{filtered.map(item=><article className="listingCard" key={item.id}><div className="photo"><img src={item.image} alt={item.title}/>{item.tag&&<span className="tag">{item.tag}</span>}<button aria-label="Favorilere ekle" className={`heart ${favorites.includes(item.id)?"active":""}`} onClick={()=>setFavorites(favorites.includes(item.id)?favorites.filter(x=>x!==item.id):[...favorites,item.id])}>{favorites.includes(item.id)?"♥":"♡"}</button></div><div className="listingBody"><div className="listingMeta">{item.year} <span>•</span> {item.km.toLocaleString("tr-TR")} km <span>•</span> {item.city}</div><h3>{item.title}</h3><div className="specs"><span>⛽ {item.fuel}</span><span>⚙ {item.transmission}</span></div><div className="priceRow"><b>{formatPrice(item.price,currency)}</b><button onClick={()=>alert("İlan detay sayfası sonraki geliştirme aşamasında eklenecek.")}>İncele ↗</button></div></div></article>)}</div> : <div className="empty">Bu aramada ilan bulunamadı. Filtreleri değiştirmeyi deneyin.</div>}
    </div></section>
    <section className="sellBanner"><div className="wrap sellInner"><div><div className="eyebrow">ARACINI SATMAK ARTIK KOLAY</div><h2>Aracın yeni sahibini<br/><em>Motomototo'da bulsun.</em></h2><p>İlanını oluştur, binlerce potansiyel alıcıya ulaş.</p></div><button className="lightButton" onClick={()=>setShowForm(true)}>Hemen ilan ver <b>→</b></button></div></section>
    <footer id="help"><div className="wrap footerInner"><a className="logo footerLogo" href="#"><span className="logoMark">m</span> moto<span>moto</span>to</a><p>Türkiye'nin yeni nesil araç ilan pazaryeri.</p><span>© 2026 Motomototo. Tüm hakları saklıdır.</span></div></footer>
    {showForm&&<div className="modalBackdrop" onClick={()=>setShowForm(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modalClose" onClick={()=>setShowForm(false)}>×</button><div className="eyebrow dark">MOTOMOTOTO</div><h2>İlan vermeye başla</h2><p>İlan yayınlama, üyelik ve fotoğraf yükleme özellikleri bir sonraki geliştirme aşamasında bağlanacak.</p><label>İlan başlığı<input placeholder="Örn. 2021 BMW 320i M Sport"/></label><label>İletişim e-postası<input type="email" placeholder="ornek@email.com"/></label><button className="primary" onClick={()=>alert("Bu demo sürümünde ilan kaydı henüz etkin değil.")}>Devam et</button></div></div>}
  </main>;
}
