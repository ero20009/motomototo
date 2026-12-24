"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  ArrowRight,
  Bookmark,
  Check,
  BadgeCheck,
  Building2,
  Calendar,
  Car,
  ChevronDown,
  Cog,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  Menu,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import QuickListingModal from "./QuickListingModal";
import BlurText from "./components/BlurText";
import ShinyText from "./components/ShinyText";
import SpotlightCard from "./components/SpotlightCard";
import HomeAnimations from "./components/HomeAnimations";
import CountUp from "./components/CountUp";
import Tilt from "./components/Tilt";
import { scrollToId } from "@/lib/scroll";
import { useFavorites } from "@/lib/favorites";
import { saveSearch } from "@/lib/savedSearches";
import {
  CATEGORY_OPTIONS,
  FUEL_OPTIONS,
  GEAR_OPTIONS,
  formatDate,
  formatPrice,
  parseCity,
  statusLabel,
  type ListingCard,
} from "@/lib/listings";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, "tr")
  );
}

function toNumberOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/* ── Hero ilan ver banner ── */
function HeroListingBanner({ onSell }: { onSell: () => void }) {
  return (
    <aside className="hero-banner" aria-label="İlan ver">
      <div className="hb-media">
        <img
          src="/hero-banner-ilan.jpg"
          alt="İlan için fotoğraflanan araç"
          width={1184}
          height={880}
        />
      </div>
      <div className="hb-body">
        <span className="hb-tag">İLAN VER</span>
        <h2 className="hb-title">
          Aracınızı satın,<br /><em>hemen yayınlayın.</em>
        </h2>
        <p className="hb-desc">
          Bol fotoğraflı ilanınızı dakikalar içinde yayınlayın. Alıcılar sizinle
          doğrudan iletişime geçsin.
        </p>
        <ul className="hb-list">
          <li><Check size={15} /> Ücretsiz ilan hakkı, hızlı yayın</li>
          <li><Check size={15} /> Şeffaf fiyat ve araç bilgileri</li>
          <li><Check size={15} /> Alıcıyla doğrudan iletişim</li>
        </ul>
        <div className="hb-stats">
          <div><b>3 ilan</b><span>Ücretsiz hak</span></div>
          <div><b>Dakikalar</b><span>İçinde yayın</span></div>
          <div><b>Onaylı</b><span>Kurumsal satıcılar</span></div>
        </div>
        <button type="button" onClick={onSell} className="hb-cta">
          Ücretsiz ilan ver <ArrowRight size={15} />
        </button>
      </div>
    </aside>
  );
}

/* ── Hero kurumsal banner ── */
function HeroBanner() {
  return (
    <aside className="hero-banner" aria-label="Kurumsal güven">
      <div className="hb-media">
        <img
          src="/hero-banner.jpg"
          alt="Motomototo kurumsal showroom"
          width={1000}
          height={743}
        />
      </div>
      <div className="hb-body">
      <span className="hb-tag">KURUMSAL PLATFORM</span>
      <h2 className="hb-title">
        Güvenle alın,<br /><em>güvenle satın.</em>
      </h2>
      <p className="hb-desc">
        Kurumsal galeriler ve bireysel satıcılar aynı vitrinde. Şeffaf ilan
        bilgileriyle aracınızı kolayca bulun.
      </p>
      <ul className="hb-list">
        <li><Check size={15} /> Onaylı kurumsal galeri rozeti</li>
        <li><Check size={15} /> Ücretsiz ilan, hızlı yayın</li>
        <li><Check size={15} /> Şeffaf fiyat ve araç bilgileri</li>
      </ul>
      <div className="hb-stats">
        <div><b>7/24</b><span>Açık platform</span></div>
        <div><b>3 ilan</b><span>Ücretsiz hak</span></div>
        <div><b>Onaylı</b><span>Kurumsal satıcılar</span></div>
      </div>
      <a href="/kurumsal-basvuru" className="hb-cta">
        Kurumsal başvuru yap <ArrowRight size={15} />
      </a>
      </div>
    </aside>
  );
}

/* ── Hero vitrin (dönen büyük kart) ── */
function HeroVitrin({ listings }: { listings: ListingCard[] }) {
  const pool = listings.slice(0, 12);
  const [idx, setIdx] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (pool.length < 2) return;
    timerRef.current = setInterval(() => {
      setIdx((i) => (i + 1) % pool.length);
    }, 3800);
  };

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool.length]);

  if (pool.length === 0) {
    return (
      <div className="hv-wrap hv-wrap-empty">
        <div className="hv-empty-visual">
          <img src="/og-banner.jpg" alt="Motomototo araç vitrini" />
        </div>
        <div className="hv-empty">
          <span className="hv-empty-icon"><Car size={30} /></span>
          <b>Henüz yayında ilan bulunmuyor.</b>
          <p>İlk ilanı siz oluşturabilirsiniz.</p>
        </div>
      </div>
    );
  }

  const cur = pool[idx % pool.length];
  const shown = pool.slice(0, Math.min(4, pool.length));

  return (
    <div className="hv-wrap">
      <div className="hv-header">
        <span className="hv-dot" />
        <span className="hv-label"><ShinyText text="CANLI VİTRİN" /></span>
        <span className="hv-count">{pool.length} ilan</span>
      </div>

      <Tilt className="hv-tilt">
        <div className="hv-main-card" key={cur.id}>
        <a href={`/ilan/${cur.id}`} className="hv-main-img" aria-label={`${cur.brand} ${cur.model}`}>
          <img src={cur.image || "/placeholder-car.svg"} alt={`${cur.year} ${cur.brand} ${cur.model}`} />
          {cur.isCorporateVerified && <span className="hv-corp-badge">✓ Onaylı</span>}
          {cur.isFeatured && <span className="hv-feat-badge">VİTRİN</span>}
        </a>
        <div className="hv-main-info">
          <div className="hv-main-brand">{cur.brand}</div>
          <div className="hv-main-model">{cur.model}</div>
          <div className="hv-main-specs">
            <span>{cur.year}</span>
            <span>·</span>
            <span>{cur.km} {cur.unit}</span>
            <span>·</span>
            <span>{cur.city}</span>
          </div>
          <div className="hv-main-price">{formatPrice(cur.price, cur.currency)}</div>
          <a href={`/ilan/${cur.id}`} className="hv-main-link">İlanı İncele →</a>
        </div>
        </div>
      </Tilt>

      {pool.length > 1 && (
        <div className="hv-thumbs">
          {shown.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`hv-thumb${i === idx % pool.length ? " active" : ""}`}
              onClick={() => { setIdx(i); startTimer(); }}
            >
              <img src={item.image || "/placeholder-car.svg"} alt={item.model} />
              <span>{item.brand} {item.model}</span>
            </button>
          ))}
        </div>
      )}

      {pool.length > 1 && (
        <div className="hv-dots">
          {pool.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`hv-dot-btn${i === idx % pool.length ? " active" : ""}`}
              onClick={() => { setIdx(i); startTimer(); }}
              aria-label={`İlan ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function HomeClient({
  initialListings = [],
}: {
  initialListings?: ListingCard[];
}) {
  /* ── Filtre durumu ── */
  const [category, setCategory] = useState("Tümü");
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [yearMin, setYearMin] = useState("");
  const [yearMax, setYearMax] = useState("");
  const [kmMin, setKmMin] = useState("");
  const [kmMax, setKmMax] = useState("");
  const [fuel, setFuel] = useState("");
  const [gear, setGear] = useState("");
  const [seller, setSeller] = useState("");
  const [sort, setSort] = useState("default");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── UI durumu ── */
  const { favs, toggle } = useFavorites();
  const [menu, setMenu] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  /* ── Giriş durumu: üst menüde "Panelim" yalnızca girişliyken görünür ── */
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setLoggedIn(!!data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const [liveListings, setLiveListings] = useState<ListingCard[]>(initialListings);

  const handleListingAdded = useCallback((newListing: ListingCard) => {
    setLiveListings((prev) => [newListing, ...prev]);
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    if (window.location.hash !== "#hizli-ilan") return;
    const t = setTimeout(() => scrollToId("hizli-ilan", -16), 350);
    return () => clearTimeout(t);
  }, [loggedIn]);

  /* ── URL'deki kayıtlı arama parametrelerini uygula ── */
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const pick = (k: string) => sp.get(k) || "";
    if (!Array.from(sp.keys()).length) return;
    if (pick("category")) setCategory(pick("category"));
    if (pick("q")) setQ(pick("q"));
    if (pick("brand")) setBrand(pick("brand"));
    if (pick("model")) setModel(pick("model"));
    if (pick("province")) setProvince(pick("province"));
    if (pick("district")) setDistrict(pick("district"));
    if (pick("priceMin")) setPriceMin(pick("priceMin"));
    if (pick("priceMax")) setPriceMax(pick("priceMax"));
    if (pick("yearMin")) setYearMin(pick("yearMin"));
    if (pick("yearMax")) setYearMax(pick("yearMax"));
    if (pick("kmMin")) setKmMin(pick("kmMin"));
    if (pick("kmMax")) setKmMax(pick("kmMax"));
    if (pick("fuel")) setFuel(pick("fuel"));
    if (pick("gear")) setGear(pick("gear"));
    if (pick("seller")) setSeller(pick("seller"));
    if (pick("sort")) setSort(pick("sort"));
    if (
      ["district", "yearMin", "yearMax", "kmMin", "kmMax", "fuel", "gear", "seller", "priceMin", "priceMax", "model"].some(
        (k) => pick(k)
      )
    ) {
      setShowAdvanced(true);
    }
    if (!window.location.hash) {
      setTimeout(() => scrollToId("arama"), 150);
    }
  }, []);

  /* ── Seçenekler: yalnızca yayındaki ilanlardan türetilir ── */
  const brandOptions = useMemo(
    () => uniqueSorted(liveListings.map((i) => i.brand)),
    [liveListings]
  );

  const modelOptions = useMemo(() => {
    if (!brand) return [];
    return uniqueSorted(
      liveListings.filter((i) => i.brand === brand).map((i) => i.model)
    );
  }, [liveListings, brand]);

  const provinceOptions = useMemo(
    () => uniqueSorted(liveListings.map((i) => parseCity(i.city).province)),
    [liveListings]
  );

  const fuelOptions = useMemo(
    () => uniqueSorted([...FUEL_OPTIONS, ...liveListings.map((i) => i.fuel)]),
    [liveListings]
  );

  const gearOptions = useMemo(
    () => uniqueSorted([...GEAR_OPTIONS, ...liveListings.map((i) => i.gear)]),
    [liveListings]
  );

  /* ── Gelişmiş filtre sayacı ── */
  const activeFilterCount = useMemo(() => {
    const values = [
      category !== "Tümü" ? category : "",
      q,
      brand,
      model,
      province,
      district,
      priceMin,
      priceMax,
      yearMin,
      yearMax,
      kmMin,
      kmMax,
      fuel,
      gear,
      seller,
    ];
    return values.filter((v) => String(v).trim() !== "").length;
  }, [category, q, brand, model, province, district, priceMin, priceMax, yearMin, yearMax, kmMin, kmMax, fuel, gear, seller]);

  const handleSaveSearch = () => {
    if (activeFilterCount === 0 && sort === "default") {
      setSaveNotice("Önce bir filtre seçin");
    } else {
      const entry = saveSearch({
        category, q, brand, model, province, district,
        priceMin, priceMax, yearMin, yearMax, kmMin, kmMax,
        fuel, gear, seller, sort,
      });
      setSaveNotice(entry ? "Arama kaydedildi" : "Önce bir filtre seçin");
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaveNotice(null), 2600);
  };

  const list = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase("tr-TR");
    const districtNeedle = district.trim().toLocaleLowerCase("tr-TR");
    const pMin = toNumberOrNull(priceMin);
    const pMax = toNumberOrNull(priceMax);
    const yMin = toNumberOrNull(yearMin);
    const yMax = toNumberOrNull(yearMax);
    const kMin = toNumberOrNull(kmMin);
    const kMax = toNumberOrNull(kmMax);

    const out = liveListings.filter((i) => {
      if (category !== "Tümü" && i.category !== category) return false;
      if (brand && i.brand !== brand) return false;
      if (model && i.model !== model) return false;

      const loc = parseCity(i.city);
      if (province && loc.province !== province) return false;
      if (
        districtNeedle &&
        !`${loc.district} ${i.city}`.toLocaleLowerCase("tr-TR").includes(districtNeedle)
      )
        return false;

      if (needle) {
        const hay = `${i.brand} ${i.model} ${i.year} ${i.city} ${i.category} ${i.fuel} ${i.gear}`.toLocaleLowerCase("tr-TR");
        if (!hay.includes(needle)) return false;
      }

      const price = Number(i.price) || 0;
      if (pMin !== null && price < pMin) return false;
      if (pMax !== null && price > pMax) return false;

      if (yMin !== null && i.year < yMin) return false;
      if (yMax !== null && i.year > yMax) return false;

      if (kMin !== null && i.mileage < kMin) return false;
      if (kMax !== null && i.mileage > kMax) return false;

      if (fuel && i.fuel !== fuel) return false;
      if (gear && i.gear !== gear) return false;
      if (seller && i.sellerType !== seller) return false;
      if (onlyFavs && !favs.includes(i.id)) return false;
      return true;
    });

    const price = (x: ListingCard) => Number(x.price) || 0;
    const time = (x: ListingCard) => (x.createdAt ? new Date(x.createdAt).getTime() : 0);
    if (sort === "price_asc") out.sort((a, b) => price(a) - price(b));
    if (sort === "price_desc") out.sort((a, b) => price(b) - price(a));
    if (sort === "year_desc") out.sort((a, b) => b.year - a.year);
    if (sort === "year_asc") out.sort((a, b) => a.year - b.year);
    if (sort === "km_asc") out.sort((a, b) => a.mileage - b.mileage);
    if (sort === "newest") out.sort((a, b) => time(b) - time(a));
    return out;
  }, [liveListings, category, q, brand, model, province, district, priceMin, priceMax, yearMin, yearMax, kmMin, kmMax, fuel, gear, seller, sort, onlyFavs, favs]);

  const reset = () => {
    setCategory("Tümü");
    setQ("");
    setBrand("");
    setModel("");
    setProvince("");
    setDistrict("");
    setPriceMin("");
    setPriceMax("");
    setYearMin("");
    setYearMax("");
    setKmMin("");
    setKmMax("");
    setFuel("");
    setGear("");
    setSeller("");
    setSort("default");
    setOnlyFavs(false);
  };

  const goToListings = () => scrollToId("ilanlar");

  const openQuickListing = () => {
    if (loggedIn) {
      scrollToId("hizli-ilan", -16);
    } else {
      window.location.href = "/giris";
    }
  };

  return (
    <>
      <div className="topline">
        <div className="wrap topline-inner">
          <span>Türkiye genelinde araç ilanları</span>
          <div>
            <a href="/guvenli-alisveris">Güvenli alışveriş</a>
            <a href="/kurumsal-basvuru">Kurumsal başvuru</a>
            <span>TR</span>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="wrap nav">
          <a className="logo" href="/">
            <span className="logo-mark">M</span>
            <span>
              MOTOMOT<span style={{ color: "#FA3C00" }}>OTO</span>
              <small>ARAÇ PAZARYERİ</small>
            </span>
          </a>
          <nav>
            <a className="active" href="#ilanlar">Vitrin</a>
            <a href="#arama">Gelişmiş arama</a>
            <a href="/kurumsal-basvuru">Kurumsal</a>
            <a href="/guvenli-alisveris">Güvenli alışveriş</a>
          </nav>
          <div className="nav-actions">
            {loggedIn ? (
              <a href="/panel" className="login">Panelim</a>
            ) : (
              <a href="/giris" className="login">Giriş yap</a>
            )}
            <button type="button" className="sell" onClick={openQuickListing}>
              <Plus size={17} /> Ücretsiz ilan ver
            </button>
          </div>
          <button
            type="button"
            className="mobile-menu"
            aria-label={menu ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {menu && (
          <div className="mobile-panel" onClick={() => setMenu(false)}>
            <a href="#ilanlar">Vitrin</a>
            <a href="#arama">Gelişmiş arama</a>
            <a href="/kurumsal-basvuru">Kurumsal</a>
            <a href="/guvenli-alisveris">Güvenli alışveriş</a>
            {loggedIn ? (
              <a href="/panel">Panelim</a>
            ) : (
              <a href="/giris">Giriş yap</a>
            )}
            <button
              type="button"
              className="mobile-cta"
              onClick={() => { setMenu(false); openQuickListing(); }}
            >
              Ücretsiz ilan ver
            </button>
          </div>
        )}
      </header>

      <main>
        {/* ── Hero ── */}
        <section className="hero">
          <div className="hero-bg" />
          <div className="wrap hero-split">
            <div className="hero-content">
              <div className="eyebrow">
                <span />
                <ShinyText text="VİTRİN · ARAÇ İLAN PLATFORMU" />
              </div>
              <h1>
                <BlurText
                  segments={[
                    { text: "Otomobil dünyasının" },
                    { br: true },
                    { text: "en keyifli vitrini.", em: true },
                  ]}
                />
              </h1>
              <p>
                Bireysel satıcıların ve yetki belgeli galerilerin ilanlarını
                tek platformda inceleyin.
              </p>
              <div className="hero-actions">
                <button type="button" className="hero-ilan-btn" onClick={openQuickListing}>
                  <Plus size={18} />
                  İlan Ver
                </button>
                <a href="/kurumsal-basvuru" className="hero-corp-btn">
                  <Building2 size={16} />
                  Kurumsal Başvuru
                </a>
              </div>
              <div className="hero-note">
                <Search size={16} />
                Gelişmiş filtrelerle size uygun aracı bulun
              </div>
            </div>

            <div className="hero-banners">
              <HeroListingBanner onSell={openQuickListing} />
              <HeroBanner />
            </div>
          </div>
        </section>

        {/* ── Gelişmiş Arama Paneli ── */}
        <section className="wrap search-wrap" id="arama" aria-labelledby="arama-baslik">
          <h2 id="arama-baslik" className="sr-only">Araç arama ve filtreler</h2>
          <div className="vsearch-panel">
            <div className="vsearch-top">
              <div className="vsearch-cats" role="group" aria-label="Araç türü">
                {["Tümü", ...CATEGORY_OPTIONS].map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`vsearch-chip${category === c ? " active" : ""}`}
                    aria-pressed={category === c}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={`vsearch-toggle${showAdvanced ? " open" : ""}`}
                aria-expanded={showAdvanced}
                onClick={() => setShowAdvanced((v) => !v)}
              >
                <SlidersHorizontal size={15} />
                Gelişmiş filtreler
                {activeFilterCount > 0 && <span className="vsearch-count">{activeFilterCount}</span>}
                <ChevronDown size={15} className="vsearch-chevron" />
              </button>
            </div>

            <div className="vsearch-main">
              <label className="vsearch-field grow">
                <span>MARKA / MODEL / KELİME</span>
                <div className="vsearch-input-icon">
                  <Search size={15} />
                  <input
                    placeholder="Örn. BMW 520i, 2023, otomatik"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
              </label>

              <label className="vsearch-field">
                <span>MARKA</span>
                <select
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setModel("");
                  }}
                >
                  <option value="">Tüm markalar</option>
                  {brandOptions.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </label>

              <label className="vsearch-field">
                <span>MODEL</span>
                <select
                  value={model}
                  disabled={!brand}
                  onChange={(e) => setModel(e.target.value)}
                >
                  <option value="">{brand ? "Tüm modeller" : "Önce marka seçin"}</option>
                  {modelOptions.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </label>

              <label className="vsearch-field">
                <span>İL</span>
                <select value={province} onChange={(e) => setProvince(e.target.value)}>
                  <option value="">Tüm iller</option>
                  {provinceOptions.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>

              <div className="vsearch-field vsearch-range">
                <span>FİYAT (₺)</span>
                <div>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="Min"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    aria-label="Minimum fiyat"
                  />
                  <i>—</i>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="Maks"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    aria-label="Maksimum fiyat"
                  />
                </div>
              </div>

              <button type="button" className="search-btn vsearch-submit" onClick={goToListings}>
                <Search size={18} /> İlanları gör
              </button>
            </div>

            {showAdvanced && (
              <div className="vsearch-adv">
                <label className="vsearch-field">
                  <span>İLÇE</span>
                  <input
                    placeholder="Örn. Çankaya"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                  />
                </label>

                <div className="vsearch-field vsearch-range">
                  <span>MODEL YILI</span>
                  <div>
                    <input
                      type="number"
                      min={1960}
                      max={2030}
                      placeholder="Min"
                      value={yearMin}
                      onChange={(e) => setYearMin(e.target.value)}
                      aria-label="Minimum model yılı"
                    />
                    <i>—</i>
                    <input
                      type="number"
                      min={1960}
                      max={2030}
                      placeholder="Maks"
                      value={yearMax}
                      onChange={(e) => setYearMax(e.target.value)}
                      aria-label="Maksimum model yılı"
                    />
                  </div>
                </div>

                <div className="vsearch-field vsearch-range">
                  <span>KİLOMETRE</span>
                  <div>
                    <input
                      type="number"
                      min={0}
                      placeholder="Min"
                      value={kmMin}
                      onChange={(e) => setKmMin(e.target.value)}
                      aria-label="Minimum kilometre"
                    />
                    <i>—</i>
                    <input
                      type="number"
                      min={0}
                      placeholder="Maks"
                      value={kmMax}
                      onChange={(e) => setKmMax(e.target.value)}
                      aria-label="Maksimum kilometre"
                    />
                  </div>
                </div>

                <label className="vsearch-field">
                  <span>YAKIT</span>
                  <select value={fuel} onChange={(e) => setFuel(e.target.value)}>
                    <option value="">Tümü</option>
                    {fuelOptions.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>

                <label className="vsearch-field">
                  <span>VİTES</span>
                  <select value={gear} onChange={(e) => setGear(e.target.value)}>
                    <option value="">Tümü</option>
                    {gearOptions.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </label>

                <label className="vsearch-field">
                  <span>SATICI</span>
                  <select value={seller} onChange={(e) => setSeller(e.target.value)}>
                    <option value="">Tümü</option>
                    <option value="Bireysel">Bireysel</option>
                    <option value="Galeri">Galeri</option>
                  </select>
                </label>

                <div className="vsearch-adv-info">
                  <span><Gauge size={14} /> Km aralığı,</span>
                  <span><Calendar size={14} /> yıl aralığı,</span>
                  <span><MapPin size={14} /> il ve ilçe birlikte çalışır.</span>
                </div>
              </div>
            )}

            <div className="vsearch-bottom">
              <span aria-live="polite" aria-atomic="true">
                <b><CountUp to={list.length} /></b> ilan eşleşiyor
                {activeFilterCount > 0 && ` · ${activeFilterCount} filtre etkin`}
              </span>
              <div className="vsearch-bottom-actions">
                <button
                  type="button"
                  className="vsearch-reset"
                  onClick={reset}
                  disabled={activeFilterCount === 0 && !onlyFavs}
                >
                  <RotateCcw size={13} /> Filtreleri temizle
                </button>
                {saveNotice && (
                  <span className="vsearch-saved"><Check size={13} /> {saveNotice}</span>
                )}
                <button type="button" className="vsearch-save" onClick={handleSaveSearch}>
                  <Bookmark size={13} /> Aramayı kaydet
                </button>
                <button type="button" className="search-quick-ilan" onClick={openQuickListing}>
                  <Plus size={13} /> İlan Ver
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ── Vitrin ── */}
        <section className="wrap listings vit-section" id="ilanlar">
          <div className="section-head">
            <div>
              <div className="eyebrow dark">
                <span />
                VİTRİN
              </div>
              <h2>Öne çıkan ilanlar</h2>
              <p>Fotoğrafa tıklayın, tüm detaylara geçin.</p>
            </div>
          </div>

          <div className="listing-tools vit-tools">
            <span aria-live="polite" aria-atomic="true">
              <CountUp to={list.length} /> ilan gösteriliyor
            </span>
            <div className="vit-tools-right">
              <button
                type="button"
                className={`fav-toggle${onlyFavs ? " active" : ""}`}
                aria-pressed={onlyFavs}
                onClick={() => setOnlyFavs((v) => !v)}
              >
                <Heart size={15} fill={onlyFavs ? "currentColor" : "none"} />
                Favorilerim
                {favs.length > 0 && <b>{favs.length}</b>}
              </button>
              <select
                className="currency"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sıralama"
              >
                <option value="default">Sıralama: Öne çıkanlar</option>
                <option value="newest">En yeni ilanlar</option>
                <option value="price_asc">Fiyat: En düşük</option>
                <option value="price_desc">Fiyat: En yüksek</option>
                <option value="year_desc">Model yılı: En yeni</option>
                <option value="year_asc">Model yılı: En eski</option>
                <option value="km_asc">Kilometre: En düşük</option>
              </select>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="vit-empty">
              <div className="vit-empty-icon"><Car size={34} /></div>
              <b>
                {liveListings.length === 0
                  ? "Henüz yayında ilan bulunmuyor."
                  : onlyFavs && favs.length === 0
                  ? "Henüz favori ilanınız yok."
                  : "Bu filtrelere uygun ilan bulunamadı."}
              </b>
              <p>
                {liveListings.length === 0
                  ? "İlk ilanı siz oluşturabilirsiniz."
                  : onlyFavs && favs.length === 0
                  ? "Beğendiğiniz ilanları kalp simgesiyle kaydedin."
                  : "Filtreleri değiştirin ya da temizleyin."}
              </p>
              <div className="vit-empty-actions">
                {liveListings.length > 0 && (
                  <button type="button" className="vit-empty-clear" onClick={reset}>
                    <RotateCcw size={14} /> Filtreleri temizle
                  </button>
                )}
                <button type="button" className="hero-ilan-btn" onClick={openQuickListing}>
                  <Plus size={16} /> Ücretsiz ilan ver
                </button>
              </div>
            </div>
          ) : (
            <div className="vit-grid">
              {list.map((i, idx) => {
                const saved = favs.includes(i.id);
                const st = statusLabel(i);
                const statusClass = i.isFeatured
                  ? "feat"
                  : i.isCorporateVerified
                  ? "corp"
                  : "live";
                const loc = parseCity(i.city);
                return (
                  <article key={i.id} className={`vit-card${idx % 5 === 0 && (i.sellerType === "Galeri" || i.orgName) ? " vit-big" : ""}`}>
                    <div className="vit-media">
                      <a
                        href={`/ilan/${i.id}`}
                        aria-label={`${i.year} ${i.brand} ${i.model} ilanını aç`}
                      >
                        <img
                          src={i.image || "/placeholder-car.svg"}
                          alt={`${i.year} ${i.brand} ${i.model}`}
                          loading="lazy"
                        />
                      </a>
                      <span className={`vit-status ${statusClass}`}>
                        <i /> {st}
                      </span>
                      <button
                        type="button"
                        className={saved ? "fav saved" : "fav"}
                        aria-label={saved ? "Favorilerden çıkar" : "Favorilere ekle"}
                        aria-pressed={saved}
                        onClick={() => toggle(i.id)}
                      >
                        <Heart size={18} fill={saved ? "currentColor" : "none"} />
                      </button>
                      <a className="vit-hover" href={`/ilan/${i.id}`}>
                        İlanı incele <ArrowRight size={14} />
                      </a>
                    </div>

                    <div className="vit-body">
                      <div className="vit-meta">
                        <span>{i.category}</span>
                        <span>
                          <MapPin size={12} />
                          {loc.district ? `${loc.province}, ${loc.district}` : i.city || "Türkiye"}
                        </span>
                      </div>

                      <h3>
                        <a href={`/ilan/${i.id}`}>
                          {i.brand} {i.model}
                        </a>
                      </h3>

                      <div className="vit-specs">
                        <span><Calendar size={14} /> {i.year}</span>
                        <span><Gauge size={14} /> {i.km} {i.unit}</span>
                        {i.fuel && <span><Fuel size={14} /> {i.fuel}</span>}
                        {i.gear && <span><Cog size={14} /> {i.gear}</span>}
                      </div>

                      <div className="vit-foot">
                        <b>{formatPrice(i.price, i.currency)}</b>
                        <span className="vit-date">{formatDate(i.createdAt)}</span>
                      </div>

                      {(i.sellerType === "Galeri" || i.orgName) && (
                        <div className="vit-seller">
                          {i.isCorporateVerified && <BadgeCheck size={13} className="corp-verified-icon" />}
                          <span>{i.orgName || "Galeri"} · {i.sellerType}</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>


        {/* ── Hızlı İlan Ver (ana sayfa içinde, yalnız girişliyken açık) ── */}
        {loggedIn && <QuickListingModal onListingAdded={handleListingAdded} />}

        {/* ── Güven şeridi ── */}
        <section className="wrap trust-row" aria-labelledby="guven-baslik">
          <h2 id="guven-baslik" className="sr-only">Neden Motomototo?</h2>
          <SpotlightCard>
            <span className="trust-icon"><Gauge /></span>
            <div>
              <h3>Net ilan bilgileri</h3>
              <small>Fiyat, kilometre ve araç bilgileri tek kartta</small>
            </div>
          </SpotlightCard>
          <SpotlightCard>
            <span className="trust-icon"><SlidersHorizontal /></span>
            <div>
              <h3>Gelişmiş arama</h3>
              <small>Marka, model, fiyat, yıl, km, il ve ilçe filtresi</small>
            </div>
          </SpotlightCard>
          <SpotlightCard>
            <span className="trust-icon"><Building2 /></span>
            <div>
              <h3>Kurumsal satıcılar</h3>
              <small>Galeriler için kurumsal hesap başvurusu</small>
            </div>
          </SpotlightCard>
          <SpotlightCard>
            <span className="trust-icon"><Heart /></span>
            <div>
              <h3>Favoriler</h3>
              <small>Beğendiğiniz ilanları işaretleyin, sonra dönün</small>
            </div>
          </SpotlightCard>
        </section>

        {/* ── Kurumsal bölüm ── */}
        <section className="dealer">
          <div className="wrap dealer-inner">
            <div>
              <div className="eyebrow">
                <span />
                KURUMSAL SATICILAR
              </div>
              <h2>
                Galeriniz için <em>kurumsal hesap</em>
              </h2>
              <p>
                Kurumsal başvuru yapın, ilanlarınız mağazanız adına
                yayınlansın, onaylı galeri rozetini kazanın.
              </p>
              <a className="dealer-link" href="/kurumsal-basvuru">
                Kurumsal başvuru yap <ArrowRight size={16} />
              </a>
            </div>
            <div className="dealer-art">
              <div className="dealer-stat">
                <strong>Ücretsiz</strong>
                <span>Bireysel hesapla 3 aktif ilana kadar</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap footer-main">
          <div className="footer-brand">
            <a className="logo light" href="/">
              <span className="logo-mark">M</span>
              <span>
                MOTOMOT<span style={{ color: "#FA3C00" }}>OTO</span>
                <small>ARAÇ PAZARYERİ</small>
              </span>
            </a>
            <p>Türkiye genelindeki bireysel ve kurumsal araç ilanları.</p>
          </div>
          <div>
            <h3>Keşfet</h3>
            <a href="#ilanlar">Vitrin</a>
            <a href="#arama">Gelişmiş arama</a>
            <button
              type="button"
              onClick={openQuickListing}
              style={{ background: "none", border: 0, color: "#5f6d7e", fontSize: 14, cursor: "pointer", textAlign: "left", padding: 0 }}
            >
              İlan ver
            </button>
          </div>
          <div>
            <h3>Popüler aramalar</h3>
            {CATEGORY_OPTIONS.map((c) => (
              <a key={c} href={`/?category=${encodeURIComponent(c)}`}>{c} ilanları</a>
            ))}
            <a href={`/?gear=${encodeURIComponent("Otomatik")}`}>Otomatik vitesli araçlar</a>
            <a href={`/?fuel=${encodeURIComponent("Elektrik")}`}>Elektrikli araçlar</a>
          </div>
          <div>
            <h3>Kurumsal</h3>
            <a href="/kurumsal-basvuru">Kurumsal başvuru</a>
            <a href="/hakkimizda">Hakkımızda</a>
            <a href="/iletisim">İletişim</a>
          </div>
          <div>
            <h3>Yardım</h3>
            <a href="/guvenli-alisveris">Güvenli alışveriş</a>
            <a href="/ilan-yayin-kurallari">İlan yayın kuralları</a>
            <a href="/sikca-sorulan-sorular">Sık sorulan sorular</a>
            <a href="/kvkk">KVKK ve Gizlilik</a>
            <a href="/uyelik-sozlesmesi">Üyelik sözleşmesi</a>
            <a href="/kullanim-kosullari">Kullanım koşulları</a>
            <a href="/cerez-politikasi">Çerez politikası</a>
            {loggedIn ? (
              <a href="/panel">Panelim</a>
            ) : (
              <a href="/giris">Giriş yap</a>
            )}
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© 2026 Motomototo</span>
          <span>Türkiye · TL · <a href="/demo" style={{ textDecoration: "underline" }}>Görsel kaynakları</a></span>
        </div>
      </footer>
      <HomeAnimations />
    </>
  );
}
