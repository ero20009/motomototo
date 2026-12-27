"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  BarChart3,
  Car,
  Check,
  ChevronLeft,
  Flag,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
  Star,
  Users,
  ScrollText,
} from "lucide-react";
import { formatPrice, parseCity } from "@/lib/listings";
import "../panel/panel.css";

type Tab =
  | "ozet"
  | "ilanlar"
  | "kullanicilar"
  | "sikayetler"
  | "vitrin"
  | "mesajlar"
  | "istatistikler"
  | "ayarlar"
  | "kayitlar";

type ListingRow = {
  id: string;
  user_id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  currency: string | null;
  city: string | null;
  description?: string | null;
  status: string | null;
  is_featured: boolean | null;
  created_at: string | null;
};

type MediaRow = {
  id: number;
  listing_id: string;
  storage_key: string;
  is_cover: boolean | null;
  sort_order: number | null;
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
  is_banned?: boolean;
  banned_until?: string | null;
  ban_reason?: string | null;
  is_suspicious?: boolean;
  created_at: string | null;
};

type ConversationRow = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  last_message_at: string | null;
};

type MessageRow = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

type AdminLogRow = {
  id: number;
  admin_id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
};

function listingTitle(l: { year: number; brand: string; model: string }) {
  return `${l.year} ${l.brand} ${l.model}`;
}

function statusLabel(status: string | null | undefined) {
  if (status === "active") return "Yayında";
  if (status === "sold") return "Satıldı";
  if (status === "passive") return "Pasif";
  if (status === "rejected") return "Reddedildi";
  return "Taslak";
}

function shortId(id: string) {
  return id.slice(0, 8);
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
  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [logs, setLogs] = useState<AdminLogRow[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});
  const [editListing, setEditListing] = useState<ListingRow | null>(null);
  const [editMedia, setEditMedia] = useState<MediaRow[]>([]);
  const [editForm, setEditForm] = useState({ brand: "", model: "", year: "", price: "", currency: "TL", city: "", description: "", status: "draft" });
  const [editBusy, setEditBusy] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({
    site_notice: "",
    contact_email: "",
    contact_phone: "",
  });

  const [listingQuery, setListingQuery] = useState("");
  const [listingStatus, setListingStatus] = useState("all");
  const [listingCity, setListingCity] = useState("");
  const [listingBrand, setListingBrand] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [banDays, setBanDays] = useState<Record<string, string>>({});
  const [userQuery, setUserQuery] = useState("");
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

  const logAction = useCallback(
    async (action: string, targetType: string, targetId: string, details?: Record<string, unknown>) => {
      if (!userId) return;
      await supabase.from("admin_logs").insert({
        admin_id: userId,
        action,
        target_type: targetType,
        target_id: targetId,
        details: details || null,
      });
    },
    [userId]
  );

  const loadAll = useCallback(async () => {
    const [lRes, rRes, pRes, cRes, mRes, logRes, sRes, vRes] = await Promise.all([
      supabase.from("listings").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.from("listing_reports").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.from("profiles").select("id, full_name, phone, is_admin, is_banned, banned_until, ban_reason, is_suspicious, created_at").order("created_at", { ascending: false }).limit(500),
      supabase.from("conversations").select("id, listing_id, buyer_id, seller_id, last_message_at").order("last_message_at", { ascending: false }).limit(100),
      supabase.from("messages").select("id, conversation_id, sender_id, content, created_at").order("created_at", { ascending: false }).limit(200),
      supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(100),
      supabase.from("site_settings").select("key, value"),
      supabase.from("listing_views").select("listing_id"),
    ]);
    const ls = (lRes.data as ListingRow[]) || [];
    setListings(ls);
    setReports((rRes.data as ReportRow[]) || []);
    setProfiles((pRes.data as ProfileRow[]) || []);
    setConversations((cRes.data as ConversationRow[]) || []);
    setMessages((mRes.data as MessageRow[]) || []);
    setLogs((logRes.data as AdminLogRow[]) || []);
    const sRows = (sRes.data as { key: string; value: unknown }[]) || [];
    if (sRows.length > 0) {
      const next: Record<string, string> = { site_notice: "", contact_email: "", contact_phone: "" };
      sRows.forEach((r) => {
        const v = r.value;
        next[r.key] = typeof v === "string" ? v : (v && typeof v === "object" && "text" in (v as Record<string, unknown>) ? String((v as Record<string, unknown>).text) : JSON.stringify(v));
      });
      setSettings((prev) => ({ ...prev, ...next }));
    }
    const vc: Record<string, number> = {};
    ((vRes.data as { listing_id: string }[]) || []).forEach((r) => {
      vc[r.listing_id] = (vc[r.listing_id] || 0) + 1;
    });
    setViewCounts(vc);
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
      const { data: adminFlag, error: profErr } = await supabase.rpc("is_admin");
      if (cancelled) return;
      if (profErr) setAdminError(profErr.message);
      const admin = Boolean(adminFlag);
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
    const rejected = listings.filter((l) => l.status === "rejected").length;
    const featured = listings.filter((l) => l.is_featured).length;
    return { total, active, draft, sold, passive, rejected, featured };
  }, [listings]);

  const pendingReports = useMemo(
    () => reports.filter((r) => r.status !== "resolved").length,
    [reports]
  );

  const filteredListings = useMemo(() => {
    const q = listingQuery.trim().toLowerCase();
    const cityQ = listingCity.trim().toLowerCase();
    const brandQ = listingBrand.trim().toLowerCase();
    const min = priceMin.trim() === "" ? null : Number(priceMin);
    const max = priceMax.trim() === "" ? null : Number(priceMax);
    return listings.filter((l) => {
      if (listingStatus !== "all" && (l.status || "draft") !== listingStatus) return false;
      if (brandQ && !l.brand.toLowerCase().includes(brandQ)) return false;
      if (cityQ && !(l.city || "").toLowerCase().includes(cityQ)) return false;
      if (min !== null && !Number.isNaN(min) && l.price < min) return false;
      if (max !== null && !Number.isNaN(max) && l.price > max) return false;
      if (!q) return true;
      return (
        l.brand.toLowerCase().includes(q) ||
        l.model.toLowerCase().includes(q) ||
        String(l.year).includes(q) ||
        (l.city || "").toLowerCase().includes(q)
      );
    });
  }, [listings, listingQuery, listingStatus, listingCity, listingBrand, priceMin, priceMax]);

  const filteredProfiles = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter((p) => {
      return (
        (p.full_name || "").toLowerCase().includes(q) ||
        (p.phone || "").toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [profiles, userQuery]);

  const stats = useMemo(() => {
    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const dailyListings = listings.filter((l) => l.created_at && new Date(l.created_at) >= dayAgo).length;
    const monthlyListings = listings.filter((l) => l.created_at && new Date(l.created_at) >= monthAgo).length;
    const newUsers = profiles.filter((p) => p.created_at && new Date(p.created_at) >= monthAgo).length;
    const byCity: Record<string, number> = {};
    const byBrand: Record<string, number> = {};
    listings.forEach((l) => {
      const city = parseCity(l.city).province || l.city || "Bilinmiyor";
      byCity[city] = (byCity[city] || 0) + 1;
      const brand = l.brand || "Bilinmiyor";
      byBrand[brand] = (byBrand[brand] || 0) + 1;
    });
    const topCities = Object.entries(byCity).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const topBrands = Object.entries(byBrand).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const topViewed = listings
      .map((l) => ({ listing: l, views: viewCounts[l.id] || 0 }))
      .filter((x) => x.views > 0)
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);
    const featuredListings = listings.filter((l) => l.is_featured);
    const featuredViews = featuredListings.reduce((sum, l) => sum + (viewCounts[l.id] || 0), 0);
    const featuredTop = featuredListings
      .map((l) => ({ listing: l, views: viewCounts[l.id] || 0 }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);
    return { dailyListings, monthlyListings, newUsers, topCities, topBrands, topViewed, featuredViews, featuredTop };
  }, [listings, profiles, viewCounts]);

  const handleStatus = useCallback(
    async (id: string, next: "active" | "sold" | "passive" | "draft" | "rejected") => {
      if (!userId || busyId) return;
      setBusyId(id);
      setMsg(null);
      const { error } = await supabase.from("listings").update({ status: next }).eq("id", id);
      if (error) {
        setMsg({ type: "err", text: "Durum güncellenemedi: " + error.message });
      } else {
        setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: next } : l)));
        setMsg({ type: "ok", text: "İlan durumu güncellendi." });
        await logAction("listing_status", "listing", id, { status: next });
        setLogs((prev) => [{ id: Date.now(), admin_id: userId, action: "listing_status", target_type: "listing", target_id: id, details: { status: next }, created_at: new Date().toISOString() }, ...prev].slice(0, 100));
      }
      setBusyId(null);
    },
    [userId, busyId, logAction]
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
        await logAction("listing_featured", "listing", id, { is_featured: value });
        setLogs((prev) => [{ id: Date.now(), admin_id: userId, action: "listing_featured", target_type: "listing", target_id: id, details: { is_featured: value }, created_at: new Date().toISOString() }, ...prev].slice(0, 100));
      }
      setBusyId(null);
    },
    [userId, busyId, logAction]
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
        await logAction("report_resolved", "report", String(id), {});
        setLogs((prev) => [{ id: Date.now(), admin_id: userId, action: "report_resolved", target_type: "report", target_id: String(id), details: {}, created_at: new Date().toISOString() }, ...prev].slice(0, 100));
      }
      setBusyId(null);
    },
    [userId, busyId, logAction]
  );

  const handleBan = useCallback(
    async (profileId: string, banned: boolean) => {
      if (!userId || busyId) return;
      setBusyId(profileId);
      setMsg(null);
      const days = Number(banDays[profileId] || "0");
      const until = banned && days > 0 ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString() : null;
      const payload = banned
        ? { is_banned: true, banned_until: until, ban_reason: days > 0 ? `${days} gün süreyle engellendi` : "Yönetici tarafından engellendi" }
        : { is_banned: false, banned_until: null, ban_reason: null };
      const { error } = await supabase.from("profiles").update(payload).eq("id", profileId);
      if (error) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: " + error.message });
      } else {
        setProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, ...payload } : p)));
        setMsg({ type: "ok", text: banned ? "Kullanıcı engellendi." : "Kullanıcı engeli kaldırıldı." });
        await logAction(banned ? "user_ban" : "user_unban", "profile", profileId, payload);
        setLogs((prev) => [{ id: Date.now(), admin_id: userId, action: banned ? "user_ban" : "user_unban", target_type: "profile", target_id: profileId, details: payload, created_at: new Date().toISOString() }, ...prev].slice(0, 100));
      }
      setBusyId(null);
    },
    [userId, busyId, banDays, logAction]
  );

  const handleSuspicious = useCallback(
    async (profileId: string, value: boolean) => {
      if (!userId || busyId) return;
      setBusyId(profileId);
      setMsg(null);
      const { error } = await supabase.from("profiles").update({ is_suspicious: value }).eq("id", profileId);
      if (error) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: " + error.message });
      } else {
        setProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, is_suspicious: value } : p)));
        setMsg({ type: "ok", text: value ? "Kullanıcı şüpheli olarak işaretlendi." : "Şüpheli işareti kaldırıldı." });
        await logAction(value ? "user_suspicious" : "user_suspicious_clear", "profile", profileId, { is_suspicious: value });
      }
      setBusyId(null);
    },
    [userId, busyId, logAction]
  );

  const openEdit = useCallback(async (l: ListingRow) => {
    setEditListing(l);
    setEditForm({
      brand: l.brand || "",
      model: l.model || "",
      year: String(l.year || ""),
      price: String(l.price ?? ""),
      currency: l.currency || "TL",
      city: l.city || "",
      description: l.description || "",
      status: l.status || "draft",
    });
    const { data } = await supabase
      .from("listing_media")
      .select("id, listing_id, storage_key, is_cover, sort_order")
      .eq("listing_id", l.id)
      .order("is_cover", { ascending: false })
      .order("sort_order", { ascending: true });
    setEditMedia((data as MediaRow[]) || []);
  }, []);

  const saveEdit = useCallback(async () => {
    if (!editListing || editBusy) return;
    setEditBusy(true);
    setMsg(null);
    const payload = {
      brand: editForm.brand.trim(),
      model: editForm.model.trim(),
      year: Number(editForm.year) || editListing.year,
      price: Number(editForm.price) || 0,
      currency: editForm.currency,
      city: editForm.city.trim() || null,
      description: editForm.description.trim() || null,
      status: editForm.status,
    };
    const { error } = await supabase.from("listings").update(payload).eq("id", editListing.id);
    if (error) {
      setMsg({ type: "err", text: "İlan güncellenemedi: " + error.message });
    } else {
      setListings((prev) => prev.map((l) => (l.id === editListing.id ? { ...l, ...payload } : l)));
      setMsg({ type: "ok", text: "İlan güncellendi." });
      await logAction("listing_update", "listing", editListing.id, payload);
      setLogs((prev) => [{ id: Date.now(), admin_id: userId || "", action: "listing_update", target_type: "listing", target_id: editListing.id, details: payload, created_at: new Date().toISOString() }, ...prev].slice(0, 100));
      setEditListing(null);
    }
    setEditBusy(false);
  }, [editListing, editBusy, editForm, logAction, userId]);

  const handleSaveSettings = useCallback(async () => {
    if (!userId || busyId) return;
    setBusyId("settings");
    setMsg(null);
    const rows = Object.entries(settings).map(([key, value]) => ({
      key,
      value: { text: value },
      updated_at: new Date().toISOString(),
      updated_by: userId,
    }));
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    if (error) {
      setMsg({ type: "err", text: "Ayarlar kaydedilemedi: " + error.message });
    } else {
      setMsg({ type: "ok", text: "Ayarlar kaydedildi." });
      await logAction("settings_update", "site_settings", "all", {});
    }
    setBusyId(null);
  }, [userId, busyId, settings, logAction]);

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
          <a href="/giris?next=/admin" className="vd-btn secondary">Başka hesapla gir</a>
          <Link href="/" className="vd-btn secondary">Ana sayfa</Link>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "ozet", label: "Genel bakış", icon: <LayoutDashboard size={16} /> },
    { id: "ilanlar", label: "İlan yönetimi", icon: <Car size={16} />, badge: listings.length },
    { id: "kullanicilar", label: "Üye yönetimi", icon: <Users size={16} />, badge: profiles.length },
    { id: "sikayetler", label: "Şikayetler", icon: <Flag size={16} />, badge: pendingReports },
    { id: "vitrin", label: "Vitrin yönetimi", icon: <Star size={16} />, badge: listingCounts.featured },
    { id: "mesajlar", label: "Mesaj denetimi", icon: <MessageSquare size={16} />, badge: conversations.length },
    { id: "istatistikler", label: "İstatistikler", icon: <BarChart3 size={16} /> },
    { id: "ayarlar", label: "Site ayarları", icon: <Settings size={16} /> },
    { id: "kayitlar", label: "Yönetici kayıtları", icon: <ScrollText size={16} />, badge: logs.length },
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
                <div className="pn-stat"><b>{listingCounts.rejected}</b><span>Reddedilen ilan</span></div>
                <div className="pn-stat"><b>{profiles.length}</b><span>Kullanıcı</span></div>
                <div className="pn-stat"><b>{pendingReports}</b><span>Açık şikayet</span></div>
                <div className="pn-stat"><b>{listingCounts.featured}</b><span>Vitrindeki ilan</span></div>
                <div className="pn-stat"><b>{conversations.length}</b><span>Sohbet</span></div>
              </div>
              <p className="pn-note">
                Güvenlik notu: Yönetici yetkisi Supabase RLS ile kontrol edilir. Bu sayfayı gizlemek tek başına yeterli değildir.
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
                  <input type="search" placeholder="Marka, model, yıl" value={listingQuery} onChange={(e) => setListingQuery(e.target.value)} style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13 }} />
                  <input type="search" placeholder="Marka" value={listingBrand} onChange={(e) => setListingBrand(e.target.value)} style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13, width: 120 }} />
                  <input type="search" placeholder="Şehir" value={listingCity} onChange={(e) => setListingCity(e.target.value)} style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13, width: 120 }} />
                  <input type="number" placeholder="Min fiyat" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} style={{ height: 36, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13, width: 100 }} />
                  <input type="number" placeholder="Max fiyat" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} style={{ height: 36, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13, width: 100 }} />
                  <select value={listingStatus} onChange={(e) => setListingStatus(e.target.value)} style={{ height: 36, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13 }}>
                    <option value="all">Tüm durumlar</option>
                    <option value="draft">Taslak</option>
                    <option value="active">Yayında</option>
                    <option value="passive">Pasif</option>
                    <option value="sold">Satıldı</option>
                    <option value="rejected">Reddedildi</option>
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
                          <span>ID: {shortId(l.id)}</span>
                        </div>
                      </div>
                      <div className="pn-row-right">
                        <span className={`pn-pill${l.status === "active" ? "" : " off"}`}>{statusLabel(l.status)}</span>
                        <div className="pn-status-actions">
                          {l.status !== "active" && <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "active")}>Onayla / Yayına al</button>}
                          {l.status !== "rejected" && <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "rejected")}>Reddet</button>}
                          {l.status !== "passive" && <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "passive")}>Pasif yap</button>}
                          {l.status !== "sold" && <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "sold")}>Satıldı</button>}
                          <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleFeatured(l.id, !l.is_featured)}>{l.is_featured ? "Vitrinden çıkar" : "Vitrine al"}</button>
                          <button type="button" className="pn-status-btn" onClick={() => openEdit(l)}>Düzenle</button>
                          <a href={`/ilan/${l.id}`} className="pn-link">İlanı aç →</a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "kullanicilar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Üye yönetimi</h2>
                  <p>{filteredProfiles.length} kullanıcı.</p>
                </div>
                <input type="search" placeholder="Ad, telefon, ID" value={userQuery} onChange={(e) => setUserQuery(e.target.value)} style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13 }} />
              </div>
              <p className="pn-note">Yönetici yetkisi yalnızca Supabase SQL ile verilir. Bu ekranda yönetici yetkisi değiştirilmez.</p>
              {filteredProfiles.length === 0 ? (
                <div className="pn-empty"><b>Kullanıcı bulunamadı.</b></div>
              ) : (
                <div className="pn-list">
                  {filteredProfiles.map((p) => {
                    const userListings = listings.filter((l) => l.user_id === p.id);
                    const banned = Boolean(p.is_banned);
                    return (
                      <article key={p.id} className="pn-row" style={{ alignItems: "flex-start" }}>
                        <div className="pn-row-info">
                          <div className="pn-row-title">{p.full_name || "İsimsiz kullanıcı"}</div>
                          <div className="pn-row-meta">
                            <span>ID: {shortId(p.id)}</span>
                            {p.phone && <span>{p.phone}</span>}
                            <span>{userListings.length} ilan</span>
                            {p.is_admin && <span>Yönetici</span>}
                            {banned && <span>Engelli{p.banned_until ? ` (${new Date(p.banned_until).toLocaleDateString("tr-TR")} tarihine kadar)` : ""}</span>}
                            {p.is_suspicious && <span>Şüpheli</span>}
                          </div>
                          {userListings.length > 0 && (
                            <div className="pn-row-meta" style={{ flexWrap: "wrap" }}>
                              {userListings.slice(0, 4).map((l) => (
                                <a key={l.id} href={`/ilan/${l.id}`} className="pn-link">{listingTitle(l)}</a>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="pn-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
                          <span className={`pn-pill${banned ? " off" : ""}`}>{banned ? "Engelli" : (p.is_admin ? "Yönetici" : "Kullanıcı")}</span>
                          {!p.is_admin && (
                            <>
                              {!banned && (
                                <select
                                  value={banDays[p.id] || "0"}
                                  onChange={(e) => setBanDays((prev) => ({ ...prev, [p.id]: e.target.value }))}
                                  style={{ height: 32, padding: "0 8px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 12 }}
                                >
                                  <option value="0">Süresiz</option>
                                  <option value="1">1 gün</option>
                                  <option value="7">7 gün</option>
                                  <option value="30">30 gün</option>
                                </select>
                              )}
                              <button type="button" className={`pn-btn ${banned ? "secondary" : "danger"}`} disabled={busyId === p.id} onClick={() => handleBan(p.id, !banned)}>
                                {banned ? "Engeli kaldır" : "Engelle"}
                              </button>
                              <button type="button" className="pn-btn secondary" disabled={busyId === p.id} onClick={() => handleSuspicious(p.id, !p.is_suspicious)}>
                                {p.is_suspicious ? "Şüpheli işaretini kaldır" : "Şüpheli işaretle"}
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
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
                          <div className="pn-row-title">{l ? listingTitle(l) : "İlan"} · {r.reason}</div>
                          <div className="pn-row-meta">
                            <span>{new Date(r.created_at).toLocaleString("tr-TR")}</span>
                            <span>{r.reporter_id ? `Bildiren: ${shortId(r.reporter_id)}` : "Anonim"}</span>
                            <span>{r.status === "resolved" ? "Sonuçlandı" : "Açık"}</span>
                          </div>
                          {r.details && <div className="pn-row-meta"><span>Detay: {r.details}</span></div>}
                          {r.resolved_at && <div className="pn-row-meta"><span>Sonuçlanma: {new Date(r.resolved_at).toLocaleString("tr-TR")}</span></div>}
                          {logs.filter((lg) => lg.target_type === "report" && lg.target_id === String(r.id)).slice(0, 3).map((lg) => (
                            <div key={lg.id} className="pn-row-meta"><span>İşlem: {lg.action} · {new Date(lg.created_at).toLocaleString("tr-TR")}</span></div>
                          ))}
                        </div>
                        <div className="pn-row-right">
                          {r.status !== "resolved" && (
                            <button type="button" className="pn-btn primary" disabled={busyId === String(r.id)} onClick={() => handleResolveReport(r.id)}>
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
                          <span>{statusLabel(l.status)}</span>
                        </div>
                      </div>
                      <div className="pn-row-right">
                        <button type="button" className="pn-btn danger" disabled={busyId === l.id} onClick={() => handleFeatured(l.id, false)}>Vitrinden çıkar</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "mesajlar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Mesaj denetimi</h2>
                  <p>Son sohbetler ve mesajlar (salt okunur).</p>
                </div>
              </div>
              <p className="pn-note">Bu bölüm denetim içindir. Mesaj içeriği kişisel veri sayılır; yalnızca gerekli durumlarda kullanın.</p>
              {conversations.length === 0 ? (
                <div className="pn-empty"><b>Sohbet yok.</b></div>
              ) : (
                <div className="pn-list">
                  {conversations.map((c) => {
                    const l = listings.find((x) => x.id === c.listing_id);
                    const convMsgs = messages.filter((m) => m.conversation_id === c.id).slice(0, 3);
                    return (
                      <article key={c.id} className="pn-row" style={{ alignItems: "flex-start" }}>
                        <div className="pn-row-info">
                          <div className="pn-row-title">{l ? listingTitle(l) : `İlan ${shortId(c.listing_id)}`}</div>
                          <div className="pn-row-meta">
                            <span>Alıcı: {shortId(c.buyer_id)}</span>
                            <span>Satıcı: {shortId(c.seller_id)}</span>
                            {c.last_message_at && <span>{new Date(c.last_message_at).toLocaleString("tr-TR")}</span>}
                          </div>
                          {convMsgs.length > 0 && (
                            <div className="pn-row-meta" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                              {convMsgs.map((m) => (
                                <span key={m.id}>{shortId(m.sender_id)}: {m.content}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "istatistikler" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>İstatistikler</h2>
                  <p>Platform özeti.</p>
                </div>
              </div>
              <div className="pn-stats-grid">
                <div className="pn-stat"><b>{stats.dailyListings}</b><span>Son 24 saat ilan</span></div>
                <div className="pn-stat"><b>{stats.monthlyListings}</b><span>Son 30 gün ilan</span></div>
                <div className="pn-stat"><b>{stats.newUsers}</b><span>Son 30 gün üye</span></div>
                <div className="pn-stat"><b>{listingCounts.active}</b><span>Yayında</span></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 16 }}>
                <div>
                  <h3 style={{ fontSize: 14, marginBottom: 8 }}>Şehir dağılımı</h3>
                  <div className="pn-list">
                    {stats.topCities.map(([name, count]) => (
                      <div key={name} className="pn-row-meta" style={{ justifyContent: "space-between" }}><span>{name}</span><strong>{count}</strong></div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 style={{ fontSize: 14, marginBottom: 8 }}>Marka dağılımı</h3>
                  <div className="pn-list">
                    {stats.topBrands.map(([name, count]) => (
                      <div key={name} className="pn-row-meta" style={{ justifyContent: "space-between" }}><span>{name}</span><strong>{count}</strong></div>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 16 }}>
                <div>
                  <h3 style={{ fontSize: 14, marginBottom: 8 }}>En çok görüntülenen araçlar</h3>
                  {stats.topViewed.length === 0 ? (
                    <p className="pn-note">Henüz görüntülenme kaydı yok.</p>
                  ) : (
                    <div className="pn-list">
                      {stats.topViewed.map(({ listing, views }) => (
                        <div key={listing.id} className="pn-row-meta" style={{ justifyContent: "space-between" }}>
                          <a href={`/ilan/${listing.id}`} className="pn-link">{listingTitle(listing)}</a>
                          <strong>{views}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: 14, marginBottom: 8 }}>Vitrin performansı</h3>
                  <p className="pn-note">Vitrindeki {listingCounts.featured} ilan · toplam {stats.featuredViews} görüntülenme</p>
                  <div className="pn-list">
                    {stats.featuredTop.map(({ listing, views }) => (
                      <div key={listing.id} className="pn-row-meta" style={{ justifyContent: "space-between" }}>
                        <a href={`/ilan/${listing.id}`} className="pn-link">{listingTitle(listing)}</a>
                        <strong>{views}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "ayarlar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Site ayarları</h2>
                  <p>Temel site bilgileri.</p>
                </div>
              </div>
              <div className="pn-form" style={{ display: "grid", gap: 12, maxWidth: 640 }}>
                <label className="pn-field">
                  <span>Duyuru / bakım notu</span>
                  <textarea value={settings.site_notice} onChange={(e) => setSettings((p) => ({ ...p, site_notice: e.target.value }))} rows={3} style={{ padding: 10, border: "1px solid #d9e0e8", borderRadius: 8 }} />
                </label>
                <label className="pn-field">
                  <span>İletişim e-postası</span>
                  <input type="email" value={settings.contact_email} onChange={(e) => setSettings((p) => ({ ...p, contact_email: e.target.value }))} style={{ height: 40, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8 }} />
                </label>
                <label className="pn-field">
                  <span>İletişim telefonu</span>
                  <input type="text" value={settings.contact_phone} onChange={(e) => setSettings((p) => ({ ...p, contact_phone: e.target.value }))} style={{ height: 40, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8 }} />
                </label>
                <div>
                  <button type="button" className="pn-btn primary" disabled={busyId === "settings"} onClick={handleSaveSettings}>Ayarları kaydet</button>
                </div>
              </div>
              <p className="pn-note">Ayarlar `site_settings` tablosuna yazılır. Bu alanları sitede göstermek için ayrı okuma kodu gerekir.</p>
            </div>
          )}

          {tab === "kayitlar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Yönetici kayıtları</h2>
                  <p>Son yönetici işlemleri.</p>
                </div>
              </div>
              {logs.length === 0 ? (
                <div className="pn-empty"><b>Kayıt yok.</b><p>Yönetici işlemleri burada görünecek.</p></div>
              ) : (
                <div className="pn-list">
                  {logs.map((log) => (
                    <article key={log.id} className="pn-row">
                      <div className="pn-row-info">
                        <div className="pn-row-title">{log.action}</div>
                        <div className="pn-row-meta">
                          <span>{new Date(log.created_at).toLocaleString("tr-TR")}</span>
                          <span>Yönetici: {shortId(log.admin_id)}</span>
                          {log.target_type && <span>Hedef: {log.target_type}</span>}
                          {log.target_id && <span>{shortId(log.target_id)}</span>}
                        </div>
                        {log.details && <div className="pn-row-meta"><span>{JSON.stringify(log.details)}</span></div>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {editListing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="İlanı düzenle"
          style={{ position: "fixed", inset: 0, background: "rgba(16,24,40,.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}
          onClick={() => setEditListing(null)}
        >
          <div
            style={{ background: "#fff", borderRadius: 14, padding: 20, width: "100%", maxWidth: 720, maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ fontSize: 18, margin: 0 }}>İlanı düzenle</h2>
              <button type="button" className="pn-btn secondary" onClick={() => setEditListing(null)}>Kapat</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
              <label className="pn-field"><span>Marka</span><input value={editForm.brand} onChange={(e) => setEditForm((p) => ({ ...p, brand: e.target.value }))} style={{ height: 38, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8 }} /></label>
              <label className="pn-field"><span>Model</span><input value={editForm.model} onChange={(e) => setEditForm((p) => ({ ...p, model: e.target.value }))} style={{ height: 38, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8 }} /></label>
              <label className="pn-field"><span>Yıl</span><input type="number" value={editForm.year} onChange={(e) => setEditForm((p) => ({ ...p, year: e.target.value }))} style={{ height: 38, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8 }} /></label>
              <label className="pn-field"><span>Fiyat</span><input type="number" value={editForm.price} onChange={(e) => setEditForm((p) => ({ ...p, price: e.target.value }))} style={{ height: 38, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8 }} /></label>
              <label className="pn-field"><span>Para birimi</span><select value={editForm.currency} onChange={(e) => setEditForm((p) => ({ ...p, currency: e.target.value }))} style={{ height: 38, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8 }}><option value="TL">TL</option><option value="EUR">EUR</option></select></label>
              <label className="pn-field"><span>Şehir</span><input value={editForm.city} onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))} style={{ height: 38, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8 }} /></label>
              <label className="pn-field"><span>Durum</span><select value={editForm.status} onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))} style={{ height: 38, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8 }}><option value="draft">Taslak</option><option value="active">Yayında</option><option value="passive">Pasif</option><option value="sold">Satıldı</option><option value="rejected">Reddedildi</option></select></label>
            </div>
            <label className="pn-field" style={{ display: "block", marginTop: 10 }}>
              <span>Açıklama</span>
              <textarea value={editForm.description} onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))} rows={4} style={{ width: "100%", padding: 10, border: "1px solid #d9e0e8", borderRadius: 8, marginTop: 4 }} />
            </label>
            <div style={{ marginTop: 14 }}>
              <h3 style={{ fontSize: 14, marginBottom: 8 }}>Fotoğraflar ({editMedia.length})</h3>
              {editMedia.length === 0 ? (
                <p className="pn-note">Bu ilanda fotoğraf yok.</p>
              ) : (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {editMedia.map((m) => {
                    const url = supabase.storage.from("listing-images").getPublicUrl(m.storage_key).data.publicUrl;
                    return (
                      <a key={m.id} href={url} target="_blank" rel="noreferrer" style={{ display: "block", border: "1px solid #e6eaf0", borderRadius: 8, overflow: "hidden" }}>
                        <Image src={url} alt="İlan fotoğrafı" width={120} height={90} style={{ objectFit: "cover" }} />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16, justifyContent: "flex-end" }}>
              <button type="button" className="pn-btn secondary" onClick={() => setEditListing(null)}>Vazgeç</button>
              <button type="button" className="pn-btn primary" disabled={editBusy} onClick={saveEdit}>{editBusy ? "Kaydediliyor..." : "Kaydet"}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
