"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Plus, X, Fuel, Gauge, Settings2, ShieldCheck } from "lucide-react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function carImg(label: string, bg1 = "#1e293b", bg2 = "#0f172a") {
  const svg = `<svg xmlns="http://w3.org" width="800" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><text x="50%" y="50%" fill="#94a3b8" font-family="sans-serif" font-size="28" font-weight="bold" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [isCorporate, setIsCorporate] = useState(false);
  const [dbCars, setDbCars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) {
        const { data: orgMem } = await supabase
          .from("organization_members")
          .select("id")
          .eq("user_id", u.id)
          .maybeSingle();
        if (orgMem) setIsCorporate(true);
      }
    });

    supabase
      .from("listings")
      .select("*, organizations(name, slug, verification_status), listing_media(storage_key, is_cover)")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data?.length) {
          setDbCars(
            data.map((r: any) => {
              const cover =
                r.listing_media?.find((m: any) => m.is_cover) || r.listing_media?.[0];
              return {
                ...r,
                km: String(r.mileage ?? 0),
                fuel: r.fuel_type,
                gear: r.transmission,
                image: cover
                  ? supabase.storage
                      .from("listing-images")
                      .getPublicUrl(cover.storage_key).data.publicUrl
                  : carImg(`${r.brand} ${r.model}`, "#1e293b", "#0f172a"),
              };
            })
          );
        }
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* ÜST MENÜ (NAVBAR) */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-lg">
              M
            </span>
            <span className="font-extrabold text-xl tracking-tight text-white">
              MOTOMOTOTO
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <Link href="/" className="hover:text-white transition">
              Tüm İlanlar
            </Link>
            <Link
              href={isCorporate ? "/kurumsal-panel" : "/kurumsal-basvuru"}
              className="hover:text-white transition inline-flex items-center gap-1.5"
            >
              <Building2 size={16} className="text-blue-400" />
              {isCorporate ? "Galeri Paneli" : "Kurumsal"}
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href={isCorporate ? "/kurumsal-panel" : "/kurumsal-basvuru"}
              className="md:hidden px-3 py-2 text-xs font-medium text-slate-300 hover:text-white border border-slate-800 rounded-xl transition inline-flex items-center gap-1"
            >
              <Building2 size={14} />
              {isCorporate ? "Galeri" : "Kurumsal"}
            </Link>
            <Link
              href="/ilan-ver"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition inline-flex items-center gap-1.5"
            >
              <Plus size={17} />
              İlan ver
            </Link>
          </div>
        </div>
      </header>

      {/* HERO (KARŞILAMA) ALANI */}
      <section className="max-w-7xl mx-auto px-4 pt-12 pb-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-blue-400 bg-blue-950/60 border border-blue-800/50 px-3 py-1 rounded-full mb-4">
              Türkiye ve Avrupa Araç Pazaryeri
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-4">
              Türkiye ve Avrupa İkinci El &amp; Sıfır{" "}
              <span className="text-blue-500">Araç İlanları.</span>
            </h1>
            <p className="text-slate-400 text-base md:text-lg mb-6">
              Bireysel satıcılardan ve onaylı kurumsal galerilerden otomobil,
              motosiklet, ticari araç ve karavan ilanlarını güvenle inceleyin.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/ilan-ver"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition inline-flex items-center gap-2"
              >
                <Plus size={17} />
                Bireysel İlan Ver (3 Ücretsiz Hak)
              </Link>
              <Link
                href={isCorporate ? "/kurumsal-panel" : "/kurumsal-basvuru"}
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-xl text-sm transition inline-flex items-center gap-2"
              >
                <Building2 size={17} className="text-blue-400" />
                {isCorporate ? "Galeri Paneli" : "Kurumsal Mağaza Aç"}
              </Link>
            </div>
          </div>

          {/* SAĞ SATICI / KURUMSAL KUTUSU (SELLER CARD) */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Building2 size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">
                  {isCorporate ? "Kurumsal Galeri Hesabı" : "Satıcı veya Galeri misiniz?"}
                </h3>
                <p className="text-xs text-slate-400">
                  {user ? user.email : "Türkiye & Avrupa pazarına hemen açılın"}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Onaylı kurumsal mağaza rozetiyle sınırsız ilan yayınlayın, TL ve
              EUR para birimleriyle uluslararası alıcılara ulaşın.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <Link
                href="/ilan-ver"
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Plus size={16} /> Ücretsiz İlan Ver
              </Link>
              <Link
                href={isCorporate ? "/kurumsal-panel" : "/kurumsal-basvuru"}
                className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Building2 size={16} />
                {isCorporate ? "Galeri Paneli" : "Kurumsal Mağaza Aç"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CANLI İLAN VİTRİNİ (SUPABASE + CDN WEBP) */}
      <main className="max-w-7xl mx-auto px-4 pb-20 w-full flex-1">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Güncel Onaylı İlanlar</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-800/40 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Canlı Veritabanı &amp; CDN Aktif
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-80 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : dbCars.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-2xl">
            <p className="text-slate-400 mb-4">Henüz aktif onaylı ilan bulunmuyor.</p>
            <Link
              href="/ilan-ver"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition"
            >
              <Plus size={16} /> İlk İlanı Sen Ver
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {dbCars.map((car) => (
              <div
                key={car.id}
                onClick={() => setSelectedCar(car)}
                className="group cursor-pointer bg-slate-900/80 border border-slate-800 hover:border-blue-500/60 rounded-2xl overflow-hidden transition flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                  <img
                    src={car.image}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  {car.organizations?.verification_status === "verified" && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-600/90 text-white px-2.5 py-1 rounded-full backdrop-blur-sm">
                      <ShieldCheck size={13} />
                      {car.organizations.name}
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">
                      {car.year} · {car.city || car.country || "Türkiye / Avrupa"}
                    </div>
                    <h3 className="font-bold text-white text-lg leading-snug mb-3 group-hover:text-blue-400 transition">
                      {car.title || `${car.brand} ${car.model}`}
                    </h3>
                  </div>

                  <div>
                    <div className="flex items-center gap-3 text-xs text-slate-400 pb-3 mb-3 border-b border-slate-800">
                      <span className="inline-flex items-center gap-1">
                        <Gauge size={14} /> {Number(car.km).toLocaleString("tr-TR")} km
                      </span>
                      {car.fuel && (
                        <span className="inline-flex items-center gap-1">
                          <Fuel size={14} /> {car.fuel}
                        </span>
                      )}
                      {car.gear && (
                        <span className="inline-flex items-center gap-1">
                          <Settings2 size={14} /> {car.gear}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-lg font-extrabold text-white">
                        {Number(car.price).toLocaleString("tr-TR")}{" "}
                        {car.currency === "EUR" ? "€" : "₺"}
                      </span>
                      <span className="text-xs font-medium text-blue-400 group-hover:underline">
                        İncele →
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ALT BİLGİ (FOOTER) */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>
            © 2026 Motomototo Türkiye &amp; Avrupa · Güvenli Araç Alım Satım Platformu
          </span>
          <div className="flex gap-4">
            <Link href="/kurumsal-basvuru" className="hover:text-slate-300">
              Kurumsal
            </Link>
            <Link href="/kurumsal-panel" className="hover:text-slate-300">
              Galeri Girişi
            </Link>
            <span>TL (₺) / EUR (€)</span>
          </div>
        </div>
      </footer>

      {/* ARAÇ DETAY PENCERESİ (DETAIL MODAL) */}
      {selectedCar && (
        <div
          onClick={() => setSelectedCar(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative aspect-[16/9] bg-slate-950">
              <img
                src={selectedCar.image}
                alt={`${selectedCar.brand} ${selectedCar.model}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedCar(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-950/80 hover:bg-slate-900 text-white flex items-center justify-center border border-slate-700 transition"
                aria-label="Kapat"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  {selectedCar.organizations?.name && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 mb-1">
                      <Building2 size={14} /> {selectedCar.organizations.name}
                    </span>
                  )}
                  <h3 className="text-2xl font-extrabold text-white">
                    {selectedCar.title || `${selectedCar.brand} ${selectedCar.model}`}
                  </h3>
                  <p className="text-sm text-slate-400">
                    {selectedCar.year} · {selectedCar.city || selectedCar.country || "Türkiye / Avrupa"}
                  </p>
                </div>

                <div className="text-2xl font-black text-blue-400">
                  {Number(selectedCar.price).toLocaleString("tr-TR")}{" "}
                  {selectedCar.currency === "EUR" ? "€" : "₺"}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-center">
                <div>
                  <div className="text-[11px] text-slate-500">Kilometre</div>
                  <div className="text-sm font-bold text-slate-200">
                    {Number(selectedCar.km).toLocaleString("tr-TR")} km
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Yakıt</div>
                  <div className="text-sm font-bold text-slate-200">
                    {selectedCar.fuel || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Vites</div>
                  <div className="text-sm font-bold text-slate-200">
                    {selectedCar.gear || "-"}
                  </div>
                </div>
              </div>

              {selectedCar.description && (
                <p className="text-sm text-slate-300 leading-relaxed max-h-32 overflow-y-auto">
                  {selectedCar.description}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setSelectedCar(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-slate-200 transition"
                >
                  Kapat
                </button>
                <Link
                  href={`/ilan/${selectedCar.slug || selectedCar.id}`}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition"
                >
                  İlan Sayfasına Git
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




