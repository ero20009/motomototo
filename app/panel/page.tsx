"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  BarChart3,
  Bell,
  Bookmark,
  Car,
  Check,
  ChevronLeft,
  Eye,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  User,
} from "lucide-react";
import { useFavorites } from "@/lib/favorites";
import {
  formatDate,
  formatPrice,
  parseCity,
} from "@/lib/listings";
import {
  deleteSavedSearch,
  describeSearch,
  getLocalViews,
  readNotifReadAt,
  readSavedSearches,
  savedSearchHref,
  writeNotifReadAt,
  type SavedSearch,
} from "@/lib/savedSearches";

type Tab =
  | "ilanlar"
  | "favoriler"
  | "mesajlar"
  | "aramalar"
  | "bildirimler"
  | "profil"
  | "istatistikler";

type ListingRow = {
  id: string;
  category: string | null;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuel_type: string | null;
  transmission: string | null;
  price: number;
  currency: string | null;
  city: string | null;
  status: string | null;
  created_at: string | null;
};

type Conversation = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  last_message_at: string | null;
};

type Brief = {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  currency: string;
};

type Msg = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

function listingTitle(l: { year: number; brand: string; model: string }) {
  return `${l.year} ${l.brand} ${l.model}`;
}

function isActive(l: ListingRow) {
  return (l.status || "active") === "active";
}

function timeAgo(iso: string) {
  const d = new Date(iso).getTime();
  if (Number.isNaN(d)) return "";
  const diff = Date.now() - d;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} gün önce`;
  return formatDate(iso);
}

export default function PanelPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [memberSince, setMemberSince] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("ilanlar");

  const [myListings, setMyListings] = useState<ListingRow[]>([]);
  const [favListings, setFavListings] = useState<ListingRow[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [briefs, setBriefs] = useState<Record<string, Brief>>({});
  const [messages, setMessages] = useState<Msg[]>([]);

  const [dbViews, setDbViews] = useState<Record<string, number>>({});
  const [viewsDbOk, setViewsDbOk] = useState(true);

  const [saved, setSaved] = useState<SavedSearch[]>(() =>
    typeof window === "undefined" ? [] : readSavedSearches()
  );
  const [notifReadAt, setNotifReadAt] = useState<string | null>(() =>
    typeof window === "undefined" ? null : readNotifReadAt()
  );

  const [isAdmin, setIsAdmin] = useState(false);
  const [notApproved, setNotApproved] = useState(false);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusBusyId, setStatusBusyId] = useState<string | null>(null);
  const [deleteMsg, setDeleteMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const { favs, toggle } = useFavorites();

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
    (data || []).forEach((m) => {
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
      setMemberSince(user.created_at || "");
      const meta = user.user_metadata || {};
      setFullName(meta.full_name || "");
      setPhone(meta.phone || "");
      setAddress(meta.address || "");

      const [profRes, listRes, convRes, adminRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase
          .from("listings")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("conversations")
          .select("*")
          .order("last_message_at", { ascending: false, nullsFirst: false }),
        supabase.schema("public").rpc("is_admin"),
      ]);
      if (cancelled) return;
      const adminFlag =
        Boolean((profRes.data as { is_admin?: boolean } | null)?.is_admin) ||
          Boolean(adminRes.data);
      setIsAdmin(adminFlag);
      /* Yönetici hesabı üye panelini görmeden doğrudan yönetim paneline gider. */
      if (adminFlag) {
        router.replace("/admin");
        return;
      }

      if (profRes.data) {
        const p = profRes.data as { full_name?: string; phone?: string; address?: string; is_approved?: boolean; is_admin?: boolean } | null;
        if (!p) return;
        setNotApproved(p.is_approved === false && !p.is_admin);
        if (p.full_name) setFullName(p.full_name);
        if (p.phone) setPhone(p.phone);
        if (p.address) setAddress(p.address);
      }

      if (listRes.error) {
        setListingsError(listRes.error.message || "İlanlar okunamadı.");
      } else {
        setListingsError(null);
      }
      const my = (listRes.data as ListingRow[]) || [];
      setMyListings(my);
      const myIds = my.map((l) => l.id);
      if (myIds.length > 0) loadCovers(myIds);

      const convs = (convRes.data as Conversation[]) || [];
      setConversations(convs);

      const convListingIds = Array.from(
        new Set(convs.map((c) => c.listing_id).filter(Boolean))
      );
      if (convListingIds.length > 0) {
        const { data: briefRows } = await supabase
          .from("listings")
          .select("id, brand, model, year, price, currency")
          .in("id", convListingIds);
        if (!cancelled && briefRows) {
          const map: Record<string, Brief> = {};
          (briefRows as Brief[]).forEach((b) => (map[b.id] = b));
          setBriefs(map);
        }
      }

      const convIds = convs.map((c) => c.id);
      if (convIds.length > 0) {
        const { data: msgs } = await supabase
          .from("messages")
          .select("*")
          .in("conversation_id", convIds)
          .order("created_at", { ascending: false })
          .limit(100);
        if (!cancelled && msgs) setMessages(msgs as Msg[]);
      }

      if (myIds.length > 0) {
        const { data: vrows, error: vErr } = await supabase
          .from("listing_views")
          .select("listing_id")
          .in("listing_id", myIds);
        if (cancelled) return;
        if (vErr) {
          setViewsDbOk(false);
        } else {
          setViewsDbOk(true);
          const cnt: Record<string, number> = {};
          (vrows || []).forEach((r) => {
            cnt[r.listing_id] = (cnt[r.listing_id] || 0) + 1;
          });
          setDbViews(cnt);
        }
      }

      setLoading(false);
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [loadCovers, router]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    async function loadFavs() {
      if (favs.length === 0) {
        setFavListings([]);
        return;
      }
      const { data } = await supabase.from("listings").select("*").in("id", favs);
      if (cancelled || !data) return;
      setFavListings(data as ListingRow[]);
      loadCovers(favs);
    }
    loadFavs();
    return () => {
      cancelled = true;
    };
  }, [favs, userId, loadCovers]);

  const handleDeleteListing = useCallback(
    async (l: ListingRow) => {
      if (!userId || deletingId) return;
      const ok = window.confirm(
        `"${listingTitle(l)}" ilanı kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`
      );
      if (!ok) return;
      setDeletingId(l.id);
      setDeleteMsg(null);
      try {
        const { data: mediaRows } = await supabase
          .from("listing_media")
          .select("storage_key")
          .eq("listing_id", l.id);
        const keys = (mediaRows || []).map((m) => m.storage_key).filter(Boolean);
        const { data, error } = await supabase
          .from("listings")
          .delete()
          .eq("id", l.id)
          .eq("user_id", userId)
          .select("id");
        if (error) {
          setDeleteMsg({ type: "err", text: `İlan silinemedi: ${error.message}` });
          return;
        }
        if (!data || data.length === 0) {
          setDeleteMsg({
            type: "err",
            text: "İlan silinemedi. Supabase'de ilan sahibine silme izni (DELETE policy) tanımlı olmalı.",
          });
          return;
        }
        if (keys.length > 0) {
          await supabase.storage.from("listing-images").remove(keys);
        }
        setMyListings((prev) => prev.filter((x) => x.id !== l.id));
        setDeleteMsg({ type: "ok", text: "İlan silindi." });
      } catch {
        setDeleteMsg({ type: "err", text: "İlan silinemedi. Lütfen tekrar deneyin." });
      } finally {
        setDeletingId(null);
      }
    },
    [userId, deletingId]
  );

  const handleUpdateStatus = useCallback(
    async (l: ListingRow, nextStatus: "active" | "sold" | "passive") => {
      if (!userId || statusBusyId) return;
      setStatusBusyId(l.id);
      setDeleteMsg(null);
      try {
        const { data, error } = await supabase
          .from("listings")
          .update({ status: nextStatus })
          .eq("id", l.id)
          .eq("user_id", userId)
          .select("id, status");
        if (error) {
          setDeleteMsg({ type: "err", text: `İlan durumu güncellenemedi: ${error.message}` });
          return;
        }
        if (!data || data.length === 0) {
          setDeleteMsg({ type: "err", text: "İlan durumu güncellenemedi. Yetkinizi kontrol edin." });
          return;
        }
        setMyListings((prev) =>
          prev.map((x) => (x.id === l.id ? { ...x, status: nextStatus } : x))
        );
        setDeleteMsg({
          type: "ok",
          text:
            nextStatus === "sold"
              ? "İlan satıldı olarak işaretlendi."
              : nextStatus === "passive"
                ? "İlan pasife alındı."
                : "İlan yayına alındı.",
        });
      } catch {
        setDeleteMsg({ type: "err", text: "İlan durumu güncellenemedi. Lütfen tekrar deneyin." });
      } finally {
        setStatusBusyId(null);
      }
    },
    [userId, statusBusyId]
  );

  const viewCountOf = useCallback(
    (id: string) => (viewsDbOk ? dbViews[id] || 0 : getLocalViews(id)),
    [viewsDbOk, dbViews]
  );

  const incomingMessages = useMemo(
    () => messages.filter((m) => m.sender_id !== userId),
    [messages, userId]
  );

  const unreadMessages = useMemo(() => {
    if (!notifReadAt) return incomingMessages;
    const readTime = new Date(notifReadAt).getTime();
    return incomingMessages.filter((m) => new Date(m.created_at).getTime() > readTime);
  }, [incomingMessages, notifReadAt]);

  const unreadByConv = useMemo(() => {
    const map: Record<string, number> = {};
    unreadMessages.forEach((m) => {
      map[m.conversation_id] = (map[m.conversation_id] || 0) + 1;
    });
    return map;
  }, [unreadMessages]);

  const lastMessageByConv = useMemo(() => {
    const map: Record<string, Msg> = {};
    messages.forEach((m) => {
      if (!map[m.conversation_id]) map[m.conversation_id] = m;
    });
    return map;
  }, [messages]);

  const activeListings = useMemo(() => myListings.filter(isActive), [myListings]);

  const totalViews = useMemo(
    () => myListings.reduce((sum, l) => sum + viewCountOf(l.id), 0),
    [myListings, viewCountOf]
  );
  const maxViews = useMemo(
    () => Math.max(1, ...myListings.map((l) => viewCountOf(l.id))),
    [myListings, viewCountOf]
  );

  const notifications = useMemo(() => {
    const items: {
      key: string;
      title: string;
      text: string;
      time: string;
      unread: boolean;
      href: string;
    }[] = [];

    const readTime = notifReadAt ? new Date(notifReadAt).getTime() : 0;
    incomingMessages.slice(0, 15).forEach((m) => {
      const conv = conversations.find((c) => c.id === m.conversation_id);
      const listing = conv ? briefs[conv.listing_id] : undefined;
      items.push({
        key: `msg-${m.id}`,
        title: listing ? `Yeni mesaj · ${listingTitle(listing)}` : "Yeni mesaj",
        text: m.content,
        time: timeAgo(m.created_at),
        unread: new Date(m.created_at).getTime() > readTime,
        href: "/mesajlar",
      });
    });

    myListings
      .filter((l) => !isActive(l))
      .forEach((l) => {
        items.push({
          key: `off-${l.id}`,
          title: `İlanınız yayında değil · ${listingTitle(l)}`,
          text: `Durum: ${l.status || "-"}. İlanın vitrinde görünmesi için yayına alınması gerekir.`,
          time: formatDate(l.created_at),
          unread: false,
          href: `/ilan/${l.id}`,
        });
      });

    return items;
  }, [incomingMessages, conversations, briefs, myListings, notifReadAt]);

  const handleMarkAllRead = () => {
    const now = new Date().toISOString();
    writeNotifReadAt(now);
    setNotifReadAt(now);
  };

  const handleDeleteSaved = (id: string) => {
    deleteSavedSearch(id);
    setSaved(readSavedSearches());
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const exportMyData = async () => {
    if (!userId) return;
    const [profileRes, listingsRes, favsRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("listings").select("*").eq("user_id", userId),
      supabase.from("user_favorites").select("listing_id").eq("user_id", userId),
    ]);
    const data = {
      exported_at: new Date().toISOString(),
      profile: profileRes.data,
      listings: listingsRes.data || [],
      favorites: favsRes.data || [],
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `motomototo-verilerim-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || profileSaving) return;
    setProfileSaving(true);
    setProfileMsg(null);

    let pErr: { message: string } | null = (
      await supabase
        .from("profiles")
        .update({ full_name: fullName, phone, address })
        .eq("id", userId)
    ).error;
    /* profiles tablosunda address sütunu yoksa adres olmadan tekrar dene */
    if (pErr && /address/i.test(pErr.message || "")) {
      pErr = (
        await supabase
          .from("profiles")
          .update({ full_name: fullName, phone })
          .eq("id", userId)
      ).error;
    }
    const { error: aErr } = await supabase.auth.updateUser({
      data: { full_name: fullName, phone, address },
    });

    if (pErr && aErr) {
      setProfileMsg({
        type: "err",
        text: "Profil kaydedilemedi: " + (pErr.message || aErr.message),
      });
    } else {
      setProfileMsg({ type: "ok", text: "Profil bilgileriniz güncellendi." });
    }
    setProfileSaving(false);
  };

  if (loading) {
    return <div className="msj-state">Panel yükleniyor...</div>;
  }

  if (!userId) {
    return (
      <div className="msj-state">
        <span className="msj-state-icon"><LayoutDashboard size={26} /></span>
        <h1>Panele girmek için giriş yapın</h1>
        <p>İlanlarınızı, favorilerinizi, mesajlarınızı ve istatistiklerinizi tek yerde görün.</p>
        <div className="msj-state-actions">
          <a href="/giris" className="vd-btn primary">Giriş yap</a>
          <Link href="/" className="vd-btn secondary">Ana sayfa</Link>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: number; alert?: boolean }[] = [
    { id: "ilanlar", label: "İlanlarım", icon: <Car size={16} />, badge: myListings.length },
    { id: "favoriler", label: "Favorilerim", icon: <Heart size={16} />, badge: favs.length },
    { id: "mesajlar", label: "Mesajlarım", icon: <MessageSquare size={16} />, badge: conversations.length },
    { id: "aramalar", label: "Kayıtlı aramalarım", icon: <Search size={16} />, badge: saved.length },
    {
      id: "bildirimler",
      label: "Bildirimlerim",
      icon: <Bell size={16} />,
      badge: unreadMessages.length,
      alert: unreadMessages.length > 0,
    },
    { id: "profil", label: "Profil bilgilerim", icon: <User size={16} /> },
    { id: "istatistikler", label: "İlan istatistikleri", icon: <BarChart3 size={16} /> },
  ];

  return (
    <main className="pn-page">
      <header className="pn-top">
        <div className="pn-top-inner">
          <Link href="/" className="msj-home"><ChevronLeft size={16} /> Ana sayfa</Link>
          <div className="msj-title">
            <LayoutDashboard size={19} /> Kullanıcı Paneli
          </div>
          <div className="pn-user">
            {isAdmin && (
              <Link href="/admin" className="pn-logout"><LayoutDashboard size={14} /> Yönetim Paneli</Link>
            )}
            <span>{email}</span>
            <button type="button" className="pn-logout" onClick={handleLogout}>
              <LogOut size={14} /> Çıkış yap
            </button>
          </div>
        </div>
      </header>

      <div className="wrap pn-shell">
        <aside className="pn-side" aria-label="Panel bölümleri">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`pn-tab${tab === t.id ? " active" : ""}`}
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.icon}
              <span>{t.label}</span>
              {typeof t.badge === "number" && t.badge > 0 && (
                <span className={`pn-tab-badge${t.alert ? " alert" : ""}`}>{t.badge}</span>
              )}
            </button>
          ))}
        </aside>

        <section className="pn-main">
          {/* ── İlanlarım ── */}
          {tab === "ilanlar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>İlanlarım</h2>
                  <p>{myListings.length} ilan · {activeListings.length} yayında</p>
                </div>
                <a href="/ilan-ver" className="pn-btn primary"><Plus size={14} /> Yeni ilan ver</a>
              </div>

              {notApproved && (
                <div className="pn-alert err" style={{ marginBottom: 12 }}>
                  Hesabınız henüz yönetici onaylı değil. Onaylanmadan ilan veremez ve mesaj yazamazsınız. Yönetici hesabıyla Panel → Kullanıcılar bölümünden üyeliğinizi onaylayın.
                </div>
              )}

              {listingsError && (
                <div className="pn-alert err" style={{ marginBottom: 12 }}>
                  İlanlarınız okunamadı: {listingsError}
                </div>
              )}

              {deleteMsg && (
                <div className={`pn-alert ${deleteMsg.type}`} style={{ marginBottom: 12 }}>
                  {deleteMsg.text}
                </div>
              )}

              {myListings.length === 0 ? (
                <div className="pn-empty">
                  <b>Henüz ilanınız yok.</b>
                  <p>Ücretsiz ilan verin, aracınız vitrinde yerini alsın.</p>
                  <a href="/ilan-ver" className="pn-btn primary"><Plus size={14} /> İlan ver</a>
                </div>
              ) : (
                <div className="pn-list">
                  {myListings.map((l) => (
                    <article key={l.id} className="pn-row">
                      <a href={`/ilan/${l.id}`} className="pn-thumb" aria-label={listingTitle(l)}>
                        <Image src={coverUrl(l.id)} alt={listingTitle(l)} width={96} height={68} quality={95} loading="lazy" />
                      </a>
                      <div className="pn-row-info">
                        <a href={`/ilan/${l.id}`} className="pn-row-title">{listingTitle(l)}</a>
                        <div className="pn-row-meta">
                          <span>{l.category || "Otomobil"}</span>
                          <span>{parseCity(l.city).province || l.city || "Türkiye"}</span>
                          <span>{formatDate(l.created_at)}</span>
                        </div>
                      </div>
                      <div className="pn-row-right">
                        <span className="pn-price">{formatPrice(l.price, l.currency)}</span>
                        <span className={`pn-pill${isActive(l) ? "" : " off"}`}>
                          {isActive(l)
                            ? "Yayında"
                            : l.status === "sold"
                              ? "Satıldı"
                              : l.status === "passive"
                                ? "Pasif"
                                : l.status === "draft"
                                  ? "Taslak"
                                  : l.status || "Pasif"}
                        </span>
                        <span className="pn-pill views">
                          <Eye size={12} /> {viewCountOf(l.id)} görüntülenme
                        </span>
                        <div className="pn-status-actions">
                          {isActive(l) ? (
                            <>
                              <button
                                type="button"
                                className="pn-status-btn"
                                onClick={() => handleUpdateStatus(l, "sold")}
                                disabled={statusBusyId === l.id}
                              >
                                Satıldı
                              </button>
                              <button
                                type="button"
                                className="pn-status-btn"
                                onClick={() => handleUpdateStatus(l, "passive")}
                                disabled={statusBusyId === l.id}
                              >
                                Pasif yap
                              </button>
                            </>
                          ) : l.status === "draft" || !l.status ? (
                            <span className="pn-pill off">Yönetici onayı bekliyor</span>
                          ) : l.status === "rejected" ? (
                            <span className="pn-pill off">Reddedildi</span>
                          ) : (
                            <button
                              type="button"
                              className="pn-status-btn"
                              onClick={() => handleUpdateStatus(l, "active")}
                              disabled={statusBusyId === l.id}
                            >
                              Yayına al
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          className="pn-del"
                          onClick={() => handleDeleteListing(l)}
                          disabled={deletingId === l.id}
                        >
                          <Trash2 size={12} /> {deletingId === l.id ? "Siliniyor..." : "Sil"}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Favorilerim ── */}
          {tab === "favoriler" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Favorilerim</h2>
                  <p>Beğendiğiniz ilanlar bu tarayıcıda saklanır.</p>
                </div>
              </div>

              {favs.length === 0 ? (
                <div className="pn-empty">
                  <b>Henüz favori ilanınız yok.</b>
                  <p>Vitrindeki kartlarda kalp simgesine tıklayarak ilanları buraya ekleyin.</p>
                  <Link href="/#ilanlar" className="pn-btn primary">Vitrine göz at</Link>
                </div>
              ) : (
                <>
                  <div className="pn-fav-grid">
                    {favListings.map((l) => (
                      <article key={l.id} className="pn-fav-card">
                        <a href={`/ilan/${l.id}`} className="pn-fav-media">
                          <Image src={coverUrl(l.id)} alt={listingTitle(l)} fill quality={95} loading="lazy" />
                        </a>
                        <div className="pn-fav-body">
                          <h3><a href={`/ilan/${l.id}`}>{listingTitle(l)}</a></h3>
                          <div className="pn-fav-meta">
                            {Math.round(Number(l.mileage || 0)).toLocaleString("tr-TR")}{" "}
                            {l.category === "Tarım traktörü" ? "saat" : "km"}
                            {l.city ? ` · ${parseCity(l.city).province}` : ""}
                          </div>
                          <div className="pn-fav-foot">
                            <b className="pn-price">{formatPrice(l.price, l.currency)}</b>
                            <button
                              type="button"
                              className="pn-icon-btn"
                              aria-label="Favorilerden çıkar"
                              title="Favorilerden çıkar"
                              onClick={() => toggle(l.id)}
                            >
                              <Heart size={15} fill="currentColor" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                  {favListings.length < favs.length && (
                    <p className="pn-note">
                      {favs.length - favListings.length} favori ilan artık yayında değil veya kaldırıldı.
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {/* ── Mesajlarım ── */}
          {tab === "mesajlar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Mesajlarım</h2>
                  <p>{conversations.length} konuşma · {unreadMessages.length} okunmamış mesaj</p>
                </div>
                <a href="/mesajlar" className="pn-btn primary">
                  <MessageSquare size={14} /> Mesaj kutusunu aç
                </a>
              </div>

              {conversations.length === 0 ? (
                <div className="pn-empty">
                  <b>Henüz bir konuşmanız yok.</b>
                  <p>Bir ilan sayfasından &quot;Mesaj gönder&quot; ile satıcıya yazabilirsiniz.</p>
                  <Link href="/#ilanlar" className="pn-btn primary">İlanlara göz at</Link>
                </div>
              ) : (
                <div className="pn-list">
                  {conversations.map((c) => {
                    const l = briefs[c.listing_id];
                    const isBuyer = c.buyer_id === userId;
                    const last = lastMessageByConv[c.id];
                    const unread = unreadByConv[c.id] || 0;
                    return (
                      <article key={c.id} className="pn-row">
                        <div className="pn-row-info">
                          <a href="/mesajlar" className="pn-row-title">
                            {l ? listingTitle(l) : "İlan sohbeti"}
                          </a>
                          <div className="pn-row-meta">
                            <span>{isBuyer ? "Alıcı olarak" : "Satıcı olarak"}</span>
                            <span>{last ? timeAgo(last.created_at) : "Henüz mesaj yok"}</span>
                          </div>
                          {last && (
                            <div className="pn-row-meta">
                              <span>{last.sender_id === userId ? "Siz: " : ""}{last.content.slice(0, 90)}</span>
                            </div>
                          )}
                        </div>
                        <div className="pn-row-right">
                          {unread > 0 && (
                            <span className="pn-pill off">{unread} yeni mesaj</span>
                          )}
                          <a href="/mesajlar" className="pn-link">Sohbete git →</a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Kayıtlı aramalarım ── */}
          {tab === "aramalar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Kayıtlı aramalarım</h2>
                  <p>Ana sayfadaki gelişmiş aramada &quot;Aramayı kaydet&quot; ile yeni arama ekleyin.</p>
                </div>
                <Link href="/#arama" className="pn-btn"><Search size={14} /> Yeni arama yap</Link>
              </div>

              {saved.length === 0 ? (
                <div className="pn-empty">
                  <b>Kayıtlı aramanız yok.</b>
                  <p>Filtreleri seçin, ardından arama panelindeki &quot;Aramayı kaydet&quot; düğmesine basın.</p>
                  <Link href="/#arama" className="pn-btn primary">Gelişmiş aramaya git</Link>
                </div>
              ) : (
                <div className="pn-saved-list">
                  {saved.map((s) => {
                    const tags = describeSearch(s.params);
                    return (
                      <article key={s.id} className="pn-saved">
                        <div className="pn-saved-main">
                          <b>{s.name}</b>
                          <small>Kaydedildi: {formatDate(s.createdAt)}</small>
                          {tags.length > 0 && (
                            <div className="pn-tags">
                              {tags.map((t) => (
                                <span key={t} className="pn-tag">{t}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="pn-saved-actions">
                          <a href={savedSearchHref(s.params)} className="pn-btn primary">
                            <Bookmark size={13} /> Aramayı aç
                          </a>
                          <button
                            type="button"
                            className="pn-btn danger"
                            onClick={() => handleDeleteSaved(s.id)}
                          >
                            <Trash2 size={13} /> Sil
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Bildirimlerim ── */}
          {tab === "bildirimler" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Bildirimlerim</h2>
                  <p>Yeni mesajlar ve ilan durumu bilgileri burada listelenir.</p>
                </div>
                {unreadMessages.length > 0 && (
                  <button type="button" className="pn-btn" onClick={handleMarkAllRead}>
                    <Check size={14} /> Tümünü okundu işaretle
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="pn-empty">
                  <b>Henüz bildiriminiz yok.</b>
                  <p>İlanlarınıza mesaj geldiğinde ve ilan durumunuz değiştiğinde burada görünür.</p>
                </div>
              ) : (
                <div className="pn-notifs">
                  {notifications.map((n) => (
                    <a
                      key={n.key}
                      href={n.href}
                      className={`pn-notif${n.unread ? " unread" : ""}`}
                      style={{ textDecoration: "none" }}
                    >
                      <span className={`pn-notif-dot${n.unread ? "" : " read"}`} />
                      <div className="pn-notif-body">
                        <b>{n.title}</b>
                        <p>{n.text}</p>
                      </div>
                      <span className="pn-notif-time">{n.time}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Profil bilgilerim ── */}
          {tab === "profil" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Profil bilgilerim</h2>
                  <p>Adınız, telefon numaranız ve adresiniz profil kaydınızda saklanır.</p>
                </div>
              </div>

              {profileMsg && (
                <div className={`pn-alert ${profileMsg.type}`} role="status" style={{ marginBottom: 14 }}>
                  {profileMsg.text}
                </div>
              )}

              <form className="pn-form" onSubmit={handleProfileSave}>
                <div className="pn-field">
                  <label htmlFor="pn-name">Ad soyad</label>
                  <input
                    id="pn-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Adınız Soyadınız"
                  />
                </div>
                <div className="pn-field">
                  <label htmlFor="pn-phone">Telefon</label>
                  <input
                    id="pn-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+90 5XX XXX XX XX"
                  />
                </div>
                <div className="pn-field">
                  <label htmlFor="pn-address">Adres</label>
                  <textarea
                    id="pn-address"
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="İl, ilçe, mahalle, sokak, kapı no"
                  />
                </div>
                <div className="pn-field">
                  <label htmlFor="pn-email">E-posta</label>
                  <input id="pn-email" type="email" value={email} disabled />
                </div>
                <div>
                  <button type="submit" className="pn-btn primary" disabled={profileSaving}>
                    {profileSaving ? "Kaydediliyor..." : "Bilgileri kaydet"}
                  </button>
                </div>
              </form>

              {memberSince && (
                <p className="pn-note">Üyelik tarihi: {formatDate(memberSince)}</p>
              )}
            </div>
          )}

          {tab === "profil" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Verilerim ve hesap</h2>
                  <p>Verilerinizi indirin veya hesap silme talebi oluşturun.</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button type="button" className="pn-btn secondary" onClick={exportMyData}>
                  Verilerimi indir (JSON)
                </button>
                <a className="pn-btn secondary" href="mailto:destek@motomototo.com.tr?subject=Hesap%20silme%20talebi">
                  Hesap silme talebi gönder
                </a>
              </div>
              <p className="pn-note" style={{ marginTop: 10 }}>
                Hesap silme işlemi yönetici onayıyla tamamlanır; verileriniz yasal saklama süresi sonunda silinir.
              </p>
            </div>
          )}

          {/* ── İlan görüntülenme istatistikleri ── */}
          {tab === "istatistikler" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>İlan görüntülenme istatistikleri</h2>
                  <p>İlanlarınızın görüntülenme sayıları ve yayın durumu.</p>
                </div>
              </div>

              <div className="pn-stats-grid">
                <div className="pn-stat">
                  <b>{myListings.length}</b>
                  <span>Toplam ilan</span>
                </div>
                <div className="pn-stat">
                  <b>{activeListings.length}</b>
                  <span>Yayındaki ilan</span>
                </div>
                <div className="pn-stat">
                  <b>{totalViews.toLocaleString("tr-TR")}</b>
                  <span>Toplam görüntülenme</span>
                </div>
                <div className="pn-stat">
                  <b>{conversations.length}</b>
                  <span>Konuşma</span>
                </div>
              </div>

              {myListings.length === 0 ? (
                <div className="pn-empty">
                  <b>İstatistik için henüz ilanınız yok.</b>
                  <p>İlan verdiğinizde görüntülenme sayıları burada listelenir.</p>
                  <a href="/ilan-ver" className="pn-btn primary"><Plus size={14} /> İlan ver</a>
                </div>
              ) : (
                <>
                  <div className="pn-bars">
                    {[...myListings]
                      .sort((a, b) => viewCountOf(b.id) - viewCountOf(a.id))
                      .map((l) => {
                        const v = viewCountOf(l.id);
                        const pct = Math.round((v / maxViews) * 100);
                        return (
                          <div key={l.id} className="pn-bar-row">
                            <span className="pn-bar-title">
                              <a href={`/ilan/${l.id}`}>{listingTitle(l)}</a>
                            </span>
                            <span className="pn-bar-track" aria-hidden="true">
                              <span className="pn-bar-fill" style={{ width: `${pct}%`, display: "block" }} />
                            </span>
                            <span className="pn-bar-num">{v}</span>
                          </div>
                        );
                      })}
                  </div>
                  <p className="pn-note">
                    {viewsDbOk
                      ? "Görüntülenmeler tüm ziyaretçilerden sayılır."
                      : "Görüntülenmeler şimdilik yalnızca bu tarayıcıda sayılıyor. Tüm ziyaretçileri saymak için proje içindeki supabase/panel.sql dosyasını Supabase SQL Editor'de bir kez çalıştırın."}
                  </p>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
