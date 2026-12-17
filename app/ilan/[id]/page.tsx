"use client";              <Link
                href={`/mesajlar?listingId=${listing.id}`}
                className="mt-2.5 block w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-center transition"
              >
                Satıcıya Mesaj Gönder
              </Link>


import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client"; // Supabase istemci yolunuz
import { useParams } from "next/navigation";
import Link from "next/link";

interface FullListingDetail {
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
    phone: string | null;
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

export default function ListingDetailPage() {
  const supabase = createClient();
  const params = useParams();
  const id = params?.id as string;

  const [listing, setListing] = useState<FullListingDetail | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function fetchListingDetail() {
      const { data, error } = await supabase
        .from("listings")
        .select(`
          id, category, brand, model, year, mileage, fuel_type, transmission, price, currency, city, created_at,
          profiles ( full_name, phone, is_identity_verified ),
          organizations ( name, slug, city, trade_license_no, verification_status ),
          listing_media ( id, storage_key, sort_order, is_cover )
        `)
        .eq("id", id)
        .single();

      if (!error && data) {
        const typedData = data as unknown as FullListingDetail;
        // Fotoğrafları yükleme sırasına (sort_order) göre diz
        if (typedData.listing_media) {
          typedData.listing_media.sort((a, b) => a.sort_order - b.sort_order);
        }
        setListing(typedData);
      }
      setLoading(false);
    }

    fetchListingDetail();
  }, [id]);

  const getCdnUrl = (storageKey: string) => {
    const { data } = supabase.storage.from("listing-images").getPublicUrl(storageKey);
    return data.publicUrl;
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto py-16 px-4 text-center text-slate-400">İlan detayları yükleniyor...</div>;
  }

  if (!listing) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h2 className="text-2xl font-bold mb-2">İlan Bulunamadı</h2>
        <p className="text-slate-400 text-sm mb-6">Bu ilan yayından kaldırılmış veya satılmış olabilir.</p>
        <Link href="/" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium">
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  const mediaList = listing.listing_media || [];
  const activeImageUrl = mediaList.length > 0 ? getCdnUrl(mediaList[activeImageIndex]?.storage_key) : null;
  const isVerifiedCorp = listing.organizations?.verification_status === "approved";

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {/* Üst Navigasyon */}
      <div className="text-xs text-slate-400 mb-4 flex items-center gap-2">
        <Link href="/" className="hover:text-white">Ana Sayfa</Link>
        <span>/</span>
        <span>{listing.category}</span>
        <span>/</span>
        <span>{listing.brand}</span>
        <span>/</span>
        <span className="text-slate-200">{listing.model}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* SOL VE ORTA KOLON: Çoklu Fotoğraf Galerisi + Teknik Özellikler */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ana Büyük Görsel (LCP Korumalı + 16:10 Oran) */}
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

            {mediaList.length > 1 && (
              <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-lg">
                {activeImageIndex + 1} / {mediaList.length}
              </div>
            )}
          </div>

          {/* Küçük Önizleme (Thumbnail) Şeridi */}
          {mediaList.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {mediaList.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-24 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition ${
                    activeImageIndex === idx ? "border-blue-500 scale-105" : "border-slate-800 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={getCdnUrl(img.storage_key)}
                    alt={`Önizleme ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Teknik Özellikler Tablosu */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Araç Teknik Özellikleri</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <span className="block text-xs text-slate-400">Marka</span>
                <strong className="text-white">{listing.brand}</strong>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <span className="block text-xs text-slate-400">Model</span>
                <strong className="text-white">{listing.model}</strong>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <span className="block text-xs text-slate-400">Model Yılı</span>
                <strong className="text-white">{listing.year}</strong>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <span className="block text-xs text-slate-400">Kilometre</span>
                <strong className="text-white">{listing.mileage.toLocaleString("tr-TR")} km</strong>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <span className="block text-xs text-slate-400">Yakıt Tipi</span>
                <strong className="text-white">{listing.fuel_type}</strong>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <span className="block text-xs text-slate-400">Vites</span>
                <strong className="text-white">{listing.transmission}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* SAĞ KOLON: Fiyat + Satıcı / Galeri Kartı */}
        <div className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
            <span className="text-xs text-slate-400">{listing.category} · {listing.city}</span>
            <h1 className="text-2xl font-extrabold text-white mt-1 mb-4">
              {listing.year} {listing.brand} {listing.model}
            </h1>

            <div className="text-3xl font-black text-blue-400 pb-5 border-b border-slate-800">
              {Number(listing.price).toLocaleString("tr-TR")} {listing.currency === "EUR" ? "€" : "₺"}
            </div>

            {/* Satıcı Bilgisi (Kurumsal Mağaza veya Bireysel Kullanıcı) */}
            <div className="pt-5">
              {listing.organizations ? (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-400">Kurumsal Satıcı</span>
                    {isVerifiedCorp && (
                      <span className="text-xs font-semibold text-emerald-400">✓ Onaylı Galeri</span>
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
                  <span className="text-xs text-slate-400 block">Bireysel Satıcı (Hobby)</span>
                  <strong className="text-base text-white block">
                    {listing.profiles?.full_name || "Doğrulanmış Üye"}
                  </strong>
                  {listing.profiles?.is_identity_verified && (
                    <span className="text-xs text-emerald-400">✓ Kimlik Doğrulanmış</span>
                  )}
                </div>
              )}

              {/* Telefon Göster Butonu */}
              <button
                onClick={() => setShowPhone(!showPhone)}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition"
              >
                {showPhone
                  ? listing.profiles?.phone || "Telefon bilgisi belirtilmemiş"
                  : "Satıcı Telefonunu Göster"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
