"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Calendar,
  Cog,
  Fuel,
  Gauge,
  Heart,
  Menu,
  Plus,
  Search,
  X,
} from "lucide-react";
import QuickListingModal from "./QuickListingModal";

type Listing = {
  id: string;
  category: string;
  brand: string;
  model: string;
  year: number;
  km: string;
  unit: string;
  fuel: string;
  gear: string;
  city: string;
  price: string;
  image: string;
  isFeatured: boolean;
  isCorporateVerified: boolean;
  orgName: string | null;
};

const CATEGORIES = [
  "Tümü",
  "Otomobil",
  "Motosiklet",
  "Ticari araç",
  "Kamyon & çekici",
  "Karavan",
  "Tarım traktörü",
  "Diğer araçlar",
];

const nf = new Intl.NumberFormat("tr-TR");

function HeroVitrin({ listings }: { listings: Listing[] }) {
  const pool = listings.slice(0, 12);
  const [idx, setIdx] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setIdx((i) => (i + 1) % Math.max(pool.length, 1));
    }, 3200);
  };

  useEffect(() => {
    if (pool.length < 2) return;
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [pool.length]);

  if (pool.length === 0) {
    return (
      <div className="hv-wrap">
        <div className="hv-empty">
          <span className="hv-empty-icon">🚗</span>
          <b>Henüz ilan yok</b>
          <p>İlk ilanı siz verin!</p>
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
        <span className="hv-label">CANLI İLANLAR</span>
        <span className="hv-count">{pool.length} ilan</span>
      </div>

      {/* Ana kart */}
      <div className="hv-main-card" key={cur.id}>
        <div className="hv-main-img">
          <img src={cur.image || "/placeholder-car.svg"} alt={`${cur.brand} ${cur.model}`} />
          {cur.isCorporateVerified && (
            <span className="hv-corp-badge">✓ Onaylı</span>
          )}
          {cur.isFeatured && (
            <span className="hv-feat-badge">VİTRİN</span>
          )}
        </div>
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
          <div className="hv-main-price">
            {Number(cur.price || 0).toLocaleString("tr-TR")} ₺
          </div>
          <a href={`/ilan/${cur.id}`} className="hv-main-link">İlanı İncele →</a>
        </div>
      </div>

      {/* Küçük kartlar */}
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

      {/* Dots */}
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
  initialListings?: Listing[];
}) {
  /* ── Filtre durumu ── */
  const [cat, setCat] = useState("Tümü");
  const [city, setCity] = useState("Tüm şehirler");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("default");

  /* ── UI durumu ── */
  const [favs, setFavs] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  /* ── Canlı ilan listesi (Supabase'den gelenler + yeni eklenenler) ── */
  const [liveListings, setLiveListings] = useState<Listing[]>(initialListings);

  /* Yeni ilan eklenince çağrılır, sayfa yenilenmez */
  const handleListingAdded = useCallback((newListing: Listing) => {
    setLiveListings((prev) => [newListing, ...prev]);
  }, []);

  const cities = useMemo(
    () =>
      Array.from(
        new Set(liveListings.map((i) => i.city).filter((c): c is string => Boolean(c)))
      ).sort((a, b) => a.localeCompare(b, "tr")),
    [liveListings]
  );

  const list = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase("tr-TR");
    const out = liveListings.filter((i) => {
      if (cat !== "Tümü" && i.category !== cat) return false;
      if (city !== "Tüm şehirler" && i.city !== city) return false;
      if (
        needle &&
        !`${i.brand} ${i.model} ${i.year}`.toLocaleLowerCase("tr-TR").includes(needle)
      )
        return false;
      return true;
    });
    const price = (x: Listing) => Number(x.price) || 0;
    if (sort === "price_asc") out.sort((a, b) => price(a) - price(b));
    if (sort === "price_desc") out.sort((a, b) => price(b) - price(a));
    if (sort === "year_desc")
      out.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
    return out;
  }, [liveListings, cat, city, q, sort]);

  const reset = () => {
    setCat("Tümü");
    setCity("Tüm şehirler");
    setQ("");
    setSort("default");
  };

  const toggleFav = (id: string) =>
    setFavs((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const goToListings = () =>
    document.getElementById("ilanlar")?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      {/* ── Hızlı İlan Ver Modal ── */}
      <QuickListingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onListingAdded={handleListingAdded}
      />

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
              MOTOMOT<span style={{color:"#d23a2f"}}>OTO</span>
              <small>ARAÇ PAZARYERİ</small>
            </span>
          </a>
          <nav>
            <a className="active" href="#ilanlar">Araç bul</a>
            <a href="/kurumsal-basvuru">Kurumsal</a>
            <a href="/guvenli-alisveris">Güvenli alışveriş</a>
          </nav>
          <div className="nav-actions">
            <a href="/giris" className="login">Giriş yap</a>
            <button
              type="button"
              className="sell"
              onClick={() => setModalOpen(true)}
            >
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
            <a href="#ilanlar">Araç bul</a>
            <a href="/kurumsal-basvuru">Kurumsal</a>
            <a href="/guvenli-alisveris">Güvenli alışveriş</a>
            <a href="/giris">Giriş yap</a>
            <button
              type="button"
              className="mobile-cta"
              onClick={() => { setMenu(false); setModalOpen(true); }}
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

            {/* Sol — metin */}
            <div className="hero-content">
              <div className="eyebrow">
                <span />
                ARAÇ İLAN PLATFORMU
              </div>
              <h1>
                Doğru araç,
                <br />
                <em>doğru yerde.</em>
              </h1>
              <p>
                Bireysel ve kurumsal satıcıların araç ilanlarını tek yerde
                inceleyin. Marka, model ve şehre göre filtreleyin, ücretsiz ilan
                verin.
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="hero-ilan-btn"
                  onClick={() => setModalOpen(true)}
                >
                  <Plus size={18} />
                  Hızlı İlan Ver
                </button>
                <a href="/kurumsal-basvuru" className="hero-corp-btn">
                  <Building2 size={16} />
                  Kurumsal Başvuru
                </a>
              </div>
              <div className="hero-note">
                <Search size={16} />
                Marka, model ve şehre göre anında filtreleyin
              </div>
            </div>

            {/* Sağ — dönen vitrin */}
            <HeroVitrin listings={liveListings} />

          </div>
        </section>

        {/* ── Arama Paneli ── */}
        <div className="wrap search-wrap">
          <div className="search-panel">
            <div className="search-tabs">
              <span className="selected">
                <i className="tab-dot" />
                Araç ara
              </span>
            </div>
            <div className="search-fields">
              <label className="field">
                <span>KATEGORİ</span>
                <select value={cat} onChange={(e) => setCat(e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>MARKA / MODEL / YIL</span>
                <input
                  placeholder="Örn. BMW 520i, 2023"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </label>
              <label className="field">
                <span>ŞEHİR</span>
                <select value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="Tüm şehirler">Tüm şehirler</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <button type="button" className="search-btn" onClick={goToListings}>
                <Search size={18} /> İlanları gör
              </button>
            </div>
            <div className="search-bottom">
              {/* aria-live: yeni ilan eklenince sayaç anında güncellenir */}
              <span aria-live="polite" aria-atomic="true">
                <b>{liveListings.length}</b> aktif ilan
              </span>
              <button
                type="button"
                className="search-quick-ilan"
                onClick={() => setModalOpen(true)}
              >
                <Plus size={13} /> Hızlı İlan Ver
              </button>
            </div>
          </div>
        </div>

        {/* ── Güven şeridi ── */}
        <section className="wrap trust-row">
          <div>
            <span className="trust-icon"><Gauge /></span>
            <div>
              <b>Net ilan bilgileri</b>
              <small>Fiyat, kilometre ve araç bilgileri tek kartta</small>
            </div>
          </div>
          <div>
            <span className="trust-icon"><Search /></span>
            <div>
              <b>Hızlı arama</b>
              <small>Kategori, marka, model ve şehre göre filtreleme</small>
            </div>
          </div>
          <div>
            <span className="trust-icon"><Building2 /></span>
            <div>
              <b>Kurumsal satıcılar</b>
              <small>Galeriler için kurumsal hesap başvurusu</small>
            </div>
          </div>
          <div>
            <span className="trust-icon"><Heart /></span>
            <div>
              <b>Favoriler</b>
              <small>Beğendiğiniz ilanları işaretleyin</small>
            </div>
          </div>
        </section>

        {/* ── İlanlar ── */}
        <section className="wrap listings" id="ilanlar">
          <div className="section-head">
            <div>
              <div className="eyebrow dark">
                <span />
                İLANLAR
              </div>
              <h2>
                Güncel <em>araç ilanları</em>
              </h2>
              <p>Bireysel ve kurumsal satıcıların ilanları</p>
            </div>
          </div>

          <div className="listing-tools">
            {/* Canlı sayaç */}
            <span aria-live="polite" aria-atomic="true">
              {list.length} ilan gösteriliyor
            </span>
            <div>
              <select
                className="currency"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sıralama"
              >
                <option value="default">Sıralama: Öne çıkanlar</option>
                <option value="price_asc">Fiyat: En düşük</option>
                <option value="price_desc">Fiyat: En yüksek</option>
                <option value="year_desc">Model yılı: En yeni</option>
              </select>
              <button type="button" className="filter" onClick={reset}>
                Filtreleri temizle
              </button>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="empty">
              {liveListings.length === 0
                ? "Henüz yayında ilan yok. "
                : "Bu kriterlere uygun ilan bulunamadı. "}
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                style={{ color: "var(--red)", fontWeight: 700, background: "none", border: 0, cursor: "pointer", fontSize: "inherit" }}
              >
                Ücretsiz ilan ver →
              </button>
            </div>
          ) : (
            <div className="car-grid">
              {list.map((i) => {
                const saved = favs.includes(i.id);
                /* Kart etiketi: öne çıkan > onaylı kurumsal > yeni (boşsa hiç göstermez) */
                const tag = i.isFeatured
                  ? "VİTRİN"
                  : i.isCorporateVerified
                  ? "ONAYLI GALERİ"
                  : null;

                return (
                  <article key={i.id} className="car-card">
                    <div className="car-image">
                      <a
                        href={`/ilan/${i.id}`}
                        style={{ display: "block", height: "100%" }}
                        aria-label={`${i.brand} ${i.model} ilanını aç`}
                      >
                        <img
                          src={i.image || "/placeholder-car.svg"}
                          alt={`${i.year} ${i.brand} ${i.model}`}
                          loading="lazy"
                        />
                      </a>
                      {tag && <span className="car-tag">{tag}</span>}
                      <button
                        type="button"
                        className={saved ? "fav saved" : "fav"}
                        aria-label={saved ? "Favorilerden çıkar" : "Favorilere ekle"}
                        onClick={() => toggleFav(i.id)}
                      >
                        <Heart size={18} fill={saved ? "currentColor" : "none"} />
                      </button>
                    </div>

                    <div className="car-info">
                      <div className="car-brand">
                        {i.category} · {i.city || "Türkiye"}
                      </div>
                      <h3>
                        <a href={`/ilan/${i.id}`}>
                          {i.brand} {i.model}
                        </a>
                      </h3>
                      <div className="specs">
                        <span><Calendar size={14} /> {i.year}</span>
                        <span><Gauge size={14} /> {i.km} {i.unit}</span>
                      </div>
                      <div className="specs second">
                        <span><Fuel size={14} /> {i.fuel || "-"}</span>
                        <span><Cog size={14} /> {i.gear || "-"}</span>
                      </div>

                      {/* Kurumsal satıcı bilgisi + rozet */}
                      {i.orgName && (
                        <div className="car-org">
                          {i.isCorporateVerified && (
                            <BadgeCheck size={13} className="corp-verified-icon" />
                          )}
                          <span>{i.orgName}</span>
                        </div>
                      )}

                      <div className="car-foot">
                        <b>{Number(i.price || 0).toLocaleString("tr-TR")} ₺</b>
                        <span>
                          {i.isCorporateVerified
                            ? "Kurumsal"
                            : i.orgName
                            ? "Galeri"
                            : "Bireysel"}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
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
                MOTOMOT<span style={{color:"#f0786d"}}>OTO</span>
                <small>ARAÇ PAZARYERİ</small>
              </span>
            </a>
            <p>Türkiye genelindeki bireysel ve kurumsal araç ilanları.</p>
          </div>
          <div>
            <b>Keşfet</b>
            <a href="#ilanlar">Araç bul</a>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              style={{ background: "none", border: 0, color: "#a9b7c8", fontSize: 14, cursor: "pointer", textAlign: "left", padding: 0 }}
            >
              İlan ver
            </button>
          </div>
          <div>
            <b>Kurumsal</b>
            <a href="/kurumsal-basvuru">Kurumsal başvuru</a>
          </div>
          <div>
            <b>Yardım</b>
            <a href="/guvenli-alisveris">Güvenli alışveriş</a>
            <a href="/kvkk">KVKK ve Gizlilik</a>
            <a href="mailto:destek@motomototo.com.tr">İletişim</a>
            <a href="/giris">Giriş yap</a>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© 2026 Motomototo</span>
          <span>Türkiye · TL</span>
        </div>
      </footer>
    </>
  );
}
