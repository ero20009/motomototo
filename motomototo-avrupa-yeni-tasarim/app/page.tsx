"use client";

import { useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

import { createClient } from "@supabase/supabase-js";
import {
  Search, MapPin, ChevronDown, Heart, SlidersHorizontal, ShieldCheck,
  CarFront, Menu, ArrowRight, BadgeCheck, Gauge, CalendarDays, Fuel,
  Plus, Bike, Truck, Caravan, Tractor, Grid2X2, Headphones, Globe2, X, LogOut, User
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

interface CarListing {
  id: number | string;
  brand: string;
  model: string;
  year: number;
  km: string;
  fuel: string;
  gear: string;
  city: string;
  price: string;
  image: string;
  tag?: string;
}

const sampleCars: CarListing[] = [
  { id: 1, brand: "BMW", model: "320i M Sport", year: 2022, km: "42.500", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "2.485.000", image: "https://unsplash.com", tag: "Öne çıkan" },
  { id: 2, brand: "Mercedes-Benz", model: "C 200 AMG", year: 2021, km: "58.000", fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: "2.675.000", image: "https://unsplash.com", tag: "Yeni ilan" },
  { id: 3, brand: "Audi", model: "A4 2.0 TDI", year: 2020, km: "76.200", fuel: "Dizel", gear: "Otomatik", city: "İzmir", price: "1.895.000", image: "https://unsplash.com", tag: "Fiyatı düştü" },
  { id: 4, brand: "Volkswagen", model: "Tiguan Elegance", year: 2023, km: "19.800", fuel: "Benzin", gear: "Otomatik", city: "Bursa", price: "2.350.000", image: "https://unsplash.com", tag: "Yeni ilan" },
  { id: 5, brand: "Volvo", model: "XC60 B4", year: 2022, km: "35.000", fuel: "Dizel", gear: "Otomatik", city: "Antalya", price: "3.150.000", image: "https://unsplash.com", tag: "Kurumsal" },
  { id: 6, brand: "Toyota", model: "Corolla Hybrid", year: 2023, km: "12.400", fuel: "Hibrit", gear: "Otomatik", city: "Konya", price: "1.675.000", image: "https://unsplash.com", tag: "Öne çıkan" }
];

const brands = ["Tüm markalar", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Volvo", "Toyota", "Renault", "Fiat", "Ford"];
const cities = ["Tüm şehirler", "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya"];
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
  const [listings, setListings] = useState<CarListing[]>(sampleCars);
  const [brand, setBrand] = useState("Tüm markalar");
  const [city, setCity] = useState("Tüm şehirler");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<(number | string)[]>([]);
  const [currency, setCurrency] = useState("TL");

  const [user, setUser] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  const [showPostModal, setShowPostModal] = useState(false);
  const [newCar, setNewCar] = useState({
    brand: "BMW",
    model: "",
    year: 2023,
    km: "",
    fuel: "Benzin",
    gear: "Otomatik",
    city: "İstanbul",
    price: "",
    image: "https://unsplash.com"
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchListings = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("ilanlar").select("*").order("id", { ascending: false });
    if (!error && data && data.length > 0) setListings(data);
  };

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    fetchListings();
    return () => authListener.subscription.unsubscribe();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthMessage("İşlem yapılıyor...");
    if (authMode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthMessage("Hata: " + error.message);
      else { setShowAuthModal(false); setAuthMessage(""); }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setAuthMessage("Hata: " + error.message);
      else setAuthMessage("Kayıt başarılı! E-postanızı kontrol edin veya giriş yapın.");
    }
  };

  const handleLogout = async () => { if (supabase) await supabase.auth.signOut(); };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);
    const { data, error } = await supabase.from("ilanlar").insert([{ ...newCar, tag: "Yeni ilan", user_id: user?.id || null }]).select();
    setSubmitting(false);
    if (error) alert("İlan kaydedilirken hata oluştu: " + error.message);
    else {
      if (data && data.length > 0) setListings((prev) => [data[0], ...prev]);
      else fetchListings();
      setShowPostModal(false);
      setNewCar({ ...newCar, model: "", km: "", price: "" });
    }
  };

  const filtered = useMemo(() => listings.filter((car) =>
    (brand === "Tüm markalar" || car.brand === brand) &&
    (city === "Tüm şehirler" || car.city === city) &&
    (`${car.brand} ${car.model}`.toLowerCase().includes(query.toLowerCase()))
  ), [listings, brand, city, query]);

  const toggleFav = (id: number | string) => setFavorites((old) => old.includes(id) ? old.filter((i) => i !== id) : [...old, id]);

  const displayPrice = (price: string) => {
    const cleanNum = Number(String(price).replaceAll(".", "").replaceAll(",", ""));
    if (isNaN(cleanNum) || cleanNum === 0) return `${price} ₺`;
    return currency === "TL" ? `${cleanNum.toLocaleString("tr-TR")} ₺` : `€${Math.round(cleanNum / 35).toLocaleString("tr-TR")}`;
  };
  return (
    <main>
      <div className="topline">
        <div className="wrap topline-inner">
          <span>Türkiye ve Avrupa'da araç alım satımının yeni adresi</span>
          <div>
            <a href="#guven">Güvenli alışveriş</a>
            <a href="#yardim">Yardım merkezi</a>
            <span><Globe2 size={13} /> TR <ChevronDown size={12} /></span>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="wrap nav">
          <a className="logo" href="#" aria-label="Motomototo ana sayfa">
            <span className="logo-mark">M</span>
            <span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span>
          </a>
          <nav>
            <a className="active" href="#">Ana sayfa</a>
            <a href="#ilanlar">Tüm ilanlar</a>
            <a href="#kategoriler">Kategoriler</a>
            <a href="#kurumsal">Kurumsal</a>
            <a href="#yardim">İletişim</a>
          </nav>
          <div className="nav-actions">
            {user ? (
              <button className="login" onClick={handleLogout} title={user.email}>
                <LogOut size={15} /> Çıkış ({user.email?.split("@")[0]})
              </button>
            ) : (
              <button className="login" onClick={() => setShowAuthModal(true)}>
                <User size={15} /> Giriş yap
              </button>
            )}
            <button className="sell" onClick={() => setShowPostModal(true)}>
              <Plus size={17} /> İlan ver
            </button>
            <button className="mobile-menu" aria-label="Menü"><Menu /></button>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span /> MOTOMOTOTO'YA HOŞ GELDİNİZ</div>
            <h1>Araç alım satımında<br /><em>güvenilir adres.</em></h1>
            <p>Hayalinizdeki aracı kolayca bulun. Türkiye ve Avrupa'dan binlerce ilanı keşfedin, karşılaştırın ve güvenle iletişime geçin.</p>
            <div className="hero-points">
              <span><ShieldCheck size={16} /> Güvenli alışveriş</span>
              <span><BadgeCheck size={16} /> Kolay ilan yönetimi</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-glow" />
            <img src="https://unsplash.com" alt="Premium BMW otomobil" />
            <div className="hero-stamp"><b>DOĞRU ARAÇ</b><span>DOĞRU YERDE</span></div>
          </div>
        </div>
      </section>

      <div className="wrap search-wrap" id="arama">
        <div className="search-panel">
          <div className="search-heading">
            <div><b>Aracınızı hemen bulun</b><span>Size en uygun ilanları listeleyin</span></div>
            <span className="search-type"><CarFront size={17} /> Otomobil</span>
          </div>
          <div className="search-fields">
            <label className="field"><span>MARKA</span><select value={brand} onChange={(e) => setBrand(e.target.value)}>{brands.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="field"><span>MODEL / ANAHTAR KELİME</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Örn. 320i, Corolla..." /></label>
            <label className="field"><span>ŞEHİR</span><select value={city} onChange={(e) => setCity(e.target.value)}>{cities.map((item) => <option key={item}>{item}</option>)}</select></label>
            <button className="search-btn" onClick={() => document.getElementById("ilanlar")?.scrollIntoView({ behavior: "smooth" })}><Search size={18} /> Ara</button>
          </div>
          <div className="search-bottom">
            <span><SlidersHorizontal size={14} /> Marka, model ve konuma göre arayın</span>
            <span><b>{filtered.length}</b> ilan listeleniyor</span>
          </div>
        </div>
      </div>

      <section className="wrap categories" id="kategoriler">
        <div className="section-mini-head">
          <div><span className="eyebrow dark">ARADIĞINIZ HER ARAÇ</span><h2>Kategorileri <em>keşfedin</em></h2></div>
          <a className="all-link" href="#ilanlar">Tüm kategoriler <ArrowRight size={16} /></a>
        </div>
        <div className="category-grid">
          {categories.map(({ name, detail, icon: Icon }) => (
            <a className="category-card" href="#ilanlar" key={name}>
              <span className="category-icon"><Icon size={22} /></span>
              <b>{name}</b>
              <small>{detail}</small>
            </a>
          ))}
        </div>
      </section>

      <section className="wrap trust-row" id="guven">
        <div><span className="trust-icon"><ShieldCheck /></span><span><b>Güvenli alışveriş</b><small>Şeffaf ilan deneyimi</small></span></div>
        <div><span className="trust-icon"><Search /></span><span><b>Hızlı ve kolay</b><small>Aradığınız araca kolay ulaşın</small></span></div>
        <div><span className="trust-icon"><Headphones /></span><span><b>7/24 destek</b><small>Her zaman yanınızdayız</small></span></div>
        <div><span className="trust-icon"><Globe2 /></span><span><b>Türkiye ve Avrupa</b><small>Geniş ilan ağı</small></span></div>
      </section>

      <section className="wrap listings" id="ilanlar">
        <div className="section-head">
          <div><span className="eyebrow dark">SİZİN İÇİN SEÇTİKLERİMİZ</span><h2>Öne çıkan <em>ilanlar</em></h2><p>Özenle seçilmiş araç ilanlarını keşfedin.</p></div>
          <a className="all-link" href="#ilanlar">Tüm ilanları gör <ArrowRight size={16} /></a>
        </div>
        <div className="listing-tools">
          <span>{filtered.length} ilan listeleniyor</span>
          <div>
            <button className="currency" onClick={() => setCurrency(currency === "TL" ? "EUR" : "TL")}>{currency} <ChevronDown size={14} /></button>
            <button className="filter" onClick={() => document.getElementById("arama")?.scrollIntoView({ behavior: "smooth" })}><SlidersHorizontal size={15} /> Filtrele</button>
          </div>
        </div>
        <div className="listing-layout">
          <div className="car-grid">
            {filtered.map((car) => (
              <article className="car-card" key={car.id}>
                <div className="car-image">
                  <img src={car.image} alt={`${car.brand} ${car.model}`} />
                  <span className="car-tag">{car.tag || "İlan"}</span>
                  <button className={`fav ${favorites.includes(car.id) ? "saved" : ""}`} onClick={() => toggleFav(car.id)} aria-label="Favorilere ekle">
                    <Heart size={18} fill={favorites.includes(car.id) ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="car-info">
                  <div className="car-brand">{car.brand}</div>
                  <h3>{car.model}</h3>
                  <div className="specs"><span><CalendarDays size={14} />{car.year}</span><span><Gauge size={14} />{car.km} km</span></div>
                  <div className="specs second"><span><Fuel size={14} />{car.fuel}</span><span><MapPin size={14} />{car.city}</span></div>
                  <div className="car-foot"><b>{displayPrice(car.price)}</b><span>{car.gear}</span></div>
                </div>
              </article>
            ))}
          </div>
          <aside className="seller-card" id="kurumsal">
            <div className="seller-kicker">MOTOMOTOTO'DA SATIŞA BAŞLAYIN</div>
            <h3>Aracınızı kolayca <em>satın.</em></h3>
            <p>İlanınızı birkaç adımda yayınlayın, binlerce potansiyel alıcıya ulaşın.</p>
            <button onClick={() => setShowPostModal(true)} className="seller-button">Ücretsiz ilan ver <ArrowRight size={16} /></button>
            <div className="seller-art"><img src="https://unsplash.com" alt="Satışa hazır otomobil" /></div>
          </aside>
        </div>
        {filtered.length === 0 && <div className="empty">Aramanızla eşleşen ilan bulunamadı. Filtreleri değiştirebilirsiniz.</div>}
      </section>

      <section className="bottom-cta" id="ilanver">
        <div className="wrap bottom-cta-inner">
          <div>
            <span className="eyebrow">MOTOMOTOTO KURUMSAL</span>
            <h2>Aracınızı doğru alıcıyla<br /><em>buluşturun.</em></h2>
            <p>Otomotiv profesyonelleri için güçlü dijital vitrin ve kurumsal çözümler.</p>
          </div>
          <button onClick={() => setShowPostModal(true)} className="sell"><Plus size={17} /> Hemen ilan ver</button>
        </div>
      </section>

      <footer id="yardim">
        <div className="wrap footer-main">
          <div className="footer-brand">
            <a className="logo light" href="#"><span className="logo-mark">M</span><span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span></a>
            <p>Türkiye ve Avrupa'nın yeni nesil araç pazaryeri.</p>
          </div>
          <div><b>Keşfet</b><a href="#ilanlar">Otomobil ilanları</a><a href="#kategoriler">Araç kategorileri</a><a href="#ilanlar">Öne çıkan ilanlar</a></div>
          <div><b>Motomototo</b><a href="#kurumsal">Kurumsal çözümler</a><a href="#guven">Güvenli alışveriş</a><a href="#yardim">İletişim</a></div>
          <div><b>Satıcılar</b><a href="#ilanver" onClick={(e) => { e.preventDefault(); setShowPostModal(true); }}>Ücretsiz ilan ver</a><a href="#kurumsal">Kurumsal üyelik</a><a href="#yardim">Yardım merkezi</a></div>
        </div>
        <div className="wrap footer-bottom"><span>© 2026 Motomototo. Tüm hakları saklıdır.</span><span>Türkiye · TL / EUR</span></div>
      </footer>

      {showAuthModal && (



