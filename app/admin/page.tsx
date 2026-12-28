"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  BarChart3,
  Building2,
  Car,
  Check,
  ChevronLeft,
  Flag,
  LayoutDashboard,
  MessageSquare,
  ScrollText,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { formatPrice, parseCity } from "@/lib/listings";
import "../panel/panel.css";

type Tab =
  | "ozet"
  | "ilanlar"
  | "kullanicilar"
  | "sikayetler"
  | "vitrin"
  | "magaza"
  | "mesajlar"
  | "istatistikler"
  | "kayitlar";

type ListingRow = {
  id: string;
  user_id: string;
  profiles?: { full_name?: string | null; phone?: string | null } | null;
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
  resolved_by?: string | null;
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
  is_approved?: boolean;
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

type OrgRow = {
  id: string;
  name: string | null;
  slug: string | null;
  city: string | null;
  country_code: string | null;
  tax_number: string | null;
  tax_office: string | null;
  trade_license_no: string | null;
  verification_status: string | null;
  tax_doc_path?: string | null;
  license_doc_path?: string | null;
  created_at: string | null;
};

type Counts = {
  total: number;
  active: number;
  draft: number;
  rejected: number;
  sold: number;
  passive: number;
  featured: number;
  users: number;
  pendingReports: number;
  conversations: number;
  organizations: number;
};

const PAGE_SIZE = 50;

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
  const [refreshKey, setRefreshKey] = useState(0);

  const [counts, setCounts] = useState<Counts>({
    total: 0, active: 0, draft: 0, rejected: 0, sold: 0, passive: 0,
    featured: 0, users: 0, pendingReports: 0, conversations: 0, organizations: 0,
  });

  const [listings, setListings] = useState<ListingRow[]>([]);
  const [listingTotal, setListingTotal] = useState(0);
  const [listingPage, setListingPage] = useState(0);
  const [listingQuery, setListingQuery] = useState("");
  const [listingStatus, setListingStatus] = useState("all");
  const [listingCity, setListingCity] = useState("");
  const [listingBrand, setListingBrand] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");

  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [userTotal, setUserTotal] = useState(0);
  const [userPage, setUserPage] = useState(0);
  const [userQuery, setUserQuery] = useState("");
  const [banDays, setBanDays] = useState<Record<string, string>>({});

  const [reports, setReports] = useState<ReportRow[]>([]);
  const [reportTotal, setReportTotal] = useState(0);
  const [reportPage, setReportPage] = useState(0);

  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [reportedListingIds, setReportedListingIds] = useState<string[]>([]);

  const [organizations, setOrganizations] = useState<OrgRow[]>([]);
  const [logs, setLogs] = useState<AdminLogRow[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});
  const [owners, setOwners] = useState<Record<string, { full_name?: string | null; phone?: string | null }>>({});

  const [editListing, setEditListing] = useState<ListingRow | null>(null);
  const [editMedia, setEditMedia] = useState<MediaRow[]>([]);
  const [editForm, setEditForm] = useState({ brand: "", model: "", year: "", price: "", currency: "TL", city: "", description: "", status: "draft" });
  const [editBusy, setEditBusy] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);

  const coverUrl = useCallback(
    (id: string) =>
      covers[id]
        ? supabase.storage.from("listing-images").getPublicUrl(covers[id]).data.publicUrl
        : "/placeholder-car.svg",
    [covers]
  );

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
    if (Object.keys(next).length > 0) setCovers((prev) => ({ ...prev, ...next }));
  }, []);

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

  const loadCounts = useCallback(async () => {
    const head = { count: "exact" as const, head: true };
    const [t, a, d, rj, s, p, f, u, rp, c, o] = await Promise.all([
      supabase.from("listings").select("id", head),
      supabase.from("listings").select("id", head).eq("status", "active"),
      supabase.from("listings").select("id", head).eq("status", "draft"),
      supabase.from("listings").select("id", head).eq("status", "rejected"),
      supabase.from("listings").select("id", head).eq("status", "sold"),
      supabase.from("listings").select("id", head).eq("status", "passive"),
      supabase.from("listings").select("id", head).eq("is_featured", true),
      supabase.from("profiles").select("id", head),
      supabase.from("listing_reports").select("id", head).neq("status", "resolved"),
      supabase.from("conversations").select("id", head),
      supabase.from("organizations").select("id", head),
    ]);
    setCounts({
      total: t.count || 0,
      active: a.count || 0,
      draft: d.count || 0,
      rejected: rj.count || 0,
      sold: s.count || 0,
      passive: p.count || 0,
      featured: f.count || 0,
      users: u.count || 0,
      pendingReports: rp.count || 0,
      conversations: c.count || 0,
      organizations: o.count || 0,
    });
  }, []);

  const loadLogs = useCallback(async () => {
    const { data } = await supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(100);
    setLogs((data as AdminLogRow[]) || []);
  }, []);

  const loadViews = useCallback(async () => {
    const { data } = await supabase.rpc("admin_listing_view_counts");
    const vc: Record<string, number> = {};
    ((data as { listing_id: string; views: number }[]) || []).forEach((r) => {
      vc[r.listing_id] = Number(r.views) || 0;
    });
    setViewCounts(vc);
  }, []);

  const loadOrganizations = useCallback(async () => {
    const { data } = await supabase
      .from("organizations")
      .select("id, name, slug, city, country_code, tax_number, tax_office, trade_license_no, verification_status, tax_doc_path, license_doc_path, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    setOrganizations((data as OrgRow[]) || []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        router.replace("/admin/giris");
        return;
      }
      setUserId(user.id);
      setEmail(user.email || "");
      // Önce profiles tablosundan doğrudan oku (RPC'den bağımsız)
      const { data: prof, error: profErr } = await supabase
        .from("profiles")
        .select("is_admin")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      let admin = Boolean((prof as { is_admin?: boolean } | null)?.is_admin);
      if (profErr) setAdminError(profErr.message);
      if (!prof) {
        // Yedek: RPC
        const { data: adminFlag, error: rpcErr } = await supabase.schema("public").rpc("is_admin");
        if (rpcErr) setAdminError(rpcErr.message + " (rpc)");
        admin = Boolean(adminFlag);
      }
      setIsAdmin(admin);
      if (admin) {
        await Promise.all([loadCounts(), loadLogs(), loadViews(), loadOrganizations()]);
      }
      setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [loadCounts, loadLogs, loadViews, loadOrganizations, router]);

  // İlan listesi: filtreler ve sayfalama veritabanında
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function load() {
      let q = supabase
        .from("listings")
        .select("*, profiles(full_name, phone)", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(listingPage * PAGE_SIZE, listingPage * PAGE_SIZE + PAGE_SIZE - 1);
      if (listingStatus !== "all") q = q.eq("status", listingStatus);
      if (listingBrand.trim()) q = q.ilike("brand", `%${listingBrand.trim()}%`);
      if (listingCity.trim()) q = q.ilike("city", `%${listingCity.trim()}%`);
      if (listingQuery.trim()) {
        const term = listingQuery.trim();
        q = q.or(`brand.ilike.%${term}%,model.ilike.%${term}%,city.ilike.%${term}%`);
      }
      const min = priceMin.trim() === "" ? null : Number(priceMin);
      const max = priceMax.trim() === "" ? null : Number(priceMax);
      if (min !== null && !Number.isNaN(min)) q = q.gte("price", min);
      if (max !== null && !Number.isNaN(max)) q = q.lte("price", max);
      const { data, count, error } = await q;
      if (cancelled) return;
      if (error) setQueryError("İlan sorgusu: " + error.message);
      const rows = (data as ListingRow[]) || [];
      setListings(rows);
      setListingTotal(count || 0);
      loadCovers(rows.map((l) => l.id));
      // İlan sahiplerini yükle
      const ownerIds = Array.from(new Set(rows.map((l) => l.user_id).filter(Boolean)));
      if (ownerIds.length > 0) {
        supabase.from("profiles").select("id, full_name, phone").in("id", ownerIds).then(({ data: profs, error: oErr }) => {
          if (oErr) setQueryError("Sahip sorgusu: " + oErr.message);
          const map: Record<string, { full_name?: string | null; phone?: string | null }> = {};
          ((profs as { id: string; full_name?: string | null; phone?: string | null }[]) || []).forEach((p) => {
            map[p.id] = { full_name: p.full_name, phone: p.phone };
          });
          setOwners((prev) => ({ ...prev, ...map }));
        });
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, listingPage, listingStatus, listingBrand, listingCity, listingQuery, priceMin, priceMax, refreshKey, loadCovers]);

  // Üye listesi: arama ve sayfalama veritabanında
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function load() {
      let q = supabase
        .from("profiles")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(userPage * PAGE_SIZE, userPage * PAGE_SIZE + PAGE_SIZE - 1);
      if (userQuery.trim()) {
        const term = userQuery.trim();
        q = q.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%`);
      }
      const { data, count, error } = await q;
      if (cancelled) return;
      if (error) setQueryError("Üye sorgusu: " + error.message);
      setProfiles((data as ProfileRow[]) || []);
      setUserTotal(count || 0);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, userPage, userQuery, refreshKey]);

  // Şikayet listesi: sayfalama veritabanında
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function load() {
      const { data, count, error } = await supabase
        .from("listing_reports")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(reportPage * PAGE_SIZE, reportPage * PAGE_SIZE + PAGE_SIZE - 1);
      if (cancelled) return;
      if (error) setQueryError("Şikâyet sorgusu: " + error.message);
      setReports((data as ReportRow[]) || []);
      setReportTotal(count || 0);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, reportPage, refreshKey]);

  // Mesaj denetimi: yalnızca şikayet edilen ilanların konuşmaları (KVKK)
  useEffect(() => {
    if (!isAdmin || tab !== "mesajlar") return;
    let cancelled = false;
    async function load() {
      const { data: rep } = await supabase
        .from("listing_reports")
        .select("listing_id")
        .order("created_at", { ascending: false })
        .limit(200);
      const ids = Array.from(new Set(((rep as { listing_id: string }[]) || []).map((r) => r.listing_id).filter(Boolean)));
      if (cancelled) return;
      setReportedListingIds(ids);
      if (ids.length === 0) {
        setConversations([]);
        setMessages([]);
        return;
      }
      const { data: conv } = await supabase
        .from("conversations")
        .select("id, listing_id, buyer_id, seller_id, last_message_at")
        .in("listing_id", ids)
        .order("last_message_at", { ascending: false })
        .limit(100);
      if (cancelled) return;
      const convs = (conv as ConversationRow[]) || [];
      setConversations(convs);
      const convIds = convs.map((c) => c.id);
      if (convIds.length === 0) {
        setMessages([]);
        return;
      }
      const { data: msgs } = await supabase
        .from("messages")
        .select("id, conversation_id, sender_id, content, created_at")
        .in("conversation_id", convIds)
        .order("created_at", { ascending: false })
        .limit(300);
      if (cancelled) return;
      setMessages((msgs as MessageRow[]) || []);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, tab, refreshKey]);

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
      const { error, count } = await supabase.from("listings").update({ status: next }, { count: "exact" }).eq("id", id);
      if (error) {
        setMsg({ type: "err", text: "Durum güncellenemedi: " + error.message });
      } else if (count === 0) {
        setMsg({ type: "err", text: "Durum güncellenemedi: kayıt bulunamadı veya yetki yok." });
      } else {
        setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: next } : l)));
        setMsg({ type: "ok", text: "İlan durumu güncellendi." });
        await logAction("listing_status", "listing", id, { status: next });
        setRefreshKey((k) => k + 1);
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
      const { error, count } = await supabase.from("listings").update({ is_featured: value }, { count: "exact" }).eq("id", id);
      if (error) {
        setMsg({ type: "err", text: "Vitrin güncellenemedi: " + error.message });
      } else if (count === 0) {
        setMsg({ type: "err", text: "Vitrin güncellenemedi: kayıt bulunamadı veya yetki yok." });
      } else {
        setListings((prev) => prev.map((l) => (l.id === id ? { ...l, is_featured: value } : l)));
        setMsg({ type: "ok", text: value ? "İlan vitrine alındı." : "İlan vitrinden çıkarıldı." });
        await logAction("listing_featured", "listing", id, { is_featured: value });
        setRefreshKey((k) => k + 1);
      }
      setBusyId(null);
    },
    [userId, busyId, logAction]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (!userId || busyId) return;
      if (!window.confirm("Bu ilan kalıcı olarak silinecek. Emin misiniz?")) return;
      setBusyId(id);
      setMsg(null);
      const { error, count } = await supabase.from("listings").delete({ count: "exact" }).eq("id", id);
      if (error) {
        setMsg({ type: "err", text: "İlan silinemedi: " + error.message });
      } else if (count === 0) {
        setMsg({ type: "err", text: "İlan silinemedi: kayıt bulunamadı veya yetki yok." });
      } else {
        setListings((prev) => prev.filter((l) => l.id !== id));
        setMsg({ type: "ok", text: "İlan silindi." });
        await logAction("listing_delete", "listing", id, {});
        setRefreshKey((k) => k + 1);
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
      const { error, count } = await supabase
        .from("listing_reports")
        .update({ status: "resolved", resolved_at: new Date().toISOString(), resolved_by: userId }, { count: "exact" })
        .eq("id", id);
      if (error) {
        setMsg({ type: "err", text: "Şikayet sonuçlandırılamadı: " + error.message });
      } else if (count === 0) {
        setMsg({ type: "err", text: "Şikayet sonuçlandırılamadı: kayıt bulunamadı veya yetki yok." });
      } else {
        setReports((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, status: "resolved", resolved_at: new Date().toISOString(), resolved_by: userId } : r
          )
        );
        setMsg({ type: "ok", text: "Şikayet sonuçlandırıldı." });
        await logAction("report_resolved", "report", String(id), {});
        setRefreshKey((k) => k + 1);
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
      const { error, count } = await supabase.from("profiles").update(payload, { count: "exact" }).eq("id", profileId);
      if (error) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: " + error.message });
      } else if (count === 0) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: kayıt bulunamadı veya yetki yok." });
      } else {
        setProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, ...payload } : p)));
        setMsg({ type: "ok", text: banned ? "Kullanıcı engellendi." : "Kullanıcı engeli kaldırıldı." });
        await logAction(banned ? "user_ban" : "user_unban", "profile", profileId, payload);
        setRefreshKey((k) => k + 1);
      }
      setBusyId(null);
    },
    [userId, busyId, banDays, logAction]
  );

  const handleApprove = useCallback(
    async (profileId: string, approved: boolean) => {
      if (!userId || busyId) return;
      setBusyId(profileId);
      setMsg(null);
      const { error, count } = await supabase.from("profiles").update({ is_approved: approved }, { count: "exact" }).eq("id", profileId);
      if (error) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: " + error.message });
      } else if (count === 0) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: kayıt bulunamadı veya yetki yok." });
      } else {
        setProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, is_approved: approved } : p)));
        setMsg({ type: "ok", text: approved ? "Üyelik onaylandı." : "Üyelik onayı kaldırıldı." });
        await logAction(approved ? "user_approve" : "user_unapprove", "profile", profileId, { is_approved: approved });
        setRefreshKey((k) => k + 1);
      }
      setBusyId(null);
    },
    [userId, busyId, logAction]
  );

  const handleSuspicious = useCallback(
    async (profileId: string, value: boolean) => {
      if (!userId || busyId) return;
      setBusyId(profileId);
      setMsg(null);
      const { error, count } = await supabase.from("profiles").update({ is_suspicious: value }, { count: "exact" }).eq("id", profileId);
      if (error) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: " + error.message });
      } else if (count === 0) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: kayıt bulunamadı veya yetki yok." });
      } else {
        setProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, is_suspicious: value } : p)));
        setMsg({ type: "ok", text: value ? "Kullanıcı şüpheli olarak işaretlendi." : "Şüpheli işareti kaldırıldı." });
        await logAction(value ? "user_suspicious" : "user_suspicious_clear", "profile", profileId, { is_suspicious: value });
      }
      setBusyId(null);
    },
    [userId, busyId, logAction]
  );

  const handleOrgStatus = useCallback(
    async (orgId: string, status: "approved" | "rejected" | "pending") => {
      if (!userId || busyId) return;
      setBusyId(orgId);
      setMsg(null);
      const { error, count } = await supabase.from("organizations").update({ verification_status: status }, { count: "exact" }).eq("id", orgId);
      if (error) {
        setMsg({ type: "err", text: "Mağaza güncellenemedi: " + error.message });
      } else if (count === 0) {
        setMsg({ type: "err", text: "Mağaza güncellenemedi: kayıt bulunamadı veya yetki yok." });
      } else {
        setOrganizations((prev) => prev.map((o) => (o.id === orgId ? { ...o, verification_status: status } : o)));
        setMsg({ type: "ok", text: status === "approved" ? "Mağaza onaylandı." : status === "rejected" ? "Mağaza reddedildi." : "Mağaza beklemeye alındı." });
        await logAction("organization_status", "organization", orgId, { verification_status: status });
        setRefreshKey((k) => k + 1);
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
    const { error, count } = await supabase.from("listings").update(payload, { count: "exact" }).eq("id", editListing.id);
    if (error) {
      setMsg({ type: "err", text: "İlan güncellenemedi: " + error.message });
    } else if (count === 0) {
      setMsg({ type: "err", text: "İlan güncellenemedi: kayıt bulunamadı veya yetki yok." });
    } else {
      setListings((prev) => prev.map((l) => (l.id === editListing.id ? { ...l, ...payload } : l)));
      setMsg({ type: "ok", text: "İlan güncellendi." });
      await logAction("listing_update", "listing", editListing.id, payload);
      setRefreshKey((k) => k + 1);
      setEditListing(null);
    }
    setEditBusy(false);
  }, [editListing, editBusy, editForm, logAction]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/admin/giris");
  };

  if (loading) {
    return <div className="msj-state">Yükleniyor...</div>;
  }

  if (!userId) {
    return <div className="msj-state">Yönetici girişine yönlendiriliyor...</div>;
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
          <a href="/admin/giris" className="vd-btn secondary">Başka hesapla gir</a>
          <Link href="/" className="vd-btn secondary">Ana sayfa</Link>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "ozet", label: "Genel bakış", icon: <LayoutDashboard size={16} /> },
    { id: "ilanlar", label: "İlan yönetimi", icon: <Car size={16} />, badge: counts.total },
    { id: "kullanicilar", label: "Üye yönetimi", icon: <Users size={16} />, badge: counts.users },
    { id: "sikayetler", label: "Şikâyetler", icon: <Flag size={16} />, badge: counts.pendingReports },
    { id: "vitrin", label: "Vitrin yönetimi", icon: <Star size={16} />, badge: counts.featured },
    { id: "magaza", label: "Mağaza onayı", icon: <Building2 size={16} />, badge: organizations.filter((o) => o.verification_status !== "approved").length },
    { id: "mesajlar", label: "Mesaj denetimi", icon: <MessageSquare size={16} /> },
    { id: "istatistikler", label: "İstatistikler", icon: <BarChart3 size={16} /> },
    { id: "kayitlar", label: "Yönetici kayıtları", icon: <ScrollText size={16} />, badge: logs.length },
  ];

  const listingPages = Math.max(1, Math.ceil(listingTotal / PAGE_SIZE));
  const userPages = Math.max(1, Math.ceil(userTotal / PAGE_SIZE));
  const reportPages = Math.max(1, Math.ceil(reportTotal / PAGE_SIZE));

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
          {queryError && <div className="pn-alert err" style={{ marginBottom: 12 }}>{queryError}</div>}

          {tab === "ozet" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Genel bakış</h2>
                  <p>Platformdaki güncel sayılar.</p>
                </div>
              </div>
              <div className="pn-stats-grid">
                <div className="pn-stat"><b>{counts.total}</b><span>Toplam ilan</span></div>
                <div className="pn-stat"><b>{counts.active}</b><span>Yayındaki ilan</span></div>
                <div className="pn-stat"><b>{counts.draft}</b><span>Bekleyen ilan</span></div>
                <div className="pn-stat"><b>{counts.rejected}</b><span>Reddedilen ilan</span></div>
                <div className="pn-stat"><b>{counts.users}</b><span>Kullanıcı</span></div>
                <div className="pn-stat"><b>{counts.pendingReports}</b><span>Açık şikayet</span></div>
                <div className="pn-stat"><b>{counts.featured}</b><span>Vitrindeki ilan</span></div>
                <div className="pn-stat"><b>{counts.organizations}</b><span>Mağaza</span></div>
              </div>
              <p className="pn-note">
                Güvenlik notu: Yönetici yetkisi Supabase RLS ile sunucu tarafında kontrol edilir. Bu sayfayı gizlemek tek başına yeterli değildir.
              </p>
            </div>
          )}

          {tab === "ilanlar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>İlan yönetimi</h2>
                  <p>{listingTotal} ilan · sayfa {listingPage + 1} / {listingPages}</p>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input type="search" placeholder="Marka, model, şehir" value={listingQuery} onChange={(e) => { setListingQuery(e.target.value); setListingPage(0); }} style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13 }} />
                  <input type="search" placeholder="Marka" value={listingBrand} onChange={(e) => { setListingBrand(e.target.value); setListingPage(0); }} style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13, width: 110 }} />
                  <input type="search" placeholder="Şehir" value={listingCity} onChange={(e) => { setListingCity(e.target.value); setListingPage(0); }} style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13, width: 110 }} />
                  <input type="number" placeholder="Min fiyat" value={priceMin} onChange={(e) => { setPriceMin(e.target.value); setListingPage(0); }} style={{ height: 36, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13, width: 95 }} />
                  <input type="number" placeholder="Max fiyat" value={priceMax} onChange={(e) => { setPriceMax(e.target.value); setListingPage(0); }} style={{ height: 36, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13, width: 95 }} />
                  <select value={listingStatus} onChange={(e) => { setListingStatus(e.target.value); setListingPage(0); }} style={{ height: 36, padding: "0 10px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13 }}>
                    <option value="all">Tüm durumlar</option>
                    <option value="draft">Taslak</option>
                    <option value="active">Yayında</option>
                    <option value="passive">Pasif</option>
                    <option value="sold">Satıldı</option>
                    <option value="rejected">Reddedildi</option>
                  </select>
                </div>
              </div>

              {listings.length === 0 ? (
                <div className="pn-empty"><b>İlan bulunamadı.</b></div>
              ) : (
                <div className="pn-list">
                  {listings.map((l) => (
                    <article key={l.id} className="pn-row">
                      <a href={`/ilan/${l.id}`} className="pn-thumb" aria-label={listingTitle(l)}>
                        <Image src={coverUrl(l.id)} alt={listingTitle(l)} width={96} height={68} loading="lazy" />
                      </a>
                      <div className="pn-row-info">
                        <a href={`/ilan/${l.id}`} className="pn-row-title">{listingTitle(l)}</a>
                        <div className="pn-row-meta">
                          <span>Sahip: {l.profiles?.full_name || owners[l.user_id]?.full_name || shortId(l.user_id)}{l.profiles?.phone || owners[l.user_id]?.phone ? ` · ${l.profiles?.phone || owners[l.user_id]?.phone}` : ""}</span>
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
                          <button type="button" className="pn-status-btn" disabled={busyId === l.id} onClick={() => handleDelete(l.id)}>Sil</button>
                          <a href={`/ilan/${l.id}`} className="pn-link">İlanı aç →</a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {listingPages > 1 && (
                <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14 }}>
                  <button type="button" className="pn-btn secondary" disabled={listingPage === 0} onClick={() => setListingPage((p) => Math.max(0, p - 1))}>Önceki</button>
                  <span style={{ alignSelf: "center", fontSize: 13 }}>{listingPage + 1} / {listingPages}</span>
                  <button type="button" className="pn-btn secondary" disabled={listingPage + 1 >= listingPages} onClick={() => setListingPage((p) => p + 1)}>Sonraki</button>
                </div>
              )}
            </div>
          )}

          {tab === "kullanicilar" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Üye yönetimi</h2>
                  <p>{userTotal} kullanıcı · sayfa {userPage + 1} / {userPages}</p>
                </div>
                <input type="search" placeholder="Ad, telefon" value={userQuery} onChange={(e) => { setUserQuery(e.target.value); setUserPage(0); }} style={{ height: 36, padding: "0 12px", border: "1px solid #d9e0e8", borderRadius: 8, fontSize: 13 }} />
              </div>
              <p className="pn-note">Yönetici yetkisi yalnızca Supabase SQL ile verilir. Bu ekranda yönetici yetkisi değiştirilmez.</p>
              {profiles.length === 0 ? (
                <div className="pn-empty"><b>Kullanıcı bulunamadı.</b></div>
              ) : (
                <div className="pn-list">
                  {profiles.map((p) => {
                    const banned = Boolean(p.is_banned);
                    const approved = p.is_approved !== false;
                    return (
                      <article key={p.id} className="pn-row" style={{ alignItems: "flex-start" }}>
                        <div className="pn-row-info">
                          <div className="pn-row-title">{p.full_name || "İsimsiz kullanıcı"}</div>
                          <div className="pn-row-meta">
                            <span>ID: {shortId(p.id)}</span>
                            {p.phone && <span>{p.phone}</span>}
                            {p.is_admin && <span>Yönetici</span>}
                            {!approved && <span>Onay bekliyor</span>}
                            {banned && <span>Engelli{p.banned_until ? ` (${new Date(p.banned_until).toLocaleDateString("tr-TR")} tarihine kadar)` : ""}</span>}
                            {p.is_suspicious && <span>Şüpheli</span>}
                          </div>
                        </div>
                        <div className="pn-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
                          <span className={`pn-pill${banned || !approved ? " off" : ""}`}>{banned ? "Engelli" : !approved ? "Onay bekliyor" : (p.is_admin ? "Yönetici" : "Kullanıcı")}</span>
                          {!p.is_admin && (
                            <>
                              <button type="button" className={`pn-btn ${approved ? "secondary" : "primary"}`} disabled={busyId === p.id} onClick={() => handleApprove(p.id, !approved)}>
                                {approved ? "Onayı kaldır" : "Üyeliği onayla"}
                              </button>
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
              {userPages > 1 && (
                <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14 }}>
                  <button type="button" className="pn-btn secondary" disabled={userPage === 0} onClick={() => setUserPage((p) => Math.max(0, p - 1))}>Önceki</button>
                  <span style={{ alignSelf: "center", fontSize: 13 }}>{userPage + 1} / {userPages}</span>
                  <button type="button" className="pn-btn secondary" disabled={userPage + 1 >= userPages} onClick={() => setUserPage((p) => p + 1)}>Sonraki</button>
                </div>
              )}
            </div>
          )}

          {tab === "sikayetler" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Şikâyet yönetimi</h2>
                  <p>{reportTotal} şikayet · {counts.pendingReports} açık · sayfa {reportPage + 1} / {reportPages}</p>
                </div>
              </div>
              {reports.length === 0 ? (
                <div className="pn-empty"><b>Şikayet yok.</b></div>
              ) : (
                <div className="pn-list">
                  {reports.map((r) => (
                    <article key={r.id} className="pn-row">
                      <div className="pn-row-info">
                        <div className="pn-row-title">İlan {shortId(r.listing_id)} · {r.reason}</div>
                        <div className="pn-row-meta">
                          <span>{new Date(r.created_at).toLocaleString("tr-TR")}</span>
                          <span>{r.reporter_id ? `Bildiren: ${shortId(r.reporter_id)}` : "Anonim"}</span>
                          <span>{r.status === "resolved" ? "Sonuçlandı" : "Açık"}</span>
                        </div>
                        {r.details && <div className="pn-row-meta"><span>Detay: {r.details}</span></div>}
                        {r.resolved_at && <div className="pn-row-meta"><span>Sonuçlanma: {new Date(r.resolved_at).toLocaleString("tr-TR")}{r.resolved_by ? ` · ${shortId(r.resolved_by)}` : ""}</span></div>}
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
                        <a href={`/ilan/${r.listing_id}`} className="pn-link">İlanı aç →</a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {reportPages > 1 && (
                <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14 }}>
                  <button type="button" className="pn-btn secondary" disabled={reportPage === 0} onClick={() => setReportPage((p) => Math.max(0, p - 1))}>Önceki</button>
                  <span style={{ alignSelf: "center", fontSize: 13 }}>{reportPage + 1} / {reportPages}</span>
                  <button type="button" className="pn-btn secondary" disabled={reportPage + 1 >= reportPages} onClick={() => setReportPage((p) => p + 1)}>Sonraki</button>
                </div>
              )}
            </div>
          )}

          {tab === "vitrin" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Vitrin yönetimi</h2>
                  <p>{counts.featured} ilan vitrinde.</p>
                </div>
              </div>
              {listings.filter((l) => l.is_featured).length === 0 ? (
                <div className="pn-empty"><b>Bu sayfada vitrinde ilan yok.</b><p>İlan yönetimi bölümünden vitrine alın.</p></div>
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

          {tab === "magaza" && (
            <div className="pn-card">
              <div className="pn-head">
                <div>
                  <h2>Mağaza onayı</h2>
                  <p>{organizations.length} mağaza başvurusu.</p>
                </div>
              </div>
              {organizations.length === 0 ? (
                <div className="pn-empty"><b>Mağaza başvurusu yok.</b></div>
              ) : (
                <div className="pn-list">
                  {organizations.map((o) => (
                    <article key={o.id} className="pn-row" style={{ alignItems: "flex-start" }}>
                      <div className="pn-row-info">
                        <div className="pn-row-title">{o.name || "İsimsiz mağaza"}</div>
                        <div className="pn-row-meta">
                          <span>{o.city || "Şehir yok"}{o.country_code ? ` · ${o.country_code}` : ""}</span>
                          {o.tax_number && <span>Vergi No: {o.tax_number}</span>}
                          {o.tax_office && <span>Vergi Dairesi: {o.tax_office}</span>}
                          {o.trade_license_no && <span>Yetki Belgesi: {o.trade_license_no}</span>}
                          <span>{o.verification_status === "approved" ? "Onaylı" : o.verification_status === "rejected" ? "Reddedildi" : "Bekliyor"}</span>
                        </div>
                        {(o.tax_doc_path || o.license_doc_path) && (
                          <div className="pn-row-meta">
                            {o.tax_doc_path && <span>Vergi levhası yüklü</span>}
                            {o.license_doc_path && <span>Yetki belgesi yüklü</span>}
                          </div>
                        )}
                      </div>
                      <div className="pn-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
                        <span className={`pn-pill${o.verification_status === "approved" ? "" : " off"}`}>
                          {o.verification_status === "approved" ? "Onaylı" : o.verification_status === "rejected" ? "Reddedildi" : "Bekliyor"}
                        </span>
                        {o.verification_status !== "approved" && (
                          <button type="button" className="pn-btn primary" disabled={busyId === o.id} onClick={() => handleOrgStatus(o.id, "approved")}>Onayla</button>
                        )}
                        {o.verification_status !== "rejected" && (
                          <button type="button" className="pn-btn danger" disabled={busyId === o.id} onClick={() => handleOrgStatus(o.id, "rejected")}>Reddet</button>
                        )}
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
                  <p>Yalnızca şikâyet edilen ilanların konuşmaları (salt okunur).</p>
                </div>
              </div>
              <p className="pn-note">KVKK gereği özel mesajlar yalnızca şikâyet incelemesi için açılır. Bu durum KVKK aydınlatma metninde belirtilmelidir.</p>
              {reportedListingIds.length === 0 ? (
                <div className="pn-empty"><b>Şikâyet edilen ilan yok.</b><p>Mesaj denetimi için şikâyet bulunmalıdır.</p></div>
              ) : conversations.length === 0 ? (
                <div className="pn-empty"><b>Şikâyet edilen ilanlarda sohbet yok.</b></div>
              ) : (
                <div className="pn-list">
                  {conversations.map((c) => {
                    const convMsgs = messages.filter((m) => m.conversation_id === c.id).slice(0, 5);
                    return (
                      <article key={c.id} className="pn-row" style={{ alignItems: "flex-start" }}>
                        <div className="pn-row-info">
                          <div className="pn-row-title">İlan {shortId(c.listing_id)}</div>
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
                <div className="pn-stat"><b>{stats.dailyListings}</b><span>Son 24 saat ilan (bu sayfa)</span></div>
                <div className="pn-stat"><b>{stats.monthlyListings}</b><span>Son 30 gün ilan (bu sayfa)</span></div>
                <div className="pn-stat"><b>{stats.newUsers}</b><span>Son 30 gün üye (bu sayfa)</span></div>
                <div className="pn-stat"><b>{counts.active}</b><span>Yayında</span></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 16 }}>
                <div>
                  <h3 style={{ fontSize: 14, marginBottom: 8 }}>Şehir dağılımı (bu sayfa)</h3>
                  <div className="pn-list">
                    {stats.topCities.map(([name, count]) => (
                      <div key={name} className="pn-row-meta" style={{ justifyContent: "space-between" }}><span>{name}</span><strong>{count}</strong></div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 style={{ fontSize: 14, marginBottom: 8 }}>Marka dağılımı (bu sayfa)</h3>
                  <div className="pn-list">
                    {stats.topBrands.map(([name, count]) => (
                      <div key={name} className="pn-row-meta" style={{ justifyContent: "space-between" }}><span>{name}</span><strong>{count}</strong></div>
                    ))}
                  </div>
                </div>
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
                  <p className="pn-note">Vitrindeki {counts.featured} ilan · bu sayfada {stats.featuredViews} görüntülenme</p>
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
