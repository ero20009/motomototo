"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Building2,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  CircleDollarSign,
  Clock,
  Flag,
  LayoutDashboard,
  MessageSquare,
  ScrollText,
  Settings,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { formatPrice, parseCity } from "@/lib/listings";
import "../panel/panel.css";
import "./admin.css";

type Tab =
  | "ozet"
  | "ilanlar"
  | "bekleyen"
  | "aktif"
  | "satilan"
  | "kullanicilar"
  | "vitrin"
  | "raporlar"
  | "ayarlar";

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
  email?: string | null;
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

type StatsListing = {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  currency: string | null;
  city: string | null;
  is_featured: boolean | null;
  created_at: string | null;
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

const LOG_ACTION_LABELS: Record<string, string> = {
  listing_status: "İlan durumu değiştirildi",
  listing_featured: "Vitrin ayarı değiştirildi",
  listing_delete: "İlan silindi",
  listing_update: "İlan düzenlendi",
  user_approve: "Üyelik onaylandı",
  user_unapprove: "Üyelik onayı kaldırıldı",
  user_ban: "Kullanıcı engellendi",
  user_unban: "Kullanıcı engeli kaldırıldı",
  user_suspicious: "Kullanıcı şüpheli işaretlendi",
  user_suspicious_clear: "Şüpheli işareti kaldırıldı",
  report_resolved: "Şikâyet sonuçlandırıldı",
  organization_status: "Mağaza durumu güncellendi",
};

function listingTitle(l: { year: number; brand: string; model: string }) {
  return `${l.year} ${l.brand} ${l.model}`;
}

function statusLabel(status: string | null | undefined) {
  if (status === "active") return "Yayında";
  if (status === "sold") return "Satıldı";
  if (status === "passive") return "Pasif";
  if (status === "rejected") return "Reddedildi";
  return "Onay bekliyor";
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

  const [featuredListings, setFeaturedListings] = useState<ListingRow[]>([]);
  const [vitrinQuery, setVitrinQuery] = useState("");
  const [vitrinCandidates, setVitrinCandidates] = useState<ListingRow[]>([]);

  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [userEmails, setUserEmails] = useState<Record<string, string>>({});
  const [emailsUnavailable, setEmailsUnavailable] = useState(false);
  const [userTotal, setUserTotal] = useState(0);
  const [userPage, setUserPage] = useState(0);
  const [userQuery, setUserQuery] = useState("");
  const [banDays, setBanDays] = useState<Record<string, string>>({});

  const [reports, setReports] = useState<ReportRow[]>([]);
  const [reportTotal, setReportTotal] = useState(0);
  type MessageReportRow = { id: number; message_id: string; reporter_id: string; reported_user_id: string; reason: string; details: string | null; status: string; created_at: string; resolved_at: string | null; resolved_by: string | null };
  const [messageReports, setMessageReports] = useState<MessageReportRow[]>([]);
  const [reportPage, setReportPage] = useState(0);

  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [reportedListingIds, setReportedListingIds] = useState<string[]>([]);

  const [organizations, setOrganizations] = useState<OrgRow[]>([]);
  const [logs, setLogs] = useState<AdminLogRow[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});
  const [owners, setOwners] = useState<Record<string, { full_name?: string | null; phone?: string | null }>>({});
  const [statsListings, setStatsListings] = useState<StatsListing[]>([]);
  const [statsUsers, setStatsUsers] = useState<{ created_at: string | null }[]>([]);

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
    const { data, error } = await supabase
      .from("listing_media")
      .select("listing_id, storage_key, is_cover, sort_order")
      .in("listing_id", unique)
      .order("is_cover", { ascending: false })
      .order("sort_order", { ascending: true });
    if (error) setQueryError("Kapak sorgusu: " + error.message);
    const next: Record<string, string> = {};
    (data || []).forEach((m: { listing_id: string; storage_key: string }) => {
      const key = String(m.listing_id);
      if (!next[key]) next[key] = m.storage_key;
    });
    if (Object.keys(next).length > 0) setCovers((prev) => ({ ...prev, ...next }));
  }, []);

  const loadOwners = useCallback(async (rows: ListingRow[]) => {
    const ownerIds = Array.from(new Set(rows.map((l) => l.user_id).filter(Boolean)));
    if (ownerIds.length === 0) return;
    const { data: profs, error: oErr } = await supabase.from("profiles").select("id, full_name, phone").in("id", ownerIds);
    if (oErr) { setQueryError("Sahip sorgusu: " + oErr.message); return; }
    const map: Record<string, { full_name?: string | null; phone?: string | null }> = {};
    ((profs as { id: string; full_name?: string | null; phone?: string | null }[]) || []).forEach((p) => {
      map[p.id] = { full_name: p.full_name, phone: p.phone };
    });
    setOwners((prev) => ({ ...prev, ...map }));
  }, []);

  const logAction = useCallback(
    async (action: string, targetType: string, targetId: string, details?: Record<string, unknown>) => {
      if (!userId) return;
      const { error } = await supabase.from("admin_logs").insert({
        admin_id: userId,
        action,
        target_type: targetType,
        target_id: targetId,
        details: details || null,
      });
      if (error) setQueryError("İşlem kaydı: " + error.message);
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
    const errs = [t.error, a.error, d.error, rj.error, s.error, p.error, f.error, u.error, rp.error, c.error, o.error].filter(Boolean);
    if (errs.length) setQueryError("Sayı sorgusu: " + (errs[0] as { message: string }).message);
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
    const { data, error } = await supabase
      .from("organizations")
      .select("id, name, slug, city, country_code, tax_number, tax_office, trade_license_no, verification_status, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) { setQueryError("Mağaza sorgusu: " + error.message); return; }
    setOrganizations((data as OrgRow[]) || []);
  }, []);

  const loadStatsListings = useCallback(async () => {
    const [lRes, uRes] = await Promise.all([
      supabase
        .from("listings")
        .select("id, brand, model, year, price, currency, city, is_featured, created_at")
        .limit(5000),
      supabase.from("profiles").select("created_at").limit(5000),
    ]);
    if (lRes.error) setQueryError("İstatistik sorgusu: " + lRes.error.message);
    setStatsListings((lRes.data as StatsListing[]) || []);
    setStatsUsers(((uRes.data as { created_at: string | null }[]) || []));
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
      const { data: prof, error: profErr } = await supabase
        .from("profiles")
        .select("is_admin")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      let admin = Boolean((prof as { is_admin?: boolean } | null)?.is_admin);
      if (profErr) setAdminError(profErr.message);
      if (!prof) {
        const { data: adminFlag, error: rpcErr } = await supabase.schema("public").rpc("is_admin");
        if (rpcErr) setAdminError(rpcErr.message + " (rpc)");
        admin = Boolean(adminFlag);
      }
      setIsAdmin(admin);
      if (admin) {
        await Promise.all([loadCounts(), loadLogs(), loadViews(), loadOrganizations(), loadStatsListings()]);
      }
      setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [loadCounts, loadLogs, loadViews, loadOrganizations, loadStatsListings, router]);

  useEffect(() => {
    if (!isAdmin || refreshKey === 0) return;
    let cancelled = false;
    async function reload() {
      await Promise.all([loadCounts(), loadLogs(), loadOrganizations(), loadViews(), loadStatsListings()]);
      if (cancelled) return;
    }
    reload();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, refreshKey, loadCounts, loadLogs, loadOrganizations, loadViews, loadStatsListings]);

  const effectiveStatus =
    tab === "bekleyen" ? "draft" : tab === "aktif" ? "active" : tab === "satilan" ? "sold" : listingStatus;

  // İlan listesi: filtreler ve sayfalama veritabanında
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function load() {
      const build = (withProfile: boolean) => {
        const cols = withProfile
          ? "id, user_id, brand, model, year, price, currency, city, description, status, is_featured, created_at, profiles(full_name, phone)"
          : "id, user_id, brand, model, year, price, currency, city, description, status, is_featured, created_at";
        let q = supabase
          .from("listings")
          .select(cols, { count: "exact" })
          .order("created_at", { ascending: false })
          .range(listingPage * PAGE_SIZE, listingPage * PAGE_SIZE + PAGE_SIZE - 1);
        if (effectiveStatus !== "all") q = q.eq("status", effectiveStatus);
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
        return q;
      };
      type Res = { data: unknown; count: number | null; error: { message: string } | null };
      let res = (await build(true)) as unknown as Res;
      if (res.error && /relationship|embed|schema cache/i.test(res.error.message || "")) {
        res = (await build(false)) as unknown as Res;
      }
      if (cancelled) return;
      if (res.error) setQueryError("İlan sorgusu: " + res.error.message);
      else setQueryError(null);
      const rows = (res.data as ListingRow[]) || [];
      setListings(rows);
      setListingTotal(res.count || 0);
      loadCovers(rows.map((l) => l.id));
      loadOwners(rows);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, listingPage, effectiveStatus, listingBrand, listingCity, listingQuery, priceMin, priceMax, refreshKey, loadCovers, loadOwners]);

  // Ana vitrin: vitrindeki ilanlar
  useEffect(() => {
    if (!isAdmin || tab !== "vitrin") return;
    let cancelled = false;
    async function load() {
      const { data, error } = await supabase
        .from("listings")
        .select("id, user_id, brand, model, year, price, currency, city, description, status, is_featured, created_at, profiles(full_name, phone)")
        .eq("is_featured", true)
        .order("created_at", { ascending: false })
        .limit(100);
      if (cancelled) return;
      if (error) setQueryError("Vitrin sorgusu: " + error.message);
      const rows = (data as ListingRow[]) || [];
      setFeaturedListings(rows);
      loadCovers(rows.map((l) => l.id));
      loadOwners(rows);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, tab, refreshKey, loadCovers, loadOwners]);

  // Ana vitrin: vitrine alınacak aday ilan arama
  useEffect(() => {
    if (!isAdmin || tab !== "vitrin") return;
    let cancelled = false;
    async function load() {
      const term = vitrinQuery.trim();
      if (term.length < 2) {
        setVitrinCandidates([]);
        return;
      }
      const { data } = await supabase
        .from("listings")
        .select("id, user_id, brand, model, year, price, currency, city, status, is_featured, created_at")
        .eq("is_featured", false)
        .eq("status", "active")
        .or(`brand.ilike.%${term}%,model.ilike.%${term}%,city.ilike.%${term}%`)
        .order("created_at", { ascending: false })
        .limit(20);
      if (cancelled) return;
      const rows = (data as ListingRow[]) || [];
      setVitrinCandidates(rows);
      loadCovers(rows.map((l) => l.id));
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, tab, vitrinQuery, refreshKey, loadCovers]);

  // Üye listesi: arama ve sayfalama veritabanında
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function load() {
      const { data: mailRows, error: mailError } = await supabase.rpc("admin_user_emails");
      if (cancelled) return;
      setEmailsUnavailable(Boolean(mailError));
      const map: Record<string, string> = {};
      if (Array.isArray(mailRows)) {
        (mailRows as { id: string; email: string | null }[]).forEach((r) => {
          if (r.email) map[r.id] = r.email;
        });
      }
      setUserEmails(map);
      const term = userQuery.trim().replace(/[,()]/g, " ").trim();
      let q = supabase
        .from("profiles")
        .select("id, full_name, phone, is_admin, is_banned, banned_until, ban_reason, is_suspicious, is_approved, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(userPage * PAGE_SIZE, userPage * PAGE_SIZE + PAGE_SIZE - 1);
      if (term) {
        /* Ad, telefon ve e-posta (kısmi dahil) üzerinden ara */
        const ids = Object.entries(map)
          .filter(([, m]) => m.toLowerCase().includes(term.toLowerCase()))
          .map(([id]) => id);
        const parts = [`full_name.ilike.%${term}%`, `phone.ilike.%${term}%`];
        if (ids.length > 0) parts.push(`id.in.(${ids.join(",")})`);
        q = q.or(parts.join(","));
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
    if (!isAdmin || tab !== "raporlar") return;
    let cancelled = false;
    async function load() {
      const { data, count, error } = await supabase
        .from("listing_reports")
        .select("id, listing_id, reporter_id, reason, details, status, created_at, resolved_at, resolved_by", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(reportPage * PAGE_SIZE, reportPage * PAGE_SIZE + PAGE_SIZE - 1);
      if (cancelled) return;
      if (error) setQueryError("Şikâyet sorgusu: " + error.message);
      setReports((data as ReportRow[]) || []);
      setReportTotal(count || 0);
      /* Açık şikâyet sayısını da tazele (sekme açılınca yeni gelen şikâyetler için) */
      const { count: openCount } = await supabase
        .from("listing_reports")
        .select("id", { count: "exact", head: true })
        .neq("status", "resolved");
      if (!cancelled) setCounts((prev) => ({ ...prev, pendingReports: openCount || 0 }));
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, tab, reportPage, refreshKey]);

  // Mesaj şikayetleri
  useEffect(() => {
    if (!isAdmin || tab !== "raporlar") return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("message_reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (!cancelled) setMessageReports((data as MessageReportRow[]) || []);
    })();
    return () => { cancelled = true; };
  }, [isAdmin, tab, refreshKey]);

  // Mesaj denetimi: yalnızca şikayet edilen ilanların konuşmaları (KVKK)
  useEffect(() => {
    if (!isAdmin || tab !== "raporlar") return;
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
      const { data: conv, error: convErr } = await supabase
        .from("conversations")
        .select("id, listing_id, buyer_id, seller_id, last_message_at")
        .in("listing_id", ids)
        .order("last_message_at", { ascending: false })
        .limit(100);
      if (convErr) setQueryError("Sohbet sorgusu: " + convErr.message);
      if (cancelled) return;
      const convs = (conv as ConversationRow[]) || [];
      setConversations(convs);
      const convIds = convs.map((c) => c.id);
      if (convIds.length === 0) {
        setMessages([]);
        return;
      }
      const { data: msgs, error: msgErr } = await supabase
        .from("messages")
        .select("id, conversation_id, sender_id, content, created_at")
        .in("conversation_id", convIds)
        .order("created_at", { ascending: false })
        .limit(300);
      if (msgErr) setQueryError("Mesaj sorgusu: " + msgErr.message);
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
    const dailyListings = statsListings.filter((l) => l.created_at && new Date(l.created_at) >= dayAgo).length;
    const monthlyListings = statsListings.filter((l) => l.created_at && new Date(l.created_at) >= monthAgo).length;
    const newUsers = statsUsers.filter((p) => p.created_at && new Date(p.created_at) >= monthAgo).length;
    const byCity: Record<string, number> = {};
    const byBrand: Record<string, number> = {};
    statsListings.forEach((l) => {
      const city = parseCity(l.city).province || l.city || "Bilinmiyor";
      byCity[city] = (byCity[city] || 0) + 1;
      const brand = l.brand || "Bilinmiyor";
      byBrand[brand] = (byBrand[brand] || 0) + 1;
    });
    const topCities = Object.entries(byCity).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const topBrands = Object.entries(byBrand).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const topViewed = statsListings
      .map((l) => ({ listing: l, views: viewCounts[l.id] || 0 }))
      .filter((x) => x.views > 0)
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);
    const featuredList = statsListings.filter((l) => l.is_featured);
    const featuredViews = featuredList.reduce((sum, l) => sum + (viewCounts[l.id] || 0), 0);
    const featuredTop = featuredList
      .map((l) => ({ listing: l, views: viewCounts[l.id] || 0 }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);
    return { dailyListings, monthlyListings, newUsers, topCities, topBrands, topViewed, featuredViews, featuredTop };
  }, [viewCounts, statsListings, statsUsers]);

  const handleStatus = useCallback(
    async (id: string, next: "active" | "sold" | "passive" | "draft" | "rejected") => {
      if (!userId || busyId) return;
      setBusyId(id);
      setMsg(null);
      try {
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
      } catch (e) {
        setMsg({ type: "err", text: "Durum güncellenemedi: " + (e instanceof Error ? e.message : String(e)) });
      } finally {
        setBusyId(null);
      }
    },
    [userId, busyId, logAction]
  );

  const handleFeatured = useCallback(
    async (id: string, value: boolean) => {
      if (!userId || busyId) return;
      setBusyId(id);
      setMsg(null);
      try {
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
      } catch (e) {
        setMsg({ type: "err", text: "Vitrin güncellenemedi: " + (e instanceof Error ? e.message : String(e)) });
      } finally {
        setBusyId(null);
      }
    },
    [userId, busyId, logAction]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (!userId || busyId) return;
      if (!window.confirm("Bu ilan kalıcı olarak silinecek. Emin misiniz?")) return;
      setBusyId(id);
      setMsg(null);
      try {
        // Fotoğrafları depolamadan ve ilgili kayıtlardan temizle
        const { data: media } = await supabase.from("listing_media").select("storage_key").eq("listing_id", id);
        const keys = (media || []).map((m: { storage_key: string }) => m.storage_key).filter(Boolean);
        if (keys.length > 0) await supabase.storage.from("listing-images").remove(keys);
        await supabase.from("listing_media").delete().eq("listing_id", id);
        await supabase.from("listing_vehicle_info").delete().eq("listing_id", id);
        await supabase.from("listing_reports").delete().eq("listing_id", id);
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
      } catch (e) {
        setMsg({ type: "err", text: "İlan silinemedi: " + (e instanceof Error ? e.message : String(e)) });
      } finally {
        setBusyId(null);
      }
    },
    [userId, busyId, logAction]
  );

  const handleResolveReport = useCallback(
    async (id: number) => {
      if (!userId || busyId) return;
      setBusyId(String(id));
      setMsg(null);
      try {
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
      } catch (e) {
        setMsg({ type: "err", text: "Şikayet sonuçlandırılamadı: " + (e instanceof Error ? e.message : String(e)) });
      } finally {
        setBusyId(null);
      }
    },
    [userId, busyId, logAction]
  );

  const handleBan = useCallback(
    async (profileId: string, banned: boolean) => {
      if (!userId || busyId) return;
      setBusyId(profileId);
      setMsg(null);
      try {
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
      } catch (e) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: " + (e instanceof Error ? e.message : String(e)) });
      } finally {
        setBusyId(null);
      }
    },
    [userId, busyId, banDays, logAction]
  );

  const handleApprove = useCallback(
    async (profileId: string, approved: boolean) => {
      if (!userId || busyId) return;
      setBusyId(profileId);
      setMsg(null);
      try {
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
      } catch (e) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: " + (e instanceof Error ? e.message : String(e)) });
      } finally {
        setBusyId(null);
      }
    },
    [userId, busyId, logAction]
  );

  const handleSuspicious = useCallback(
    async (profileId: string, value: boolean) => {
      if (!userId || busyId) return;
      setBusyId(profileId);
      setMsg(null);
      try {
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
      } catch (e) {
        setMsg({ type: "err", text: "Kullanıcı güncellenemedi: " + (e instanceof Error ? e.message : String(e)) });
      } finally {
        setBusyId(null);
      }
    },
    [userId, busyId, logAction]
  );

  const handleOrgStatus = useCallback(
    async (orgId: string, status: "approved" | "rejected" | "pending") => {
      if (!userId || busyId) return;
      setBusyId(orgId);
      setMsg(null);
      try {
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
      } catch (e) {
        setMsg({ type: "err", text: "Mağaza güncellenemedi: " + (e instanceof Error ? e.message : String(e)) });
      } finally {
        setBusyId(null);
      }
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
    try {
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
    } catch (e) {
      setMsg({ type: "err", text: "İlan güncellenemedi: " + (e instanceof Error ? e.message : String(e)) });
    } finally {
      setEditBusy(false);
    }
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

  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: number; alert?: boolean }[] = [
    { id: "ozet", label: "Genel Bakış", icon: <LayoutDashboard size={17} /> },
    { id: "ilanlar", label: "İlan Yönetimi", icon: <Car size={17} />, badge: counts.total },
    { id: "bekleyen", label: "Onay Bekleyen İlanlar", icon: <Clock size={17} />, badge: counts.draft, alert: counts.draft > 0 },
    { id: "aktif", label: "Aktif İlanlar", icon: <CheckCircle2 size={17} />, badge: counts.active },
    { id: "satilan", label: "Satılmış İlanlar", icon: <CircleDollarSign size={17} />, badge: counts.sold },
    { id: "kullanicilar", label: "Kullanıcılar", icon: <Users size={17} />, badge: counts.users },
    { id: "vitrin", label: "Ana Vitrin Yönetimi", icon: <Star size={17} />, badge: counts.featured },
    { id: "raporlar", label: "Raporlar", icon: <Flag size={17} />, badge: counts.pendingReports, alert: counts.pendingReports > 0 },
    { id: "ayarlar", label: "Sistem Ayarları", icon: <Settings size={17} /> },
  ];

  const pendingOrgs = organizations.filter((o) => o.verification_status !== "approved").length;
  const listingPages = Math.max(1, Math.ceil(listingTotal / PAGE_SIZE));
  const userPages = Math.max(1, Math.ceil(userTotal / PAGE_SIZE));
  const reportPages = Math.max(1, Math.ceil(reportTotal / PAGE_SIZE));
  const isListingTab = tab === "ilanlar" || tab === "bekleyen" || tab === "aktif" || tab === "satilan";

  const listingTabInfo: Record<string, { title: string; desc: string }> = {
    ilanlar: { title: "İlan Yönetimi", desc: `${listingTotal} ilan · onayla, reddet, düzenle veya sil` },
    bekleyen: { title: "Onay Bekleyen İlanlar", desc: `${listingTotal} ilan onay bekliyor` },
    aktif: { title: "Aktif İlanlar", desc: `${listingTotal} ilan yayında` },
    satilan: { title: "Satılmış İlanlar", desc: `${listingTotal} ilan satıldı` },
  };

  return (
    <main className="adm-page">
      <header className="adm-top">
        <div className="adm-top-inner">
          <Link href="/" className="adm-back"><ChevronLeft size={16} /> Ana sayfa</Link>
          <div className="adm-brand">
            <span className="adm-brand-mark">M</span>
            <span className="adm-brand-text">Motomototo <small>Yönetim Paneli</small></span>
          </div>
          <div className="adm-user">
            <span>{email}</span>
            <button type="button" className="adm-logout" onClick={handleLogout}>Çıkış yap</button>
          </div>
        </div>
      </header>

      <div className="adm-shell">
        <aside className="adm-side" aria-label="Yönetim bölümleri">
          <div className="adm-side-title">Yönetim</div>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`adm-tab${tab === t.id ? " active" : ""}`}
              onClick={() => { setTab(t.id); setListingPage(0); setUserPage(0); setReportPage(0); setMsg(null); setQueryError(null); }}
            >
              {t.icon}
              <span>{t.label}</span>
              {typeof t.badge === "number" && t.badge > 0 && (
                <span className={`adm-tab-badge${t.alert ? " alert" : ""}`}>{t.badge}</span>
              )}
            </button>
          ))}
        </aside>

        <section className="adm-main">
          {msg && <div className={`pn-alert ${msg.type}`} style={{ marginBottom: 12 }}>{msg.text}</div>}
          {queryError && <div className="pn-alert err" style={{ marginBottom: 12 }}>{queryError}</div>}

          {tab === "ozet" && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Genel Bakış</h2>
                    <p>Platformdaki güncel durum ve sayılar.</p>
                  </div>
                </div>
                <div className="adm-stats">
                  <div className="adm-stat"><span>Toplam İlan</span><b>{counts.total}</b></div>
                  <div className="adm-stat"><span>Aktif İlan</span><b>{counts.active}</b></div>
                  <div className="adm-stat"><span>Onay Bekleyen</span><b>{counts.draft}</b></div>
                  <div className="adm-stat"><span>Pasif İlan</span><b>{counts.passive}</b></div>
                  <div className="adm-stat"><span>Satılmış İlan</span><b>{counts.sold}</b></div>
                  <div className="adm-stat"><span>Reddedilen İlan</span><b>{counts.rejected}</b></div>
                  <div className="adm-stat"><span>Vitrindeki İlan</span><b>{counts.featured}</b></div>
                  <div className="adm-stat"><span>Kullanıcı</span><b>{counts.users}</b></div>
                  <div className="adm-stat"><span>Açık Şikâyet</span><b>{counts.pendingReports}</b></div>
                  <div className="adm-stat"><span>Mağaza</span><b>{counts.organizations}</b></div>
                </div>
              </div>

              <div className="adm-two-col">
                <div className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>İstatistikler</h2>
                      <p>Son hareketlilik ve dağılımlar.</p>
                    </div>
                  </div>
                  <div className="adm-stats adm-stats-sm">
                    <div className="adm-stat"><span>Son 24 saat ilan</span><b>{stats.dailyListings}</b></div>
                    <div className="adm-stat"><span>Son 30 gün ilan</span><b>{stats.monthlyListings}</b></div>
                    <div className="adm-stat"><span>Son 30 gün üye</span><b>{stats.newUsers}</b></div>
                  </div>
                  <h3 className="adm-sub">Şehir dağılımı</h3>
                  {stats.topCities.length === 0 ? (
                    <p className="pn-note">Veri yok.</p>
                  ) : (
                    <div className="adm-mini-list">
                      {stats.topCities.map(([name, count]) => (
                        <div key={name}><span>{name}</span><strong>{count}</strong></div>
                      ))}
                    </div>
                  )}
                  <h3 className="adm-sub">Marka dağılımı</h3>
                  {stats.topBrands.length === 0 ? (
                    <p className="pn-note">Veri yok.</p>
                  ) : (
                    <div className="adm-mini-list">
                      {stats.topBrands.map(([name, count]) => (
                        <div key={name}><span>{name}</span><strong>{count}</strong></div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Vitrin ve Görüntülenme</h2>
                      <p>Vitrindeki {counts.featured} ilan · {stats.featuredViews} görüntülenme</p>
                    </div>
                  </div>
                  <h3 className="adm-sub">En çok görüntülenen araçlar</h3>
                  {stats.topViewed.length === 0 ? (
                    <p className="pn-note">Henüz görüntülenme kaydı yok.</p>
                  ) : (
                    <div className="adm-mini-list">
                      {stats.topViewed.map(({ listing, views }) => (
                        <div key={listing.id}>
                          <a href={`/ilan/${listing.id}`}>{listingTitle(listing)}</a>
                          <strong>{views}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                  <h3 className="adm-sub">Vitrin performansı</h3>
                  {stats.featuredTop.length === 0 ? (
                    <p className="pn-note">Vitrinde ilan yok.</p>
                  ) : (
                    <div className="adm-mini-list">
                      {stats.featuredTop.map(({ listing, views }) => (
                        <div key={listing.id}>
                          <a href={`/ilan/${listing.id}`}>{listingTitle(listing)}</a>
                          <strong>{views}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="pn-note">
                    Güvenlik: Yönetici yetkisi Supabase RLS ile sunucu tarafında denetlenir ve yalnızca SQL ile verilir.
                  </p>
                </div>
              </div>
            </>
          )}

          {isListingTab && (
            <div className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>{listingTabInfo[tab].title}</h2>
                  <p>{listingTabInfo[tab].desc} · sayfa {listingPage + 1} / {listingPages}</p>
                </div>
                <div className="adm-filters">
                  <input type="search" placeholder="Marka, model, şehir" value={listingQuery} onChange={(e) => { setListingQuery(e.target.value); setListingPage(0); }} />
                  <input type="search" placeholder="Marka" value={listingBrand} onChange={(e) => { setListingBrand(e.target.value); setListingPage(0); }} />
                  <input type="search" placeholder="Şehir" value={listingCity} onChange={(e) => { setListingCity(e.target.value); setListingPage(0); }} />
                  <input type="number" placeholder="Min fiyat" value={priceMin} onChange={(e) => { setPriceMin(e.target.value); setListingPage(0); }} />
                  <input type="number" placeholder="Max fiyat" value={priceMax} onChange={(e) => { setPriceMax(e.target.value); setListingPage(0); }} />
                  {tab === "ilanlar" && (
                    <select value={listingStatus} onChange={(e) => { setListingStatus(e.target.value); setListingPage(0); }}>
                      <option value="all">Tüm durumlar</option>
                      <option value="draft">Onay bekleyen</option>
                      <option value="active">Yayında</option>
                      <option value="passive">Pasif</option>
                      <option value="sold">Satıldı</option>
                      <option value="rejected">Reddedildi</option>
                    </select>
                  )}
                </div>
              </div>

              {listings.length === 0 ? (
                <div className="pn-empty">
                  <b>{tab === "bekleyen" ? "Onay bekleyen ilan yok." : tab === "aktif" ? "Aktif ilan yok." : tab === "satilan" ? "Satılmış ilan yok." : "İlan bulunamadı."}</b>
                </div>
              ) : (
                <div className="adm-table">
                  <div className="adm-row adm-row-head">
                    <span>İlan</span>
                    <span>Satıcı</span>
                    <span>Fiyat</span>
                    <span>Durum</span>
                    <span>İşlemler</span>
                  </div>
                  {listings.map((l) => (
                    <article key={l.id} className="adm-row">
                      <div className="adm-cell adm-cell-listing">
                        <a href={`/ilan/${l.id}`} className="adm-thumb" aria-label={listingTitle(l)}>
                          <Image src={coverUrl(l.id)} alt={listingTitle(l)} width={92} height={66} quality={95} loading="lazy" />
                        </a>
                        <div className="adm-listing-info">
                          <a href={`/ilan/${l.id}`} className="adm-row-title">{listingTitle(l)}</a>
                          <div className="adm-row-meta">
                            <span>{parseCity(l.city).province || l.city || "Türkiye"}</span>
                            <span>ID: {shortId(l.id)}</span>
                            {l.is_featured && <span className="adm-tag">Vitrin</span>}
                          </div>
                        </div>
                      </div>
                      <div className="adm-cell adm-seller">{l.profiles?.full_name || owners[l.user_id]?.full_name || shortId(l.user_id)}</div>
                      <div className="adm-cell adm-price">{formatPrice(l.price, l.currency || "TL")}</div>
                      <div className="adm-cell">
                        <span className={`adm-pill ${l.status === "active" ? "ok" : l.status === "sold" ? "sold" : l.status === "rejected" ? "bad" : "wait"}`}>
                          {statusLabel(l.status)}
                        </span>
                      </div>
                      <div className="adm-cell adm-actions">
                        {l.status !== "active" && (
                          <button type="button" className="adm-btn primary" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "active")}>
                            {tab === "bekleyen" ? "Onayla" : "Yayına al"}
                          </button>
                        )}
                        {l.status !== "rejected" && (
                          <button type="button" className="adm-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "rejected")}>Reddet</button>
                        )}
                        {l.status !== "passive" && (
                          <button type="button" className="adm-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "passive")}>Pasif</button>
                        )}
                        {l.status !== "sold" && (
                          <button type="button" className="adm-btn" disabled={busyId === l.id} onClick={() => handleStatus(l.id, "sold")}>Satıldı</button>
                        )}
                        <button type="button" className="adm-btn" onClick={() => openEdit(l)}>Düzenle</button>
                        <button type="button" className="adm-btn danger" disabled={busyId === l.id} onClick={() => handleDelete(l.id)}>Sil</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {listingPages > 1 && (
                <div className="adm-pager">
                  <button type="button" className="adm-btn" disabled={listingPage === 0} onClick={() => setListingPage((p) => Math.max(0, p - 1))}>Önceki</button>
                  <span>{listingPage + 1} / {listingPages}</span>
                  <button type="button" className="adm-btn" disabled={listingPage + 1 >= listingPages} onClick={() => setListingPage((p) => p + 1)}>Sonraki</button>
                </div>
              )}
            </div>
          )}

          {tab === "kullanicilar" && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Kullanıcılar</h2>
                    <p>{userTotal} kullanıcı · onay, engelleme ve işaretleme · sayfa {userPage + 1} / {userPages}</p>
                  </div>
                  <div className="adm-filters">
                    <input type="search" placeholder="Ad, e-posta, telefon" value={userQuery} onChange={(e) => { setUserQuery(e.target.value); setUserPage(0); }} />
                  </div>
                </div>
                <p className="pn-note" style={{ marginTop: 0 }}>Yönetici yetkisi yalnızca Supabase SQL ile verilir. Bu ekranda yönetici yetkisi değiştirilmez.</p>
                {emailsUnavailable && (
                  <p className="pn-note" style={{ marginTop: 0, color: "#b91c1c" }}>E-posta adresleri şu an okunamıyor. Supabase SQL Editor ortamında <b>0018_admin_user_emails.sql</b> dosyasını çalıştırın.</p>
                )}
                {profiles.length === 0 ? (
                  <div className="pn-empty"><b>Kullanıcı bulunamadı.</b></div>
                ) : (
                  <div className="adm-table">
                    <div className="adm-row adm-row-user adm-row-head">
                      <span>Kullanıcı</span>
                      <span>Durum</span>
                      <span>İşlemler</span>
                    </div>
                    {profiles.map((p) => {
                      const banned = Boolean(p.is_banned);
                      const approved = p.is_approved !== false;
                      return (
                        <article key={p.id} className="adm-row adm-row-user">
                          <div className="adm-cell">
                            <div className="adm-row-title">{p.full_name || userEmails[p.id] || "İsimsiz kullanıcı"}</div>
                            <div className="adm-row-meta">
                              <span><b>E-posta:</b> {userEmails[p.id] || "—"}</span>
                              <span>ID: {shortId(p.id)}</span>
                              {p.phone && <span>{p.phone}</span>}
                              {p.created_at && <span>{new Date(p.created_at).toLocaleDateString("tr-TR")}</span>}
                            </div>
                          </div>
                          <div className="adm-cell adm-flags">
                            {p.is_admin && <span className="adm-pill info">Yönetici</span>}
                            {banned ? <span className="adm-pill bad">Engelli</span> : !approved ? <span className="adm-pill wait">Onay bekliyor</span> : <span className="adm-pill ok">Aktif</span>}
                            {p.is_suspicious && <span className="adm-pill wait">Şüpheli</span>}
                            {banned && p.banned_until && (
                              <span className="adm-row-meta"><span>{new Date(p.banned_until).toLocaleDateString("tr-TR")} tarihine kadar</span></span>
                            )}
                          </div>
                          <div className="adm-cell adm-actions">
                            {!p.is_admin && (
                              <>
                                <button type="button" className={`adm-btn${approved ? "" : " primary"}`} disabled={busyId === p.id} onClick={() => handleApprove(p.id, !approved)}>
                                  {approved ? "Onayı kaldır" : "Üyeliği onayla"}
                                </button>
                                {!banned && (
                                  <select
                                    className="adm-select"
                                    value={banDays[p.id] || "0"}
                                    onChange={(e) => setBanDays((prev) => ({ ...prev, [p.id]: e.target.value }))}
                                  >
                                    <option value="0">Süresiz</option>
                                    <option value="1">1 gün</option>
                                    <option value="7">7 gün</option>
                                    <option value="30">30 gün</option>
                                  </select>
                                )}
                                <button type="button" className={`adm-btn${banned ? "" : " danger"}`} disabled={busyId === p.id} onClick={() => handleBan(p.id, !banned)}>
                                  {banned ? "Engeli kaldır" : "Engelle"}
                                </button>
                                <button type="button" className="adm-btn" disabled={busyId === p.id} onClick={() => handleSuspicious(p.id, !p.is_suspicious)}>
                                  {p.is_suspicious ? "Şüpheliyi kaldır" : "Şüpheli işaretle"}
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
                  <div className="adm-pager">
                    <button type="button" className="adm-btn" disabled={userPage === 0} onClick={() => setUserPage((p) => Math.max(0, p - 1))}>Önceki</button>
                    <span>{userPage + 1} / {userPages}</span>
                    <button type="button" className="adm-btn" disabled={userPage + 1 >= userPages} onClick={() => setUserPage((p) => p + 1)}>Sonraki</button>
                  </div>
                )}
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Mağaza Onayı</h2>
                    <p>{organizations.length} mağaza başvurusu · {pendingOrgs} bekleyen</p>
                  </div>
                </div>
                {organizations.length === 0 ? (
                  <div className="pn-empty"><b>Mağaza başvurusu yok.</b></div>
                ) : (
                  <div className="adm-table">
                    {organizations.map((o) => (
                      <article key={o.id} className="adm-row adm-row-org">
                        <div className="adm-cell">
                          <div className="adm-row-title"><Building2 size={15} /> {o.name || "İsimsiz mağaza"}</div>
                          <div className="adm-row-meta">
                            <span>{o.city || "Şehir yok"}{o.country_code ? ` · ${o.country_code}` : ""}</span>
                            {o.tax_number && <span>Vergi No: {o.tax_number}</span>}
                            {o.tax_office && <span>Vergi Dairesi: {o.tax_office}</span>}
                            {o.trade_license_no && <span>Yetki Belgesi: {o.trade_license_no}</span>}
                          </div>
                        </div>
                        <div className="adm-cell adm-flags">
                          <span className={`adm-pill ${o.verification_status === "approved" ? "ok" : o.verification_status === "rejected" ? "bad" : "wait"}`}>
                            {o.verification_status === "approved" ? "Onaylı" : o.verification_status === "rejected" ? "Reddedildi" : "Bekliyor"}
                          </span>
                        </div>
                        <div className="adm-cell adm-actions">
                          {o.verification_status !== "approved" && (
                            <button type="button" className="adm-btn primary" disabled={busyId === o.id} onClick={() => handleOrgStatus(o.id, "approved")}>Onayla</button>
                          )}
                          {o.verification_status !== "rejected" && (
                            <button type="button" className="adm-btn danger" disabled={busyId === o.id} onClick={() => handleOrgStatus(o.id, "rejected")}>Reddet</button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "vitrin" && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Ana Vitrin Yönetimi</h2>
                    <p>{featuredListings.length} ilan ana vitrinde.</p>
                  </div>
                  <div className="adm-filters">
                    <input type="search" placeholder="Vitrine almak için ilan ara (marka, model, şehir)" value={vitrinQuery} onChange={(e) => setVitrinQuery(e.target.value)} style={{ width: 320 }} />
                  </div>
                </div>
                {vitrinQuery.trim().length >= 2 && (
                  <div className="adm-vitrin-pick">
                    <h3 className="adm-sub">Vitrine alınabilecek ilanlar</h3>
                    {vitrinCandidates.length === 0 ? (
                      <p className="pn-note">Uygun aktif ilan bulunamadı.</p>
                    ) : (
                      <div className="adm-mini-list">
                        {vitrinCandidates.map((l) => (
                          <div key={l.id}>
                            <a href={`/ilan/${l.id}`}>{listingTitle(l)} · {formatPrice(l.price, l.currency || "TL")}</a>
                            <button type="button" className="adm-btn primary" disabled={busyId === l.id} onClick={() => handleFeatured(l.id, true)}>Vitrine al</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {featuredListings.length === 0 ? (
                  <div className="pn-empty"><b>Ana vitrinde ilan yok.</b><p>Yukarıdan ilan arayıp vitrine ekleyin.</p></div>
                ) : (
                  <div className="adm-table">
                    <div className="adm-row adm-row-head">
                      <span>İlan</span>
                      <span>Satıcı</span>
                      <span>Fiyat</span>
                      <span>Durum</span>
                      <span>İşlemler</span>
                    </div>
                    {featuredListings.map((l) => (
                      <article key={l.id} className="adm-row">
                        <div className="adm-cell adm-cell-listing">
                          <a href={`/ilan/${l.id}`} className="adm-thumb" aria-label={listingTitle(l)}>
                            <Image src={coverUrl(l.id)} alt={listingTitle(l)} width={92} height={66} quality={95} loading="lazy" />
                          </a>
                          <div className="adm-listing-info">
                            <a href={`/ilan/${l.id}`} className="adm-row-title">{listingTitle(l)}</a>
                            <div className="adm-row-meta">
                              <span>{parseCity(l.city).province || l.city || "Türkiye"}</span>
                              <span>ID: {shortId(l.id)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="adm-cell adm-seller">{l.profiles?.full_name || owners[l.user_id]?.full_name || shortId(l.user_id)}</div>
                        <div className="adm-cell adm-price">{formatPrice(l.price, l.currency || "TL")}</div>
                        <div className="adm-cell">
                          <span className={`adm-pill ${l.status === "active" ? "ok" : "wait"}`}>{statusLabel(l.status)}</span>
                        </div>
                        <div className="adm-cell adm-actions">
                          <button type="button" className="adm-btn danger" disabled={busyId === l.id} onClick={() => handleFeatured(l.id, false)}>Vitrinden çıkar</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "raporlar" && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Şikâyet Raporları</h2>
                    <p>{reportTotal} şikâyet · {counts.pendingReports} açık · sayfa {reportPage + 1} / {reportPages}</p>
                  </div>
                </div>
                {reports.length === 0 ? (
                  <div className="pn-empty"><b>Şikâyet yok.</b></div>
                ) : (
                  <div className="adm-table">
                    {reports.map((r) => (
                      <article key={r.id} className="adm-row adm-row-report">
                        <div className="adm-cell">
                          <div className="adm-row-title">İlan {shortId(r.listing_id)} · {r.reason}</div>
                          <div className="adm-row-meta">
                            <span>{new Date(r.created_at).toLocaleString("tr-TR")}</span>
                            <span>{r.reporter_id ? `Bildiren: ${shortId(r.reporter_id)}` : "Anonim"}</span>
                            <span>{r.status === "resolved" ? "Sonuçlandı" : "Açık"}</span>
                          </div>
                          {r.details && <div className="adm-row-meta"><span>Detay: {r.details}</span></div>}
                          {r.resolved_at && (
                            <div className="adm-row-meta">
                              <span>Sonuçlanma: {new Date(r.resolved_at).toLocaleString("tr-TR")}{r.resolved_by ? ` · ${shortId(r.resolved_by)}` : ""}</span>
                            </div>
                          )}
                        </div>
                        <div className="adm-cell adm-flags">
                          <span className={`adm-pill ${r.status === "resolved" ? "ok" : "bad"}`}>{r.status === "resolved" ? "Sonuçlandı" : "Açık"}</span>
                        </div>
                        <div className="adm-cell adm-actions">
                          {r.status !== "resolved" && (
                            <button type="button" className="adm-btn primary" disabled={busyId === String(r.id)} onClick={() => handleResolveReport(r.id)}>
                              <Check size={14} /> Sonuçlandır
                            </button>
                          )}
                          <a href={`/ilan/${r.listing_id}`} className="adm-link">İlanı aç →</a>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                {reportPages > 1 && (
                  <div className="adm-pager">
                    <button type="button" className="adm-btn" disabled={reportPage === 0} onClick={() => setReportPage((p) => Math.max(0, p - 1))}>Önceki</button>
                    <span>{reportPage + 1} / {reportPages}</span>
                    <button type="button" className="adm-btn" disabled={reportPage + 1 >= reportPages} onClick={() => setReportPage((p) => p + 1)}>Sonraki</button>
                  </div>
                )}
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Mesaj Denetimi</h2>
                    <p>Yalnızca şikâyet edilen ilanların konuşmaları (salt okunur).</p>
                  </div>
                </div>
                <p className="pn-note" style={{ marginTop: 0 }}>KVKK gereği özel mesajlar yalnızca şikâyet incelemesi için açılır.</p>
                {reportedListingIds.length === 0 ? (
                  <div className="pn-empty"><b>Şikâyet edilen ilan yok.</b><p>Mesaj denetimi için şikâyet bulunmalıdır.</p></div>
                ) : conversations.length === 0 ? (
                  <div className="pn-empty"><b>Şikâyet edilen ilanlarda sohbet yok.</b></div>
                ) : (
                  <div className="adm-table">
                    {conversations.map((c) => {
                      const convMsgs = messages.filter((m) => m.conversation_id === c.id).slice(0, 5);
                      return (
                        <article key={c.id} className="adm-row adm-row-report">
                          <div className="adm-cell">
                            <div className="adm-row-title"><MessageSquare size={15} /> İlan {shortId(c.listing_id)}</div>
                            <div className="adm-row-meta">
                              <span>Alıcı: {shortId(c.buyer_id)}</span>
                              <span>Satıcı: {shortId(c.seller_id)}</span>
                              {c.last_message_at && <span>{new Date(c.last_message_at).toLocaleString("tr-TR")}</span>}
                            </div>
                            {convMsgs.length > 0 && (
                              <div className="adm-row-meta" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                                {convMsgs.map((m) => (
                                  <span key={m.id}>{shortId(m.sender_id)}: {m.content}</span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="adm-cell adm-actions">
                            <a href={`/ilan/${c.listing_id}`} className="adm-link">İlanı aç →</a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Mesaj Şikayetleri</h2>
                    <p>{messageReports.length} şikayet</p>
                  </div>
                </div>
                {messageReports.length === 0 ? (
                  <div className="pn-empty"><b>Mesaj şikayeti yok.</b></div>
                ) : (
                  <div className="adm-table">
                    {messageReports.map((r) => (
                      <article key={r.id} className="adm-row adm-row-report">
                        <div className="adm-cell">
                          <div className="adm-row-title">Mesaj {shortId(String(r.message_id))}</div>
                          <div className="adm-row-meta">
                            <span>{new Date(r.created_at).toLocaleString("tr-TR")}</span>
                            <span>Bildiren: {shortId(r.reporter_id)}</span>
                            <span>Şikayet edilen: {shortId(r.reported_user_id)}</span>
                            <span>{r.status === "resolved" ? "Sonuçlandı" : "Açık"}</span>
                          </div>
                          {r.details && <div className="adm-row-meta"><span>Detay: {r.details}</span></div>}
                        </div>
                        <div className="adm-cell adm-actions">
                          {r.status !== "resolved" && (
                            <button
                              type="button"
                              className="adm-btn primary"
                              onClick={async () => {
                                await supabase
                                  .from("message_reports")
                                  .update({ status: "resolved", resolved_at: new Date().toISOString(), resolved_by: userId })
                                  .eq("id", r.id);
                                setMessageReports((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: "resolved" } : x)));
                              }}
                            >
                              <Check size={14} /> Sonuçlandır
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "ayarlar" && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Sistem Ayarları</h2>
                    <p>Güvenlik kuralları ve yönetici işlem kayıtları.</p>
                  </div>
                </div>
                <div className="adm-info-grid">
                  <div className="adm-info"><b>Yönetici yetkisi</b><span>Yalnızca Supabase SQL ile verilir. Panelden değiştirilemez.</span></div>
                  <div className="adm-info"><b>Üyelik onayı</b><span>Yeni üyeler onaysız başlar. Onaylanana kadar ilan ve mesaj yazamaz.</span></div>
                  <div className="adm-info"><b>Güvenlik</b><span>Erişim Supabase RLS ve <code>is_admin()</code> ile sunucu tarafında denetlenir.</span></div>
                  <div className="adm-info"><b>İşlem kaydı</b><span>Her yönetici işlemi <code>admin_logs</code> tablosuna yazılır.</span></div>
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Yönetici Kayıtları</h2>
                    <p>Son {logs.length} yönetici işlemi.</p>
                  </div>
                </div>
                {logs.length === 0 ? (
                  <div className="pn-empty"><b>Kayıt yok.</b><p>Yönetici işlemleri burada görünecek.</p></div>
                ) : (
                  <div className="adm-table">
                    <div className="adm-row adm-row-log adm-row-head">
                      <span>İşlem</span>
                      <span>Hedef</span>
                      <span>Tarih</span>
                    </div>
                    {logs.map((log) => (
                      <article key={log.id} className="adm-row adm-row-log">
                        <div className="adm-cell">
                          <div className="adm-row-title"><ScrollText size={15} /> {LOG_ACTION_LABELS[log.action] || log.action}</div>
                          <div className="adm-row-meta">
                            <span>Yönetici: {shortId(log.admin_id)}</span>
                            {log.details && Object.keys(log.details).length > 0 && <span>{JSON.stringify(log.details)}</span>}
                          </div>
                        </div>
                        <div className="adm-cell adm-seller">{log.target_type || "-"}{log.target_id ? ` · ${shortId(log.target_id)}` : ""}</div>
                        <div className="adm-cell adm-seller">{new Date(log.created_at).toLocaleString("tr-TR")}</div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {editListing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="İlanı düzenle"
          className="adm-modal-overlay"
          onClick={() => setEditListing(null)}
        >
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>İlanı düzenle</h2>
              <button type="button" className="adm-btn" onClick={() => setEditListing(null)}>Kapat</button>
            </div>
            <div className="adm-edit-grid">
              <label className="adm-field"><span>Marka</span><input value={editForm.brand} onChange={(e) => setEditForm((p) => ({ ...p, brand: e.target.value }))} /></label>
              <label className="adm-field"><span>Model</span><input value={editForm.model} onChange={(e) => setEditForm((p) => ({ ...p, model: e.target.value }))} /></label>
              <label className="adm-field"><span>Yıl</span><input type="number" value={editForm.year} onChange={(e) => setEditForm((p) => ({ ...p, year: e.target.value }))} /></label>
              <label className="adm-field"><span>Fiyat</span><input type="number" value={editForm.price} onChange={(e) => setEditForm((p) => ({ ...p, price: e.target.value }))} /></label>
              <label className="adm-field"><span>Para birimi</span><select value={editForm.currency} onChange={(e) => setEditForm((p) => ({ ...p, currency: e.target.value }))}><option value="TL">TL</option><option value="EUR">EUR</option></select></label>
              <label className="adm-field"><span>Şehir</span><input value={editForm.city} onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))} /></label>
              <label className="adm-field"><span>Durum</span><select value={editForm.status} onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}><option value="draft">Onay bekleyen</option><option value="active">Yayında</option><option value="passive">Pasif</option><option value="sold">Satıldı</option><option value="rejected">Reddedildi</option></select></label>
            </div>
            <label className="adm-field" style={{ marginTop: 10 }}>
              <span>Açıklama</span>
              <textarea value={editForm.description} onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))} rows={4} />
            </label>
            <div style={{ marginTop: 14 }}>
              <h3 className="adm-sub">Fotoğraflar ({editMedia.length})</h3>
              {editMedia.length === 0 ? (
                <p className="pn-note">Bu ilanda fotoğraf yok.</p>
              ) : (
                <div className="adm-edit-media">
                  {editMedia.map((m) => {
                    const url = supabase.storage.from("listing-images").getPublicUrl(m.storage_key).data.publicUrl;
                    return (
                      <a key={m.id} href={url} target="_blank" rel="noreferrer">
                        <Image src={url} alt="İlan fotoğrafı" width={120} height={90} quality={95} />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="adm-modal-foot">
              <button type="button" className="adm-btn" onClick={() => setEditListing(null)}>Vazgeç</button>
              <button type="button" className="adm-btn primary" disabled={editBusy} onClick={saveEdit}>{editBusy ? "Kaydediliyor..." : "Kaydet"}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
