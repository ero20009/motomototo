"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Car,
  Check,
  ChevronLeft,
  Flag,
  LayoutDashboard,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { formatPrice, parseCity } from "@/lib/listings";
import "../panel/panel.css";

type Tab = "ozet" | "ilanlar" | "sikayetler" | "kullanicilar" | "vitrin";

type ListingRow = {
  id: string;
  user_id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  currency: string | null;
  city: string | null;
  status: string | null;
  is_featured: boolean | null;
  created_at: string | null;
};

type ReportRow = {
  id: number;
  listing_id: string;
  reporter_id: string | null;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
  resolved_at: string | null;
};

type ProfileRow = {
  id: string;
  full_name: string | null;
  phone: string | null;
  is_admin: boolean;
  created_at: string | null;
};

function listingTitle(l: { year: number; brand: string; model: string }) {
  return `${l.year} ${l.brand} ${l.model}`;
}

export default function AdminPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("ozet");

  const [listings, setListings] = useState<ListingRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});

  const [listingQuery, setListingQuery] = useState("");
  const [listingStatus, setListingStatus] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadCovers = useCallback(async (ids: string[]) => {
    const unique = Array.from(new Set(ids.filter(Boolean)));
    if (unique.length === 0) return;
    const { data } = await supabase
      .from("listing_media")
      .select("listing_id, storage_key, is_cover, sort_order")
      .in("listing_id", unique)
      .order("is_cover", { ascending: false })
      .order("sort_order", { ascending: true });
    const next: Record<string, string> = {};
    (data || []).forEach((m: { listing_id: string; storage_key: string }) => {
      const key = String(m.listing_id);
      if (!next[key]) next[key] = m.storage_key;
    });
    if (Object.keys(next).length > 0) {
      setCovers((prev) => ({ ...prev, ...next }));
    }
  }, []);

  const coverUrl = useCallback(
    (id: string) =>
      covers[id]
        ? supabase.storage.from("listing-images").getPublicUrl(covers[id]).data.publicUrl
        : "/placeholder-car.svg",
    [covers]
  );

  const loadAll = useCallback(async () => {
    const [lRes, rRes, pRes] = await Promise.all([
      supabase.from("listings").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.from("listing_reports").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.from("profiles").select("id, full_name, phone, is_admin, created_at").order("created_at", { ascending: false }).limit(500),
    ]);
    const ls = (lRes.data as ListingRow[]) || [];
    setListings(ls);
    setReports((rRes.data as ReportRow[]) || []);
    setProfiles((pRes.data as ProfileRow[]) || []);
    loadCovers(ls.map((l) => l.id));
  }, [loadCovers]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);
      setEmail(user.email || "");
      const { data: prof, error: profErr } = await supabase
        .from("profiles")
        .select("is_admin")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      if (profErr) setAdminError(profErr.message);
      const admin = Boolean(prof?.is_admin);
      setIsAdmin(admin);
      if (admin) {
        await loadAll();
      }
      setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [loadAll]);

  const listingCounts = useMemo(() => {
    const total = listings.length;
    const active = listings.filter((l) => l.status === "active").length;
    const draft = listings.filter((l) => l.status === "draft").length;
    const sold = listings.filter((l) => l.status === "sold").length;
    const passive = listings.filter((l) => l.status === "passive").length;
    const featured = listings.filter((l) => l.is_featured).length;
    return { total, active, draft, sold, passive, featured };
  }, [listings]);

  const pendingReports = useMemo(
    () => reports.filter((r) => r.status !== "resolved").length,
    [reports]
  );

  const filteredListings = useMemo(() => {
    const q = listingQuery.trim().toLowerCase();
    return listings.filter((l) => {
      if (listingStatus !== "all" && (l.status || "draft") !== listingStatus) return false;
      if (!q) return true;
      return (
        l.brand.toLowerCase().includes(q) ||
        l.model.toLowerCase().includes(q) ||
        String(l.year).includes(q) ||
        (l.city || "").toLowerCase().includes(q)
      );
    });
  }, [listings, listingQuery, listingStatus]);

  const handleStatus = useCallback(
    async (id: string, next: "active" | "sold" | "passive" | "draft") => {
      if (!userId || busyId) return;
      setBusyId(id);
      setMsg(null);
      const { error } = await supabase.from("listings").update({ status: next }).eq("id", id);
      if (error) {
        setMsg({ type: "err", text: "Durum güncellenemedi: " + error.message });
      } else {
        setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: next } : l)));
        setMsg({ type: "ok", text: "İlan durumu güncellendi." });
      }
      setBusyId(null);
    },
    [userId, busyId]
  );

  const handleFeatured = useCallback(
    async (id: string, value: boolean) => {
      if (!userId || busyId) return;
      setBusyId(id);
      setMsg(null);
      const { error } = await supabase.from("listings").update({ is_featured: value }).eq("id", id);
      if (error) {
        setMsg({ type: "err", text: "Vitrin güncellenemedi: " + error.message });
      } else {
        setListings((prev) => prev.map((l) => (l.id === id ? { ...l, is_featured: value } : l)));
        setMsg({ type: "ok", text: value ? "İlan vitrine alındı." : "İlan vitrinden çıkarıldı." });
      }
      setBusyId(null);
    },
    [userId, busyId]
  );

  const handleResolveReport = useCallback(
    async (id: number) => {
      if (!userId || busyId) return;
      setBusyId(String(id));
      setMsg(null);
      const { error } = await supabase
        .from("listing_reports")
        .update({ status: "resolved", resolved_at: new Date().toISOString(), resolved_by: userId })
        .eq("id", id);
      if (error) {
        setMsg({ type: "err", text: "Şikayet sonuçlandırılamadı: " + error.message });
      } else {
        setReports((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, status: "resolved", resolved_at: new Date().toISOString(), resolved_by: userId } : r
          )
        );
        setMsg({ type: "ok", text: "Şikayet sonuçlandırıldı." });
      }
      setBusyId(null);
    },
    [userId, busyId]
  );

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return <div className="msj-state">Yükleniyor...</div>;
  }

  if (!userId) {
    return (
      <div className="msj-state">
        <span className="msj-state-icon"><ShieldCheck size={26} /></span>
        <h1>Yönetim paneline girmek için giriş yapın</h1>
        <div className="msj-state-actions">
          <a href="/giris?next=/admin" className="vd-btn primary">Giriş yap</a>
          <Link href="/" className="vd-btn secondary">Ana sayfa</Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="msj-state">
        <span className="msj-state-icon"><ShieldCheck size={26} /></span>
        <h1>Yetkisiz erişim</h1>
        <p>Bu sayfa yalnızca yöneticiler içindir.</p>
        {email && <p>Giriş yapılan hesap: <strong>{email}</strong></p>}
        {adminError && <p>Yetki sorgusu hatası: <strong>{adminError}</strong></p>}
        <div className="msj-state-actions">
          <button type="button" className="vd-btn primary" onClick={handleLogout}>Çıkış yap</button>
          <Link href="/giris?next=/admin" className="vd-btn secondary">Başka hesapla gir</Link>
          <Link href="/" className="vd-btn secondary">Ana sayfa</Link>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "ozet", label: "Genel bakış", icon: <LayoutDashboard size={16} /> },
    { id: "ilanlar", label: "İlan yönetimi", icon: <Car size={16} />, badge: listings.length },
    { id: "sikayetler", label: "Şikayet yönetimi", icon: <Flag size={16} />, badge: pendingReports },
    { id: "kullanicilar", label: "Kullanıcı yönetimi", icon: <Users size={16} />, badge: profiles.length },
    { id: "vitrin", label: "Vitrin yönetimi", icon: <Star size={16} />, badge: listingCounts.featured },
  ];

  return (
    <main className="pn-page">
      <header className="pn-top">
        <div className="pn-top-inner">
          <Link href="/" className="msj-home"><ChevronLeft size={16} /> Ana sayfa</Link>
          <div className="msj-title"><ShieldCheck size={19} /> Yönetim Paneli</div>
          <div className="pn-user">
            <span>{email}</span>
            <button type="button" className="pn-logout" onClick={handleLogout}>Çıkış yap</button>
          </div>
        </div>
      </header>

      <div className="wrap pn-shell">
        <aside className="pn-side" aria-label="Yönetim bölümleri">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`pn-tab${tab === t.id ? " active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              {t.icon}
              <span>{t.label}</span>
              {typeof t.badge === "number" && t.badge > 0 && (
                <span className="pn-tab-badge">{t.badge}</span>
              )}
            </button>
          ))}
        </aside>

        <section className="pn-main">
          {msg && <div className={`pn-alert ${msg.type}`} style={{ marginBottom: 12 }}>{msg.text}</div>}

          {tab === "ozet" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Genel bakış</h2>
                  <p>Platformdaki güncel sayılar.</p>
                </div>
              </div>
              <div className="pn-stats-grid">
                <div className="pn-stat"><b>{listingCounts.total}</b><span>Toplam ilan</span></div>
                <div className="pn-stat"><b>{listingCounts.active}</b><span>Yayındaki ilan</span></div>
                <div className="pn-stat"><b>{listingCounts.draft}</b><span>Bekleyen ilan</span></div>
                <div className="pn-stat"><b>{profiles.length}</b><span>Kullanıcı</span></div>
                <div className="pn-stat"><b>{pendingReports}</b><span>Açık şikayet</span></div>
                <div className="pn-stat"><b>{listingCounts.featured}</b><span>Vitrindeki ilan</span></div>
              </div>
              <p className="pn-note">
                Bekleyen ilanlar taslak durumundaki ilanlardır. İlan yönetimi bölümünden yayına alınabilir.
              </p>
            </div>
          )}

          {tab === "ilanlar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>İlan yönetimi</h2>
                  <p>{filteredListings.length} ilan listeleniyor.</p>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input
                    type="search"
                    placeholder="Marka, model, yıl, şehir"
                    value={listingQuery}
                    onChange={(e) => setListingQuery(e.target.value)}
                    style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13 }}
                  />
                  <select
                    value={listingStatus}
                    onChange={(e) => setListingStatus(e.target.value)}
                    style={{ height: 36, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13 }}
                  >
                    <option value="all">Tüm durumlar</option>
                    <option value="draft">Taslak</option>
                    <option value="active">Yayında</option>
                    <option value="sold">Satıldı</option>
                    <option value="passive">Pasif</option>
                  </select>
                </div>
              </div>

              {filteredListings.length === 0 ? (
                <div className="pn-empty"><b>İlan bulunamadı.</b></div>
              ) : (
                <div className="pn-list">
                  {filteredListings.map((l) => (
                    <article key={l.id} className="pn-row">
                      <a href={`/ilan/${l.id}`} className="pn-thumb" aria-label={listingTitle(l)}>
                        <Image src={coverUrl(l.id)} alt={listingTitle(l)} width={96} height={68} loading="lazy" />
                      </a>
                      <div className="pn-row-info">
                        <a href={`/ilan/${l.id}`} className="pn-row-title">{listingTitle(l)}</a>
                        <div className="pn-row-meta">
                          <span>{parseCity(l.city).province || l.city || "Türkiye"}</span>
                          <span>{formatPrice(l.price, l.currency || "TL")}</span>
                          <span>{l.is_featured ? "Vitrinde" : "Normal"}</span>
                        </div>
                      </div>
                      <div className="pn-row-right">
                        <span className={`pn-pill${l.status === "active" ? "" : " off"}`}>
                          {l.status === "active" ? "Yayında" : l.status === "sold" ? "Satıldı" : l.status === "passive" ? "Pasif" : "Taslak"}
                        </span>
                        <div className="pn-status-actions">
                          {l.status !== "active" && (
                            <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "active")}>Yayına al</button>
                          )}
                          {l.status !== "passive" && (
                            <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "passive")}>Pasif yap</button>
                          )}
                          {l.status !== "sold" && (
                            <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "sold")}>Satıldı</button>
                          )}
                          <button
                            type="button"
                            className="pn-status-btn"
                            disabled={busyId === l.id}
                            onClick={() => handleFeatured(l.id, !l.is_featured)}
                          >
                            {l.is_featured ? "Vitrinden çıkar" : "Vitrine al"}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "sikayetler" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Şikayet yönetimi</h2>
                  <p>{reports.length} şikayet · {pendingReports} açık.</p>
                </div>
              </div>
              {reports.length === 0 ? (
                <div className="pn-empty"><b>Şikayet yok.</b></div>
              ) : (
                <div className="pn-list">
                  {reports.map((r) => {
                    const l = listings.find((x) => x.id === r.listing_id);
                    return (
                      <article key={r.id} className="pn-row">
                        <div className="pn-row-info">
                          <div className="pn-row-title">
                            {l ? listingTitle(l) : "İlan"} · {r.reason}
                          </div>
                          <div className="pn-row-meta">
                            <span>{new Date(r.created_at).toLocaleString("tr-TR")}</span>
                            <span>{r.reporter_id ? "Girişli kullanıcı" : "Anonim"}</span>
                            <span>{r.status === "resolved" ? "Sonuçlandı" : "Açık"}</span>
                          </div>
                          {r.details && <div className="pn-row-meta"><span>{r.details}</span></div>}
                        </div>
                        <div className="pn-row-right">
                          {r.status !== "resolved" && (
                            <button
                              type="button"
                              className="pn-btn primary"
                              disabled={busyId === String(r.id)}
                              onClick={() => handleResolveReport(r.id)}
                            >
                              <Check size={14} /> Sonuçlandır
                            </button>
                          )}
                          {l && <a href={`/ilan/${l.id}`} className="pn-link">İlanı aç →</a>}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "kullanicilar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Kullanıcı yönetimi</h2>
                  <p>{profiles.length} kullanıcı.</p>
                </div>
              </div>
              {profiles.length === 0 ? (
                <div className="pn-empty"><b>Kullanıcı yok.</b></div>
              ) : (
                <div className="pn-list">
                  {profiles.map((p) => {
                    const userListingCount = listings.filter((l) => l.user_id === p.id).length;
                    return (
                      <article key={p.id} className="pn-row">
                        <div className="pn-row-info">
                          <div className="pn-row-title">{p.full_name || "İsimsiz kullanıcı"}</div>
                          <div className="pn-row-meta">
                            <span>{p.id.slice(0, 8)}...</span>
                            {p.phone && <span>{p.phone}</span>}
                            <span>{userListingCount} ilan</span>
                            {p.is_admin && <span>Yönetici</span>}
                          </div>
                        </div>
                        <div className="pn-row-right">
                          <span className={`pn-pill${p.is_admin ? "" : " off"}`}>
                            {p.is_admin ? "Yönetici" : "Kullanıcı"}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "vitrin" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Vitrin yönetimi</h2>
                  <p>{listingCounts.featured} ilan vitrinde.</p>
                </div>
              </div>
              {listings.filter((l) => l.is_featured).length === 0 ? (
                <div className="pn-empty"><b>Vitrinde ilan yok.</b><p>İlan yönetimi bölümünden vitrine alın.</p></div>
              ) : (
                <div className="pn-list">
                  {listings.filter((l) => l.is_featured).map((l) => (
                    <article key={l.id} className="pn-row">
                      <a href={`/ilan/${l.id}`} className="pn-thumb" aria-label={listingTitle(l)}>
                        <Image src={coverUrl(l.id)} alt={listingTitle(l)} width={96} height={68} loading="lazy" />
                      </a>
                      <div className="pn-row-info">
                        <a href={`/ilan/${l.id}`} className="pn-row-title">{listingTitle(l)}</a>
                        <div className="pn-row-meta">
                          <span>{parseCity(l.city).province || l.city || "Türkiye"}</span>
                          <span>{formatPrice(l.price, l.currency || "TL")}</span>
                        </div>
                      </div>
                      <div className="pn-row-right">
                        <button
                          type="button"
                          className="pn-btn danger"
                          disabled={busyId === l.id}
                          onClick={() => handleFeatured(l.id, false)}
                        >
                          Vitrinden çıkar
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
