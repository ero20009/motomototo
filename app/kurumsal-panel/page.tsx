"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client"; // Supabase istemci yolunuz
import Link from "next/link";

export default function CorporateDashboardPage() {
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [org, setOrg] = useState<any>(null);
  const [myRole, setMyRole] = useState<string>("");
  const [members, setMembers] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);

  // Danışman ekleme formu
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("agent");
  const [actionMsg, setActionMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    // 1. Kullanıcının bağlı olduğu mağazayı bul
    const { data: membership } = await supabase
      .from("organization_members")
      .select("role, organization_id, organizations(*)")
      .eq("user_id", user.id)
      .maybeSingle();

    if (membership?.organizations) {
      const orgData = Array.isArray(membership.organizations)
        ? membership.organizations[0]
        : membership.organizations;
      setOrg(orgData);
      setMyRole(membership.role);

      // 2. Mağaza ekibini getir
      const { data: teamData } = await supabase
        .from("organization_members")
        .select("id, role, user_id, profiles(full_name, phone)")
        .eq("organization_id", orgData.id);
      if (teamData) setMembers(teamData);

      // 3. Mağaza ilanlarını getir
      const { data: storeListings } = await supabase
        .from("listings")
        .select("id, brand, model, year, price, currency, status")
        .eq("organization_id", orgData.id)
        .order("created_at", { ascending: false });
      if (storeListings) setListings(storeListings);
    }
    setLoading(false);
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org) return;
    setActionMsg(null);

    const { error } = await supabase.rpc("add_organization_member_by_email", {
      p_org_id: org.id,
      p_email: inviteEmail,
      p_role: inviteRole,
    });

    if (error) {
      setActionMsg({ type: "err", text: error.message });
    } else {
      setActionMsg({ type: "ok", text: "Danışman mağaza ekibine başarıyla eklendi!" });
      setInviteEmail("");
      loadDashboard();
    }
  };

  const handleMarkAsSold = async (listingId: string) => {
    const { error } = await supabase
      .from("listings")
      .update({ status: "sold" })
      .eq("id", listingId);

    if (!error) {
      loadDashboard();
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto py-16 px-4 text-center text-slate-400">Kurumsal panel yükleniyor...</div>;
  }

  if (!org) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h2 className="text-2xl font-bold mb-2">Kurumsal Mağazanız Bulunmuyor</h2>
        <p className="text-slate-400 text-sm mb-6">
          Galeri veya yetkili satıcı hesabı açarak sınırsız ilan verebilir ve satış danışmanı ekleyebilirsiniz.
        </p>
        <Link href="/kurumsal-basvuru" className="px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold">
          Kurumsal Mağaza Aç
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-8">
      {/* Üst Bilgi Kartı */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs text-slate-400 uppercase tracking-wider">Kurumsal Yönetim Paneli</span>
          <h1 className="text-2xl font-extrabold text-white">{org.name}</h1>
          <p className="text-xs text-slate-400 mt-1">
            Durum:{" "}
            <strong className={org.verification_status === "approved" ? "text-emerald-400" : "text-amber-400"}>
              {org.verification_status === "approved" ? "Onaylı Kurumsal Satıcı" : "Belge Onayı Bekliyor"}
            </strong>{" "}
            · Yetkiniz: <strong className="text-white uppercase">{myRole}</strong>
          </p>
        </div>

        <div className="flex gap-3">
          <Link href={`/galeri/${org.slug}`} className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-medium">
            Mağaza Vitrinini Gör
          </Link>
          <Link href="/ilan-ver" className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold">
            + Yeni İlan Ekle
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* SOL KOLON: Danışman / Personel Yönetimi */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="text-lg font-bold">Satış Ekibi ({members.length})</h2>

          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.id} className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl flex items-center justify-between">
                <div>
                  <strong className="text-sm text-white block">{m.profiles?.full_name || "Ekip Üyesi"}</strong>
                  <span className="text-xs text-slate-400">{m.profiles?.phone || "Telefon yok"}</span>
                </div>
                <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-200 uppercase">
                  {m.role}
                </span>
              </div>
            ))}
          </div>

          {myRole === "owner" && (
            <form onSubmit={handleAddMember} className="pt-4 border-t border-slate-800 space-y-3">
              <h3 className="text-sm font-semibold text-slate-200">Yeni Danışman Ekle</h3>
              {actionMsg && (
                <p className={`text-xs p-2.5 rounded-lg ${actionMsg.type === "ok" ? "bg-emerald-950 text-emerald-300" : "bg-red-950 text-red-300"}`}>
                  {actionMsg.text}
                </p>
              )}
              <input
                type="email"
                required
                placeholder="Danışmanın üye e-posta adresi"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
              >
                <option value="agent">Satış Danışmanı (Agent)</option>
                <option value="manager">Mağaza Müdürü (Manager)</option>
              </select>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl">
                Ekibe Ekle
              </button>
            </form>
          )}
        </div>

        {/* SAĞ 2 KOLON: Mağaza Araç Stoku */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Mağaza Araç Stoku ({listings.length})</h2>

          {listings.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">Henüz mağaza adına eklenmiş bir ilan yok.</p>
          ) : (
            <div className="space-y-3">
              {listings.map((item) => (
                <div key={item.id} className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <Link href={`/ilan/${item.id}`} className="font-bold text-white hover:text-blue-400">
                      {item.year} {item.brand} {item.model}
                    </Link>
                    <div className="text-xs text-slate-400 mt-1">
                      Fiyat: <strong className="text-slate-200">{Number(item.price).toLocaleString("tr-TR")} {item.currency === "EUR" ? "€" : "₺"}</strong> · Durum:{" "}
                      <span className={item.status === "active" ? "text-emerald-400" : "text-slate-500"}>
                        {item.status === "active" ? "Yayında" : "Satıldı / Pasif"}
                      </span>
                    </div>
                  </div>

                  {item.status === "active" && (
                    <button
                      onClick={() => handleMarkAsSold(item.id)}
                      className="px-3.5 py-2 bg-slate-800 hover:bg-red-900/60 text-xs text-slate-200 rounded-lg transition"
                    >
                      Satıldı Olarak İşaretle
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
