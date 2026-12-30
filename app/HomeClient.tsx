"use client";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";

import { useCallback, useEffect, useMemo, useRef, useState, type SyntheticEvent } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  BadgeCheck,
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
import HeroBanner from "./components/HeroBanner";
import SpotlightCard from "./components/SpotlightCard";
import HomeAnimations from "./components/HomeAnimations";
import CountUp from "./components/CountUp";
import { scrollToId } from "@/lib/scroll";
import { useFavorites } from "@/lib/favorites";
import { saveSearch } from "@/lib/savedSearches";
import { fetchHomeListings, HOME_PAGE_SIZE } from "@/lib/homeListings";
import { MODELS_BY_BRAND } from "@/lib/carModels";
import { DISTRICTS_BY_PROVINCE } from "@/lib/districts";
import {
  BRAND_OPTIONS,
  CATEGORY_OPTIONS,
  FUEL_OPTIONS,
  GEAR_OPTIONS,
  PROVINCES,
  formatDate,
  formatPrice,
  parseCity,
  type ListingCard,
} from "@/lib/listings";

/* Hızlı İlan modalı yalnızca girişli kullanıcıda ve sayfa açıldıktan sonra yüklenir. */
const QuickListingModal = dynamic(() => import("./QuickListingModal"), { ssr: false });

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, "tr")
  );
}

/** Yüklenemeyen ilan fotoğrafı yerine yedek görseli gösterir. */
function onImgError(e: SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (!img.src.endsWith("/placeholder-car.svg")) {
    img.src = "/placeholder-car.svg";
  }
}

function toNumberOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
export default function HomeClient({
  initialListings = [],
}: {
  initialListings?: ListingCard[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pick = (k: string) => searchParams.get(k) || "";
  /* ── Filtre durumu ── */
  const [category, setCategory] = useState(() => pick("category") || "Tümü");
  const [q, setQ] = useState(() => pick("q"));
  const [brand, setBrand] = useState(() => pick("brand"));
  const [model, setModel] = useState(() => pick("model"));
  const [province, setProvince] = useState(() => pick("province"));
  const [district, setDistrict] = useState(() => pick("district"));
  const [priceMin, setPriceMin] = useState(() => pick("priceMin"));
  const [priceMax, setPriceMax] = useState(() => pick("priceMax"));
  const [currencyFilter, setCurrencyFilter] = useState(() => pick("currency"));
  const [yearMin, setYearMin] = useState(() => (pick("year") || pick("yearMin")));
  const [yearMax, setYearMax] = useState(() => (pick("year") || pick("yearMax")));
  const [kmMin, setKmMin] = useState(() => pick("kmMin"));
  const [kmMax, setKmMax] = useState(() => pick("kmMax"));
  const [fuel, setFuel] = useState(() => pick("fuel"));
  const [gear, setGear] = useState(() => pick("gear"));
  const [seller, setSeller] = useState(() => pick("seller"));
  const [sort, setSort] = useState(() => pick("sort") || "default");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(() =>
    ["district", "yearMin", "yearMax", "kmMin", "kmMax", "fuel", "gear", "seller", "priceMin", "priceMax", "model", "currency"].some((k) => pick(k))
  );
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── UI durumu ── */
  const { favs, toggle } = useFavorites();
  const [menu, setMenu] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  /* ── Giriş durumu: üst menüde "Panelim" yalnızca girişliyken görünür ── */
  useEffect(() => {
    let active = true;
    let sub: { subscription: { unsubscribe: () => void } } | null = null;
    let idleId: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    /* Tarayıcıda kayıtlı oturum yoksa Supabase istemcisi hiç indirilmez. */
    const hasStoredSession = () => {
      try {
        for (let i = 0; i < window.localStorage.length; i++) {
          const key = window.localStorage.key(i);
          if (key && key.startsWith("sb-") && key.includes("-auth-token")) return true;
        }
      } catch {
        /* depolama kapalıysa oturum yok sayılır */
      }
      return false;
    };
    if (!hasStoredSession()) return;

    const start = async () => {
      const { supabase } = await import("@/lib/supabase");
      if (!active) return;
      supabase.auth.getSession().then(({ data }) => {
        if (active) setLoggedIn(!!data.session);
      });
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setLoggedIn(!!session);
      });
      sub = data;
    };

    /* Supabase istemcisi sayfanın ilk yüklemesini bekletmesin: boşta kalınca yüklenir. */
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(() => void start(), { timeout: 2000 });
    } else {
      timer = setTimeout(() => void start(), 800);
    }

    return () => {
      active = false;
      if (idleId !== null && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      if (timer) clearTimeout(timer);
      sub?.subscription.unsubscribe();
    };
  }, []);

  const [liveListings, setLiveListings] = useState<ListingCard[]>(initialListings);
  const [hasMore, setHasMore] = useState(initialListings.length >= HOME_PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const nextOffset = useRef(initialListings.length);

  const handleListingAdded = useCallback((newListing: ListingCard) => {
    setLiveListings((prev) => [newListing, ...prev]);
  }, []);

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const from = nextOffset.current;
      const next = await fetchHomeListings(from, from + HOME_PAGE_SIZE - 1);
      nextOffset.current = from + next.length;
      setLiveListings((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...next.filter((n) => !seen.has(n.id))];
      });
      setHasMore(next.length === HOME_PAGE_SIZE);
    } catch {
      setLoadMoreError("İlanlar şu an yüklenemedi. Lütfen tekrar deneyin.");
    }
    setLoadingMore(false);
  };

  useEffect(() => {
    if (!loggedIn) return;
    if (window.location.hash !== "#hizli-ilan") return;
    const t = setTimeout(() => scrollToId("hizli-ilan", -16), 350);
    return () => clearTimeout(t);
  }, [loggedIn]);

  useEffect(() => {
    const hasParams = searchParams.toString().length > 0;
    if (!hasParams) return;
    if (!window.location.hash) {
      const t = setTimeout(() => scrollToId("arama"), 150);
      return () => clearTimeout(t);
    }
    const target = window.location.hash.slice(1);
    const first = setTimeout(() => scrollToId(target), 350);
    const fix = setTimeout(() => {
      const el = document.getElementById(target);
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top < -4 || top > 120) scrollToId(target);
    }, 1700);
    return () => {
      clearTimeout(first);
      clearTimeout(fix);
    };
  }, [searchParams]);

  /* ── Seçenekler: yalnızca yayındaki ilanlardan türetilir ── */
  const brandOptions = useMemo(
    () =>
      uniqueSorted([
        ...BRAND_OPTIONS,
        brand,
        ...liveListings.map((i) => i.brand),
      ]),
    [liveListings, brand]
  );

  const modelOptions = useMemo(() => {
    if (!brand) return [];
    return uniqueSorted([
      model,
      ...(MODELS_BY_BRAND[brand] ?? []),
      ...liveListings.filter((i) => i.brand === brand).map((i) => i.model),
    ]);
  }, [liveListings, brand, model]);

  const provinceOptions = useMemo(
    () =>
      uniqueSorted([
        ...PROVINCES,
        province,
        ...liveListings.map((i) => parseCity(i.city).province),
      ]),
    [liveListings, province]
  );

  const districtOptions = useMemo(() => {
    return uniqueSorted([
      district,
      ...(province ? DISTRICTS_BY_PROVINCE[province] ?? [] : []),
    ]);
  }, [province, district]);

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
      currencyFilter,
      yearMin,
      yearMax,
      kmMin,
      kmMax,
      fuel,
      gear,
      seller,
    ];
    return values.filter((v) => String(v).trim() !== "").length;
  }, [category, q, brand, model, province, district, priceMin, priceMax, currencyFilter, yearMin, yearMax, kmMin, kmMax, fuel, gear, seller]);

  const handleSaveSearch = () => {
    if (activeFilterCount === 0 && sort === "default") {
      setSaveNotice("Önce bir filtre seçin");
    } else {
      const entry = saveSearch({
        category, q, brand, model, province, district,
        priceMin, priceMax, currency: currencyFilter, yearMin, yearMax, kmMin, kmMax,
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
        const hay = `${i.brand} ${i.model} ${i.year} ${i.city} ${i.category} ${i.fuel} ${i.gear} ${i.id}`.toLocaleLowerCase("tr-TR");
        if (!hay.includes(needle)) return false;
      }

      const price = Number(i.price) || 0;
      if (currencyFilter && i.currency !== currencyFilter) return false;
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
  }, [liveListings, category, q, brand, model, province, district, priceMin, priceMax, currencyFilter, yearMin, yearMax, kmMin, kmMax, fuel, gear, seller, sort, onlyFavs, favs]);

  const reset = () => {
    setCategory("Tümü");
    setQ("");
    setBrand("");
    setModel("");
    setProvince("");
    setDistrict("");
    setPriceMin("");
    setPriceMax("");
    setCurrencyFilter("");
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
      router.push("/giris");
    }
  };

  return (
    <>
      <div className="topline">
        <div className="wrap topline-inner">
          <span>Türkiye genelinde araç ilanları</span>
        </div>
      </div>

      <header className="header">
        <div className="wrap nav">
          <Link className="logo" href="/" aria-label="Motomototo ana sayfa">
            <span className="logo-mark">M</span>
            <span>
              MOTOMOT<span style={{ color: "#DB3000" }}>OTO</span>
              <small>ARAÇ PAZARYERİ</small>
            </span>
          </Link>
          <nav>
            <a className="active" href="#ilanlar">Vitrin</a>
            <a href="#arama">Gelişmiş arama</a>
            <a href="/kurumsal-basvuru">Kurumsal</a>
            <a href="/guvenli-alisveris">Güvenli alım satım</a>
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
            <a href="/guvenli-alisveris">Güvenli alım satım</a>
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
        <HeroBanner
          key={`${brand}|${model}`}
          brands={brandOptions}
          brand={brand}
          model={model}
          listingModels={liveListings.map((i) => ({
            brand: i.brand,
            model: i.model,
          }))}
        />

        {/* ── Gelişmiş Arama Paneli ── */}
        <section className="wrap search-wrap" id="arama" aria-labelledby="arama-baslik">
          <h2 id="arama-baslik" className="sr-only">Araç arama ve filtreler</h2>
          <div className="vsearch-panel">
            <div className="vsearch-top">
              <div className="vsearch-cats" role="group" aria-label="Araç türü">
                {["Tümü", ...CATEGORY_OPTIONS].map((c) => {
                  const soon =
                    c !== "Tümü" && !liveListings.some((i) => i.category === c);
                  const isActive = category === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      className={`vsearch-chip${isActive ? " active" : ""}${soon ? " soon" : ""}`}
                      aria-pressed={isActive}
                      disabled={soon && !isActive}
                      title={soon ? `${c}: yakında` : undefined}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                      {soon && <span className="vsearch-soon">Yakında</span>}
                    </button>
                  );
                })}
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
                    placeholder="Örn. BMW 520i, 2023"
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
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    setDistrict("");
                  }}
                >
                  <option value="">Tüm iller</option>
                  {provinceOptions.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>

              <button type="button" className="search-btn vsearch-submit" onClick={goToListings}>
                <Search size={18} /> İlanları gör
              </button>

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
            </div>

            {showAdvanced && (
              <div className="vsearch-adv">
                <label className="vsearch-field">
                  <span>İLÇE</span>
                  <select
                    value={district}
                    disabled={!province && !district}
                    onChange={(e) => setDistrict(e.target.value)}
                  >
                    <option value="">
                      {province || district ? "Tüm ilçeler" : "Önce il seçin"}
                    </option>
                    {districtOptions.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </label>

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
                  <span>PARA BİRİMİ</span>
                  <select value={currencyFilter} onChange={(e) => setCurrencyFilter(e.target.value)}>
                    <option value="">Tümü</option>
                    <option value="TRY">TL (₺)</option>
                    <option value="EUR">EUR (€)</option>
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
              </div>
            </div>
          </div>
        </section>

        {/* ── Vitrin ── */}
        <section className="wrap listings vit-section" id="ilanlar">
          <div className="section-head">
            <h2>Öne çıkan ilanlar</h2>
          </div>

          <div className="listing-tools vit-tools">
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
            liveListings.length === 0 ? (
              <div className="vit-empty vit-empty-first">
                <div className="vit-empty-icon"><Car size={34} /></div>
                <b>İlk ilanı siz verin</b>
                <p>
                  Henüz yayında ilan yok. İlk aracınızı ücretsiz ekleyerek
                  vitrini siz açın.
                </p>
                <div className="vit-empty-actions">
                  <button type="button" className="hero-ilan-btn" onClick={openQuickListing}>
                    <Plus size={16} /> İlk ilanı ver
                  </button>
                </div>
              </div>
            ) : (
              <div className="vit-empty">
                <div className="vit-empty-icon"><Car size={34} /></div>
                <b>
                  {onlyFavs && favs.length === 0
                    ? "Henüz favori ilanınız yok."
                    : "Bu filtrelere uygun ilan bulunamadı."}
                </b>
                <p>
                  {onlyFavs && favs.length === 0
                    ? "Beğendiğiniz ilanları kalp simgesiyle kaydedin."
                    : "Filtreleri değiştirin ya da temizleyin."}
                </p>
                <div className="vit-empty-actions">
                  <button type="button" className="vit-empty-clear" onClick={reset}>
                    <RotateCcw size={14} /> Filtreleri temizle
                  </button>
                  <button type="button" className="hero-ilan-btn" onClick={openQuickListing}>
                    <Plus size={16} /> Ücretsiz ilan ver
                  </button>
                </div>
              </div>
            )
          ) : (
            <>
            <div className="vit-grid">
              {list.map((i) => {
                const saved = favs.includes(i.id);
                const badge = i.isFeatured
                  ? { cls: "feat", label: "Öne çıkan" }
                  : i.isCorporateVerified
                  ? { cls: "corp", label: "Onaylı Galeri" }
                  : null;
                const loc = parseCity(i.city);
                return (
                  <article key={i.id} className="vit-card">
                    <div className="vit-media">
                      <a
                        href={`/ilan/${i.id}`}
                        aria-label={`${i.year} ${i.brand} ${i.model} ilanını aç`}
                      >
                        <Image
                          src={i.image || "/placeholder-car.svg"}
                          alt={`${i.year} ${i.brand} ${i.model}`}
                          fill
                          quality={90}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          onError={onImgError}
                        />
                      </a>
                      {badge && (
                        <span className={`vit-status ${badge.cls}`}>
                          <i /> {badge.label}
                        </span>
                      )}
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
            {(hasMore || loadMoreError) && (
              <div className="vit-more">
                {loadMoreError && <p role="alert">{loadMoreError}</p>}
                {hasMore && (
                  <button type="button" onClick={loadMore} disabled={loadingMore}>
                    {loadingMore ? "Yükleniyor…" : "Daha fazla ilan göster"}
                  </button>
                )}
              </div>
            )}
            </>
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
              <small>Marka, model, fiyat, yıl, km ve il filtresi</small>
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

        {/* ── Kurumsal bant (galerilere özel avantajlar) ── */}
        <a className="wrap corp-band" href="/kurumsal-basvuru" aria-label="Kurumsal galeri başvurusu">
          <span className="corp-band-copy">
            <b>Kurumsal galeri misiniz?</b>
            <span className="corp-band-sub">Sınırsız ilan · Mağaza sayfası · <em>Onaylı galeri rozeti</em></span>
          </span>
          <span className="corp-band-btn">
            Kurumsal başvuru <ArrowRight size={16} />
          </span>
        </a>
      </main>

      <footer>
        <div className="wrap footer-main">
          <div className="footer-brand">
            <Link className="logo light" href="/" aria-label="Motomototo ana sayfa">
              <span className="logo-mark">M</span>
              <span>
                MOTOMOT<span style={{ color: "#DB3000" }}>OTO</span>
                <small>ARAÇ PAZARYERİ</small>
              </span>
            </Link>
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
              <Link key={c} href={`/?category=${encodeURIComponent(c)}`}>{c} ilanları</Link>
            ))}
            <Link href={`/?gear=${encodeURIComponent("Otomatik")}`}>Otomatik vitesli araçlar</Link>
            <Link href={`/?fuel=${encodeURIComponent("Elektrik")}`}>Elektrikli araçlar</Link>
          </div>
          <div>
            <h3>Kurumsal</h3>
            <a href="/kurumsal-basvuru">Kurumsal başvuru</a>
            <a href="/hakkimizda">Hakkımızda</a>
            <a href="/iletisim">İletişim</a>
          </div>
          <div>
            <h3>Yardım</h3>
            <a href="/guvenli-alisveris">Güvenli alım satım</a>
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
          <span>Türkiye · TL</span>
        </div>
      </footer>
      <HomeAnimations />
    </>
  );
}
