"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export default function AdminDashboardPage() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAdminAndLoad();
  }, []);

  async function checkAdminAndLoad() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setAuthorized(false);
      setLoading(false);
      return;
    }

    // Kullanıcının is_admin yetkisini kontrol et
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (!profile?.is_admin) {
      setAuthorized(false);
      setLoading(false);
      return;
    }

    setAuthorized(true);

    // 1. Tüm kurumsal başvuruları getir (Onay bekleyenler en üstte)
    const { data: orgs } = await supabase
      .from("organizations")
      .select("*, organization_members(user_id)")
      .order("created_at", { ascending: false });
    if (orgs) setOrganizations(orgs);

    // 2. Son ilanları getir (Vitrin dopingi yönetimi için)
    const { data: activeListings } = await supabase
      .from("listings")
      .select("id, brand, model, year, price, currency, city, is_featured, status")
      .order("created_at", { ascending: false })
      .limit(30);
    if (activeListings) setListings(activeListings);

    setLoading(false);
  }

  // Kurumsal Mağazayı Onayla veya Reddet
  const updateOrgStatus = async (orgId: string, newStatus: "approved" | "rejected") => {
    const { error } = await supabase
      .from("organizations")
      .update({ verification_status: newStatus })
      .eq("id", orgId);

    if (!error) checkAdminAndLoad();
  };

  // Mağazanın Gizli Belgelerini (Vergi Levhası / Yetki Belgesi) Geçici Linkle Aç
  const openOwnerDocuments = async (ownerUserId: string) => {
    const { data: files } = await supabase.storage
      .from("corporate-documents")
      .list(ownerUserId);

    if (!files || files.length === 0) {
      alert("Bu kullanıcıya ait yüklü belge bulunamadı.");
      return;
    }

    for (const file of files) {
      const { data } = await supabase.storage
        .from("corporate-documents")
        .createSignedUrl(`${ownerUserId}/${file.name}`, 300); // 5 dakikalık geçici güvenli link
      if (data?.signedUrl) {
        window.open(data.signedUrl, "_blank");
      }
    }
  };

  // İlanı Ana Sayfa Vitrinine Al / Çıkar
  const toggleFeaturedListing = async (listingId: string, currentFeatured: boolean) => {
    const { error } = await supabase
      .from("listings")
      .update({
        is_featured: !currentFeatured,
        boost_score: !currentFeatured ? 100 : 0,
      })
      .eq("id", listingId);

    if (!error) checkAdminAndLoad();
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto py-20 px-4 text-center text-slate-400">Yönetici yetkisi kontrol ediliyor...</div>;
  }

  if (!authorized) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center">
        <h2 className="text-2xl font-bold text-red-400 mb-2">Yetkisiz Erişim</h2>
        <p className="text-slate-400 text-sm mb-6">Bu sayfayı görüntülemek için yönetici (Admin) yetkisine sahip olmalısınız.</p>
        <Link href="/" className="px-5 py-2.5 bg-slate-800 text-white rounded-xl text-sm">Ana Sayfaya Dön</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-10">
      <div className="flex items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Sistem Yönetimi</span>
          <h1 className="text-3xl font-extrabold text-white">Motomototo Admin Onay Paneli</h1>
        </div>
        <Link href="/" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm">
          Siteye Dön →
        </Link>
      </div>

      {/* 1. BÖLÜM: KURUMSAL MAĞAZA BAŞVURULARI */}
      <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4">Kurumsal Galeri Başvuruları ({organizations.length})</h2>

        {organizations.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">Henüz kurumsal mağaza başvurusu bulunmuyor.</p>
        ) : (
          <div className="space-y-4">
            {organizations.map((org) => {
              const ownerId = org.organization_members?.[0]?.user_id;
              return (
                <div key={org.id} className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <strong className="text-lg text-white">{org.name}</strong>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                          org.verification_status === "approved"
                            ? "bg-emerald-950 text-emerald-300 border border-emerald-700"
                            : org.verification_status === "rejected"
                            ? "bg-red-950 text-red-300 border border-red-700"
                            : "bg-amber-950 text-amber-300 border border-amber-700"
                        }`}
                      >
                        {org.verification_status === "approved"
                          ? "Onaylı"
                          : org.verification_status === "rejected"
                          ? "Reddedildi"
                          : "Onay Bekliyor"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      📍 {org.city} ({org.country_code}) · Vergi Dairesi: {org.tax_office} · Vergi No:{" "}
                      <strong className="text-slate-200">{org.tax_number}</strong>
                      {org.trade_license_no && ` · Yetki Belgesi: ${org.trade_license_no}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {ownerId && (
                      <button
                        onClick={() => openOwnerDocuments(ownerId)}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-xs text-blue-300 rounded-lg font-medium"
                      >
                        📄 Evrakları İncele
                      </button>
                    )}
                    {org.verification_status !== "approved" && (
                      <button
                        onClick={() => updateOrgStatus(org.id, "approved")}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs text-white rounded-lg font-semibold"
                      >
                        ✓ Onayla
                      </button>
                    )}
                    {org.verification_status !== "rejected" && (
                      <button
                        onClick={() => updateOrgStatus(org.id, "rejected")}
                        className="px-3.5 py-2 bg-red-900/70 hover:bg-red-800 text-xs text-red-200 rounded-lg font-medium"
                      >
                        ✕ Reddet
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. BÖLÜM: İLAN VİTRİN DOPİNGİ YÖNETİMİ */}
      <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4">İlanlar &amp; Ana Sayfa Vitrin Yönetimi ({listings.length})</h2>

        {listings.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">Henüz veritabanında aktif ilan bulunmuyor.</p>
        ) : (
          <div className="space-y-3">
            {listings.map((item) => (
              <div key={item.id} className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <Link href={`/ilan/${item.id}`} className="font-bold text-white hover:text-blue-400">
                    {item.year} {item.brand} {item.model}
                  </Link>
                  <p className="text-xs text-slate-400">
                    {item.city} · {Number(item.price).toLocaleString("tr-TR")} {item.currency === "EUR" ? "€" : "₺"} · Durum: {item.status}
                  </p>
                </div>

                <button
                  onClick={() => toggleFeaturedListing(item.id, item.is_featured)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                    item.is_featured
                      ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {item.is_featured ? "★ Vitrinde (Kaldır)" : "☆ Vitrine Çıkar"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
