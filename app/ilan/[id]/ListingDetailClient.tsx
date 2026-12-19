"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

export interface FullListingDetail {
  id: string;
  category: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuel_type: string;
  transmission: string;
  price: number;
  currency: string;
  city: string;
  created_at: string;
  profiles: {
    full_name: string;
    is_identity_verified: boolean;
  } | null;
  organizations: {
    name: string;
    slug: string;
    city: string;
    trade_license_no: string | null;
    verification_status: string;
  } | null;
  listing_media: {
    id: string;
    storage_key: string;
    sort_order: number;
    is_cover: boolean;
  }[];
}

type Props = {
  listing: FullListingDetail;
  media: { id: string; url: string }[];
};

export default function ListingDetailClient({ listing, media }: Props) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [phoneLoaded, setPhoneLoaded] = useState(false);
  const [phoneLoading, setPhoneLoading] = useState(false);

  const activeImageUrl = media[activeImageIndex]?.url ?? null;
  const isVerifiedCorp =
    listing.organizations?.verification_status === "approved";
  const isHours = listing.category === "Tarım traktörü";
  const unit = isHours ? "saat" : "km";

  // Telefon numarası sayfa açılışında değil, yalnızca düğmeye basılınca çekilir.
  const togglePhone = async () => {
    if (showPhone) {
      setShowPhone(false);
      return;
    }
    setShowPhone(true);
    if (phoneLoaded) return;

    setPhoneLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("listings")
      .select("profiles ( phone )")
      .eq("id", listing.id)
      .maybeSingle();
    const p = (data as any)?.profiles?.phone ?? null;
    setPhone(p);
    setPhoneLoaded(true);
    setPhoneLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <nav
        aria-label="Konum"
        className="text-xs text-slate-400 mb-4 flex items-center gap-2"
      >
        <Link href="/" className="hover:text-white">
          Ana Sayfa
        </Link>
        <span>/</span>
        <span>{listing.category}</span>
        <span>/</span>
        <span>{listing.brand}</span>
        <span>/</span>
        <span className="text-slate-200">{listing.model}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative aspect-[16/10] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800">
            {activeImageUrl ? (
              <img
                src={activeImageUrl}
                alt={`${listing.year} ${listing.brand} ${listing.model}`}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-600">
                Fotoğraf Mevcut Değil
              </div>
            )}

            {media.length > 1 && (
              <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-lg">
                {activeImageIndex + 1} / {media.length}
              </div>
            )}
          </div>

          {media.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {media.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`Fotoğraf ${idx + 1}`}
                  className={`relative w-24 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition ${
                    activeImageIndex === idx
                      ? "border-blue-500 scale-105"
                      : "border-slate-800 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={`${listing.brand} ${listing.model} önizleme ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Araç Teknik Özellikleri</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              {[
                ["Marka", listing.brand],
                ["Model", listing.model],
                ["Model Yılı", String(listing.year)],
                [
                  isHours ? "Çalışma Saati" : "Kilometre",
                  `${Number(listing.mileage).toLocaleString("tr-TR")} ${unit}`,
                ],
                ["Yakıt Tipi", listing.fuel_type],
                ["Vites", listing.transmission],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80"
                >
                  <span className="block text-xs text-slate-400">{label}</span>
                  <strong className="text-white">{value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
            <span className="text-xs text-slate-400">
              {listing.category} · {listing.city}
            </span>
            <h1 className="text-2xl font-extrabold text-white mt-1 mb-4">
              {listing.year} {listing.brand} {listing.model}
            </h1>

            <div className="text-3xl font-black text-blue-400 pb-5 border-b border-slate-800">
              {Number(listing.price).toLocaleString("tr-TR")}{" "}
              {listing.currency === "EUR" ? "€" : "₺"}
            </div>

            <div className="pt-5">
              {listing.organizations ? (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-400">
                      Kurumsal Satıcı
                    </span>
                    {isVerifiedCorp && (
                      <span className="text-xs font-semibold text-emerald-400">
                        ✓ Onaylı Galeri
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/galeri/${listing.organizations.slug}`}
                    className="text-base font-bold text-white hover:text-blue-400 block mb-1"
                  >
                    {listing.organizations.name} →
                  </Link>
                  {listing.organizations.trade_license_no && (
                    <span className="text-xs text-slate-400 block">
                      Yetki Belge No: {listing.organizations.trade_license_no}
                    </span>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 mb-4">
                  <span className="text-xs text-slate-400 block">
                    Bireysel Satıcı
                  </span>
                  <strong className="text-base text-white block">
                    {listing.profiles?.full_name || "Doğrulanmış Üye"}
                  </strong>
                  {listing.profiles?.is_identity_verified && (
                    <span className="text-xs text-emerald-400">
                      ✓ Kimlik Doğrulanmış
                    </span>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={togglePhone}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition"
              >
                {showPhone
                  ? phoneLoading
                    ? "Yükleniyor..."
                    : phone || "Telefon bilgisi belirtilmemiş"
                  : "Satıcı Telefonunu Göster"}
              </button>

              <Link
                href={`/mesajlar?listingId=${listing.id}`}
                className="mt-2.5 block w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-center transition"
              >
                Satıcıya Mesaj Gönder
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
