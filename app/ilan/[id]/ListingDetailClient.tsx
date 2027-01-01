"use client";
import Link from "next/link";
import Image from "next/image";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import {
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cog,
  ExternalLink,
  Flag,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  Maximize2,
  MessageSquare,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useFavorites } from "@/lib/favorites";
import VehicleDiagram from "@/app/VehicleDiagram";
import DetailAnimations from "./DetailAnimations";
import { lockScroll } from "@/lib/scroll";
import VehiclePartLists from "@/app/VehiclePartLists";
import { recordListingView } from "@/lib/savedSearches";
import {
  formatDate,
  formatPrice,
  parseCity,
  type SimilarListing,
} from "@/lib/listings";
import {
  countParts,
  VEHICLE_PARTS,
  type PartState,
  type VehicleConditionData,
} from "@/lib/vehicleCondition";
import { FEATURE_GROUPS, type ListingDetailsData } from "@/lib/listingDetails";

export interface FullListingDetail {
  id: string;
  listing_no?: number | null;
  user_id?: string | null;
  category: string;
  brand: string;
  model: string;
  description?: string | null;
  year: number;
  mileage: number;
  fuel_type: string;
  transmission: string;
  price: number;
  currency: string;
  city: string;
  created_at: string;
  organization_id?: string | null;
  status?: string;
  listing_media: {
    id: string;
    storage_key: string;
    sort_order: number;
    is_cover: boolean;
  }[];
}

export type SellerInfo = {
  type: "Bireysel" | "Galeri";
  name: string;
  verified: boolean;
};

type Props = {
  listing: FullListingDetail;
  media: { id: string; url: string }[];
  seller: SellerInfo;
  similar: SimilarListing[];
  condition?: VehicleConditionData | null;
  details?: ListingDetailsData | null;
  sellerRating?: number | null;
  sellerRatingCount?: number;
};

const REPORT_REASONS = [
  "İlanda belirtilen ürün/hizmet satılmış ya da kiralanmış",
  "İlan kategorisi hatalı",
  "İlan bilgileri hatalı veya yanlış",
  "İlan birden fazla kere yayımlanmış",
  "Diğer",
];

export default function ListingDetailClient({ listing, media, seller, similar, condition, details, sellerRating, sellerRatingCount }: Props) {
  const { favs, toggle } = useFavorites();
  const images = media.length > 0 ? media : [{ id: "placeholder", url: "/placeholder-car.svg" }];

  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const [showPhone, setShowPhone] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [phoneLoaded, setPhoneLoaded] = useState(false);
  const [phoneLoading, setPhoneLoading] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDetail, setReportDetail] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportSent, setReportSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [ratingBusy, setRatingBusy] = useState(false);
  const [ratingMsg, setRatingMsg] = useState<string | null>(null);
  const [ratingCount, setRatingCount] = useState(sellerRatingCount || 0);
  const [ratingAvg, setRatingAvg] = useState<number | null>(sellerRating ?? null);

  const isHours = listing.category === "Tarım traktörü";
  const unit = isHours ? "saat" : "km";
  const title = `${listing.year} ${listing.brand} ${listing.model}`;
  const loc = parseCity(listing.city);
  const saved = favs.includes(listing.id);
  const status = listing.status || "active";
  const isActive = status === "active";
  const statusText =
    status === "active"
      ? "Yayında"
      : status === "sold"
        ? "Satıldı"
        : status === "passive"
          ? "Pasif"
          : status === "draft"
            ? "Taslak"
            : status;

  const next = useCallback(
    () => {
      setActive((i) => (i + 1) % images.length);
    },
    [images.length]
  );
  const prev = useCallback(
    () => {
      setActive((i) => (i - 1 + images.length) % images.length);
    },
    [images.length]
  );

  /* Görüntülenme kaydı: tarayıcıda bir kez, veritabanında bir kez */
  useEffect(() => {
    recordListingView(listing.id);
    (async () => {
      try {
        const viewKey = `mm_view_${listing.id}`;
        if (sessionStorage.getItem(viewKey)) return;
        const { data: sess } = await supabase.auth.getSession();
        const { error } = await supabase.from("listing_views").insert([
          { listing_id: listing.id, viewer_id: sess.session?.user.id ?? null },
        ]);
        if (!error) sessionStorage.setItem(viewKey, "1");
      } catch {
        /* tablo yoksa sessizce geç */
      }
    })();
  }, [listing.id]);

  /* Şikayet penceresi: Escape ile kapatma, arka plan kaydırma kilidi */
  useEffect(() => {
    if (!reportOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setReportOpen(false);
    };
    document.addEventListener("keydown", onKey);
    lockScroll(true);
    return () => {
      document.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [reportOpen]);

  const openReport = () => {
    setReportReason("");
    setReportDetail("");
    setReportError(null);
    setReportSent(false);
    setReportBusy(false);
    setReportOpen(true);
  };

  const submitReport = async (e: FormEvent) => {
    e.preventDefault();
    if (!reportReason) {
      setReportError("Lütfen şikayet nedeninizi belirtiniz.");
      return;
    }
    if (reportReason === "Diğer" && !reportDetail.trim()) {
      setReportError("Lütfen şikayet nedeninizi kısaca yazın.");
      return;
    }
    const reportKey = `mm_report_${listing.id}`;
    const last = localStorage.getItem(reportKey);
    if (last && Date.now() - Number(last) < 24 * 60 * 60 * 1000) {
      setReportError("Bu ilanı zaten şikayet ettiniz. 24 saat sonra tekrar deneyebilirsiniz.");
      return;
    }
    setReportBusy(true);
    setReportError(null);
    try {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        setReportError("Şikayet göndermek için giriş yapmalısınız.");
        setReportBusy(false);
        return;
      }
      const { error } = await supabase.from("listing_reports").insert([
        {
          listing_id: listing.id,
          reporter_id: sess.session.user.id,
          reason: reportReason,
          details: reportDetail.trim() || null,
        },
      ]);
      if (error) {
        setReportError("Şikayet şu an kaydedilemedi. Lütfen daha sonra tekrar deneyin.");
      } else {
        localStorage.setItem(reportKey, String(Date.now()));
        setReportSent(true);
      }
    } catch {
      setReportError("Şikayet şu an kaydedilemedi. Lütfen daha sonra tekrar deneyin.");
    }
    setReportBusy(false);
  };

  /* Işık kutusu: klavye ile gezinme, Escape ile kapatma, arka plan kaydırma kilidi */
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", onKey);
    lockScroll(true);
    return () => {
      document.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [lightbox, next, prev]);

  const togglePhone = async () => {
    if (showPhone) {
      setShowPhone(false);
      return;
    }
    if (!phoneLoaded) {
      setPhoneLoading(true);
      setShowPhone(true);
      const { data } = await supabase.rpc("get_seller_phone", {
        p_listing_id: listing.id,
      });
      setPhone(typeof data === "string" && data.trim() ? data : null);
      setPhoneLoaded(true);
      setPhoneLoading(false);
      return;
    }
    setShowPhone(true);
  };

  const d: ListingDetailsData = details || {};
  const volumeText = d.engineVolume
    ? /^\d+$/.test(d.engineVolume)
      ? `${Number(d.engineVolume).toLocaleString("tr-TR")} cm³`
      : d.engineVolume
    : "-";
  const attributes: { label: string; value: string }[] = [
    { label: "Yer", value: loc.district ? `${loc.province}, ${loc.district}` : loc.province || "Türkiye" },
    { label: "İlan No", value: listing.listing_no ? String(listing.listing_no) : listing.id },
    { label: "İlan Tarihi", value: formatDate(listing.created_at) },
    { label: "Marka", value: listing.brand },
    { label: "Model", value: listing.model },
    { label: "Yıl", value: String(listing.year) },
    { label: "Yakıt / Motor Tipi", value: listing.fuel_type || "-" },
    { label: "Vites", value: listing.transmission || "-" },
    { label: "Araç Durumu", value: d.vehicleCondition || "İkinci El" },
    { label: "KM", value: `${Number(listing.mileage).toLocaleString("tr-TR")} ${unit}` },
    { label: "Kasa Tipi", value: d.bodyType || "-" },
    { label: "Motor Gücü", value: d.enginePower ? `${d.enginePower} HP` : "-" },
    { label: "Motor Hacmi", value: volumeText },
    { label: "Çekiş", value: d.drive || "-" },
    { label: "Renk", value: d.color || "-" },
    { label: "Servis Garantisi", value: d.serviceWarranty || "-" },
    { label: "Ağır Hasar", value: d.heavyDamage || "-" },
    { label: "Plaka / Uyruk", value: d.plate || "Türkiye (TR) Plakalı" },
    { label: "Kimden", value: d.seller || (seller.type === "Galeri" ? "Galeriden" : "Sahibinden") },
    { label: "Takas", value: d.barter || "-" },
  ];

  const selectedFeatures = new Set(details?.features || []);
  const featureGroups = FEATURE_GROUPS.map((g) => ({
    title: g.title,
    items: g.items.filter((item) => selectedFeatures.has(item)),
  })).filter((g) => g.items.length > 0);

  const partEntries = Object.entries(condition?.parts || {}) as [string, PartState][];
  const expertise = condition?.expertise || null;
  const partCounts = countParts(condition?.parts || {});
  const markedCount = partEntries.length;
  const originalCount = Math.max(0, VEHICLE_PARTS.length - markedCount);
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "";

  const mapQuery = encodeURIComponent(
    [loc.province, loc.district, "Türkiye"].filter(Boolean).join(", ")
  );

  return (
    <>
      <main className="vd-page">
        <div className="vd-top">
          <div className="wrap vd-top-inner">
            <nav aria-label="Konum" className="vd-crumb">
              <Link href="/">Ana sayfa</Link>
              <span>/</span>
                             <Link href="/#ilanlar">{listing.category}</Link>
              <span>/</span>
              <span>{listing.brand} {listing.model}</span>
            </nav>
                         <Link href="/#ilanlar" className="vd-back">
              <ChevronLeft size={15} /> Tüm ilanlar
            </Link>
          </div>
        </div>

        <div className="wrap vd-layout">
          {/* ── Sol: galeri + bilgiler ── */}
          <div className="vd-left">
            <section className="vd-gallery" aria-label="Fotoğraf galerisi">
              <div className="vd-main-photo">
                <button
                  type="button"
                  className="vd-photo-btn"
                  onClick={() => setLightbox(true)}
                  aria-label="Fotoğrafı büyüt"
                >
                  <Image
                    src={images[active].url}
                    alt={`${title} fotoğraf ${active + 1}`}
                    fill
                    priority
                    fetchPriority="high"
                    quality={95}
                    sizes="(max-width: 768px) 100vw, 942px"
                  />
                </button>

                {images.length > 1 && (
                  <>
                    <button type="button" className="vd-nav prev" onClick={prev} aria-label="Önceki fotoğraf">
                      <ChevronLeft size={22} />
                    </button>
                    <button type="button" className="vd-nav next" onClick={next} aria-label="Sonraki fotoğraf">
                      <ChevronRight size={22} />
                    </button>
                    <span className="vd-counter">{active + 1} / {images.length}</span>
                  </>
                )}

                <button
                  type="button"
                  className="vd-expand"
                  onClick={() => setLightbox(true)}
                  aria-label="Tam ekran"
                >
                  <Maximize2 size={16} />
                </button>

                <span className={`vd-photo-status${isActive ? "" : " off"}`}><i /> {statusText}</span>
              </div>

              {images.length > 1 && (
                <div className="vd-thumbs">
                  {images.map((m, i) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`vd-thumb${i === active ? " active" : ""}`}
                      aria-label={`Fotoğraf ${i + 1} büyüt`}
                      aria-current={i === active}
                      onClick={() => {
                        setActive(i);
                        setLightbox(true);
                      }}
                    >
                      <Image src={m.url} alt={`${listing.brand} ${listing.model} önizleme ${i + 1}`} width={104} height={70} quality={95} loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="vd-box">
              <h2>Araç Bilgileri</h2>
              <div className="vd-attrs">
                {attributes.map((a) => (
                  <div key={a.label} className="vd-attr">
                    <span>{a.label}</span>
                    <strong>{a.value}</strong>
                  </div>
                ))}
              </div>
            </section>

            {featureGroups.length > 0 && (
              <section className="vd-box">
                <h2>İlan Özellikleri</h2>
                <div className="vd-feats">
                  {featureGroups.map((g) => (
                    <div key={g.title} className="vd-feat-group">
                      <h3>{g.title}</h3>
                      <div className="vd-feat-list">
                        {g.items.map((item) => (
                          <span key={item} className="vd-feat">
                            <Check size={13} /> {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(partEntries.length > 0 || expertise) && (
              <section className="vd-box">
                <h2>Araç durumu</h2>

                {partEntries.length > 0 && (
                  <>
                    <div className="vd-cond-summary">
                      <div className="vd-cond-stat original">
                        <b>{originalCount}</b>
                        <span>Orijinal parça</span>
                      </div>
                      <div className="vd-cond-stat local">
                        <b>{partCounts["Lokal Boyalı"]}</b>
                        <span>Lokal boyalı</span>
                      </div>
                      <div className="vd-cond-stat painted">
                        <b>{partCounts["Boyalı"]}</b>
                        <span>Boyalı</span>
                      </div>
                      <div className="vd-cond-stat changed">
                        <b>{partCounts["Değişen"]}</b>
                        <span>Değişen</span>
                      </div>
                    </div>
                    <div className="vd-cond-sub">Boyalı veya değişen parçalar</div>
                    <VehicleDiagram parts={Object.fromEntries(partEntries)} legend />
                    <p className="vd-cond-hint">
                      Renkli alanlar satıcının bildirdiği parçaları gösterir. İşaretlenmeyen
                      parçalar orijinal kabul edilir.
                    </p>
                    <VehiclePartLists parts={Object.fromEntries(partEntries)} />
                  </>
                )}

                {expertise && (
                  <div className={`vd-cond-exp${expertise.status === "var" ? " ok" : ""}`}>
                    <span className="vd-cond-exp-icon"><ShieldCheck size={18} /></span>
                    <div>
                      <strong>
                        {expertise.status === "var" ? "Ekspertiz raporu var" : "Ekspertiz raporu yok"}
                      </strong>
                      {(expertise.date || expertise.note) && (
                        <span>
                          {[expertise.date ? formatDate(expertise.date) : "", expertise.note || ""]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            <section className="vd-box">
              <h2>Araç açıklaması</h2>
              {listing.description && listing.description.trim() ? (
                <p className="vd-desc">{listing.description.trim()}</p>
              ) : (
                <div className="vd-desc-empty">
                  <span className="vd-desc-empty-icon"><MessageSquare size={20} /></span>
                  <div>
                    <strong>İlan açıklaması eklenmemiş</strong>
                    <p>
                      Satıcı bu araç için açıklama yazmadı. Aracın durumu ve fiyatı hakkında bilgi
                      almak için satıcıyla iletişime geçebilirsiniz.
                    </p>
                  </div>
                </div>
              )}
            </section>

            <section className="vd-box vd-loc">
              <h2>Konum bilgisi</h2>
              <div className="vd-loc-row">
                <span className="vd-loc-icon"><MapPin size={18} /></span>
                <div>
                  <strong>{loc.district ? `${loc.province}, ${loc.district}` : listing.city || "Türkiye"}</strong>
                  <span>İlan sahibinin belirttiği konum</span>
                </div>
                <a
                  className="vd-map-link"
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Haritada gör <ExternalLink size={13} />
                </a>
              </div>
            </section>
          </div>

          {/* ── Sağ: fiyat, satıcı, iletişim ── */}
          <aside className="vd-side">
            <div className="vd-side-card">
              <div className="vd-chips">
                <span>{listing.category}</span>
                <span><MapPin size={12} /> {listing.city || "Türkiye"}</span>
              </div>

              <h1>{title}</h1>

              <div className="vd-price-box">
                <span>Satış fiyatı</span>
                <div className="vd-price">{formatPrice(listing.price, listing.currency)}</div>
              </div>

              <div className="vd-quick">
                <span><Calendar size={14} /> {listing.year}</span>
                <span><Gauge size={14} /> {Number(listing.mileage).toLocaleString("tr-TR")} {unit}</span>
                <span><Fuel size={14} /> {listing.fuel_type || "-"}</span>
                <span><Cog size={14} /> {listing.transmission || "-"}</span>
              </div>

              <div className="vd-side-actions">
                <button
                  type="button"
                  className={saved ? "vd-fav saved" : "vd-fav"}
                  aria-pressed={saved}
                  onClick={() => toggle(listing.id)}
                >
                  <Heart size={17} fill={saved ? "currentColor" : "none"} />
                  {saved ? "Favorilerde" : "Favorilere ekle"}
                </button>
                <span className="vd-date"><Clock size={13} /> {formatDate(listing.created_at)}</span>
              </div>
            </div>

            <div className="vd-seller-panel">
              <div className="vd-seller-panel-head">
                <ShieldCheck size={15} /> Satıcı bilgileri
              </div>

              <div className="vd-seller">
                <span className="vd-seller-avatar">
                  {seller.type === "Galeri" ? <Building2 size={20} /> : <User size={20} />}
                </span>
                <div>
                  <strong>{seller.name}</strong>
                  <div className="vd-seller-badges">
                    <span className="vd-seller-badge">{seller.type}</span>
                    {seller.verified ? (
                      <span className="vd-verified"><BadgeCheck size={13} /> Onaylı galeri</span>
                    ) : (
                      <span className="vd-seller-note">
                        {seller.type === "Galeri" ? "Kurumsal satıcı" : "Bireysel satıcı"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {ratingCount > 0 && (
                <div className="vd-rating-summary">
                  <span className="vd-rating-stars" aria-label={`${ratingAvg} / 5`}>
                    {"★".repeat(Math.round(ratingAvg || 0))}
                    {"☆".repeat(5 - Math.round(ratingAvg || 0))}
                  </span>
                  <span className="vd-rating-text">
                    {ratingAvg} / 5 · {ratingCount} değerlendirme
                  </span>
                </div>
              )}

              <div className="vd-contact">
                {isActive ? (
                  <>
                    <button type="button" className="vd-btn primary" onClick={togglePhone}>
                      <Phone size={17} />
                      {showPhone
                        ? phoneLoading
                          ? "Yükleniyor..."
                          : phone || "Telefon bilgisi belirtilmemiş"
                        : "Satıcı telefonunu göster"}
                    </button>

                    <a className="vd-btn secondary" href={`/mesajlar?listingId=${listing.id}`}>
                      <MessageSquare size={17} /> Mesaj gönder
                    </a>
                  </>
                ) : (
                  <div className="vd-inactive-note">
                    Bu ilan {status === "sold" ? "satıldı" : "yayından kaldırıldı"}. Satıcıyla
                    iletişim kapalıdır.
                  </div>
                )}
              </div>

              <a href="/guvenli-alisveris" className="vd-safe">
                <ShieldCheck size={14} /> Güvenli alım satım ipuçları
              </a>

              <div className="vd-share">
                <span className="vd-share-label">Paylaş:</span>
                <a
                  className="vd-share-btn"
                  href={`https://wa.me/?text=${encodeURIComponent(`${title} - ${typeof window !== "undefined" ? window.location.href : ""}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
                <button
                  type="button"
                  className="vd-share-btn"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.href);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    } catch {
                      /* sessizce geç */
                    }
                  }}
                >
                  {copied ? "Kopyalandı" : "Bağlantıyı kopyala"}
                </button>
              </div>
            </div>

            <div className="vd-rating-form">
              <div className="vd-rating-form-title">Satıcıyı değerlendir</div>
              <div className="vd-rating-form-stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`vd-star-btn${myRating >= n ? " on" : ""}`}
                    onClick={() => setMyRating(n)}
                    aria-label={`${n} yıldız`}
                  >
                    ★
                  </button>
                ))}
              </div>
              {ratingMsg && <div className="vd-rating-msg">{ratingMsg}</div>}
              <button
                type="button"
                className="vd-btn secondary"
                disabled={ratingBusy || myRating === 0}
                onClick={async () => {
                  setRatingBusy(true);
                  setRatingMsg(null);
                  const { data } = await supabase.auth.getSession();
                  const uid = data.session?.user?.id;
                  if (!uid) {
                    setRatingMsg("Değerlendirme için giriş yapın.");
                    setRatingBusy(false);
                    return;
                  }
                  if (uid === listing.user_id) {
                    setRatingMsg("Kendi ilanınızı değerlendiremezsiniz.");
                    setRatingBusy(false);
                    return;
                  }
                  const { error } = await supabase.from("seller_ratings").upsert(
                    {
                      seller_id: listing.user_id,
                      rater_id: uid,
                      listing_id: listing.id,
                      score: myRating,
                    },
                    { onConflict: "seller_id,rater_id,listing_id" }
                  );
                  if (error) {
                    setRatingMsg("Değerlendirme kaydedilemedi.");
                  } else {
                    setRatingMsg("Değerlendirmeniz kaydedildi.");
                    setRatingCount((c) => c + 1);
                    setRatingAvg((a) => {
                      const old = a || 0;
                      const n = ratingCount;
                      return (old * n + myRating) / (n + 1);
                    });
                  }
                  setRatingBusy(false);
                }}
              >
                {ratingBusy ? "Kaydediliyor..." : "Gönder"}
              </button>
            </div>

            <button type="button" className="vd-report-btn" onClick={openReport}>
              <Flag size={14} /> İlan ile İlgili Şikayetim Var
            </button>
          </aside>
        </div>

        {/* ── Benzer ilanlar ── */}
        {similar.length > 0 && (
          <section className="wrap vd-similar">
            <div className="section-head">
              <div>
                <div className="eyebrow dark"><span />BENZER İLANLAR</div>
                <h2>Bunlar da <em>ilginizi çekebilir</em></h2>
              </div>
            </div>
            <div className="vd-sim-grid">
              {similar.map((s) => (
                <a key={s.id} className="vd-sim-card" href={`/ilan/${s.id}`}>
                  <div className="vd-sim-media">
                    <Image src={s.image} alt={`${s.year} ${s.brand} ${s.model}`} fill quality={95} sizes="(max-width: 768px) 100vw, 33vw" loading="lazy" />
                  </div>
                  <div className="vd-sim-body">
                    <h3>{s.brand} {s.model}</h3>
                    <div className="vd-sim-meta">
                      <span>{s.year}</span>
                      <span>{s.km} {s.unit}</span>
                      <span>{s.city || "Türkiye"}</span>
                    </div>
                    <b>{formatPrice(s.price, s.currency)}</b>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ── Mobil: telefon ve mesaj düğmeleri ekranın altında sabit ── */}
      {isActive && (
        <div className="vd-mobile-bar">
          {showPhone && phone ? (
            <a className="vd-btn primary" href={phoneHref}>
              <Phone size={17} /> {phone}
            </a>
          ) : (
            <button type="button" className="vd-btn primary" onClick={togglePhone}>
              <Phone size={17} />
              {showPhone && phoneLoading ? "Yükleniyor..." : "Telefonu göster"}
            </button>
          )}
          <a className="vd-btn secondary" href={`/mesajlar?listingId=${listing.id}`}>
            <MessageSquare size={17} /> Mesaj gönder
          </a>
        </div>
      )}

      <DetailAnimations />

      <footer style={{ background: "#0e2138", color: "#cdd7e3" }}>
        <div className="wrap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", padding: "22px 0", fontSize: 13 }}>
          <span>© 2026 Motomototo</span>
          <span style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <a href="/guvenli-alisveris" style={{ color: "#cdd7e3" }}>Güvenli alım satım</a>
            <a href="/kvkk" style={{ color: "#cdd7e3" }}>KVKK ve Gizlilik</a>
            <a href="mailto:destek@motomototo.com.tr" style={{ color: "#cdd7e3" }}>İletişim</a>
          </span>
        </div>
      </footer>

      {/* ── Şikayet penceresi ── */}
      {reportOpen && (
        <div
          className="vd-report-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vd-report-title"
          onClick={() => setReportOpen(false)}
        >
          <div className="vd-report" role="document" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
            <div className="vd-report-head">
              <div>
                <h2 id="vd-report-title">İlan ile İlgili Şikayetim Var</h2>
                <p>Lütfen şikayet nedeninizi belirtiniz.</p>
              </div>
              <button
                type="button"
                className="vd-report-close"
                onClick={() => setReportOpen(false)}
                aria-label="Kapat"
              >
                <X size={18} />
              </button>
            </div>

            {reportSent ? (
              <div className="vd-report-done">
                <p>Şikayetiniz bize ulaştı. İlanı inceleyip gerekli işlemi yapacağız.</p>
                <button type="button" className="vd-btn primary" onClick={() => setReportOpen(false)}>
                  Kapat
                </button>
              </div>
            ) : (
              <form className="vd-report-form" onSubmit={submitReport}>
                <div className="vd-report-opts" role="radiogroup" aria-label="Şikayet nedeni">
                  {REPORT_REASONS.map((r) => (
                    <label
                      key={r}
                      className={reportReason === r ? "vd-report-opt active" : "vd-report-opt"}
                    >
                      <input
                        type="radio"
                        name="report-reason"
                        value={r}
                        checked={reportReason === r}
                        onChange={() => {
                          setReportReason(r);
                          setReportError(null);
                        }}
                      />
                      <span>{r}</span>
                    </label>
                  ))}
                </div>

                <textarea
                  className="vd-report-text"
                  value={reportDetail}
                  onChange={(e) => {
                    setReportDetail(e.target.value);
                    setReportError(null);
                  }}
                  placeholder={
                    reportReason === "Diğer"
                      ? "Şikayet nedeninizi kısaca yazın"
                      : "Açıklama (isteğe bağlı)"
                  }
                  aria-label="Şikayet açıklaması"
                  rows={3}
                  maxLength={1000}
                />

                {reportError && (
                  <div className="vd-report-err" role="alert">
                    {reportError}
                  </div>
                )}

                <div className="vd-report-actions">
                  <button
                    type="button"
                    className="vd-btn secondary"
                    onClick={() => setReportOpen(false)}
                  >
                    Vazgeç
                  </button>
                  <button type="submit" className="vd-btn primary" disabled={reportBusy}>
                    {reportBusy ? "Gönderiliyor..." : "Şikayeti gönder"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ── Tam ekran fotoğraf görüntüleyici ── */}
      {lightbox && (
        <div
          className="vd-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} fotoğraf görüntüleyici`}
          data-lenis-prevent
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            className="vd-lb-close"
            onClick={() => setLightbox(false)}
            aria-label="Kapat"
          >
            <X size={24} />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              className="vd-lb-nav prev"
              onClick={(e) => { e.stopPropagation(); prev(); }}
              aria-label="Önceki fotoğraf"
            >
              <ChevronLeft size={30} />
            </button>
          )}

          <div className="vd-lb-stage" onClick={(e) => e.stopPropagation()}>
            <Image
              key={images[active].url}
              className="vd-lb-img"
              src={images[active].url}
              alt={`${title} fotoğraf ${active + 1}`}
              width={1200}
              height={800}
              quality={95}
              sizes="100vw"
              style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "88vh", cursor: "pointer" }}
              onClick={next}
            />
          </div>

          {images.length > 1 && (
            <button
              type="button"
              className="vd-lb-nav next"
              onClick={(e) => { e.stopPropagation(); next(); }}
              aria-label="Sonraki fotoğraf"
            >
              <ChevronRight size={30} />
            </button>
          )}

          <span className="vd-lb-counter">{active + 1} / {images.length}</span>
        </div>
      )}
    </>
  );
}
