"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client"; // Supabase istemci yolunuz
import { useParams } from "next/navigation";
import Link from "next/link";

interface OrganizationDetail {
  id: string;
  name: string;
  slug: string;
  city: string;
  country_code: string;
  trade_license_no: string | null;
  verification_status: string;
  created_at: string;
}

interface GalleryListing {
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
  listing_media: {
    storage_key: string;
    is_cover: boolean;
  }[];
}

export default function GalleryStorefrontPage() {
  const supabase = createClient();
  const params = useParams();
  const slug = params?.slug as string;

  const [org, setOrg] = useState<OrganizationDetail | null>(null);
  const [listings, setListings] = useState<GalleryListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    async function fetchGalleryData() {
      // 1. Mağaza bilgilerini çek
      const { data: orgData, error: orgError } = await supabase
        .from("organizations")
        .select("id, name, slug, city, country_code, trade_license_no, verification_status, created_at")
        .eq("slug", slug)
        .single();

      if (!orgError && orgData) {
        setOrg(orgData);

        // 2. Sadece bu mağazaya ait aktif ilanları çek
        const { data: listingsData } = await supabase
          .from("listings")
          .select(`
            id, category, brand, model, year, mileage, fuel_type, transmission, price, currency, city,
            listing_media ( storage_key, is_cover )
          `)
          .eq("organization_id", orgData.id)
          .eq("status", "active")
          .order("created_at", { ascending: false });

        if (listingsData) {
          setListings(listingsData as unknown as GalleryListing[]);
        }
      }
      setLoading(false);
    }

    fetchGalleryData();
  }, [slug]);

  const getCoverImageUrl = (media: { storage_key: string; is_cover: boolean }[]) => {
    if (!media || media.length === 0) return null;
    const cover = media.find((m) => m.is_cover) || media[0];
    const { data } = supabase.storage.from("listing-images").getPublicUrl(cover.storage_key);
    return data.publicUrl;
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto py-16 px-4 text-center text-slate-400">Mağaza yükleniyor...</div>;
  }

  if (!org) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h2 className="text-2xl font-bold mb-2">Mağaza Bulunamadı</h2>
        <p className="text-slate-400 text-sm mb-6">Aradığınız kurumsal galeri henüz onay aşamasında olabilir veya mevcut değil.</p>
        <Link href="/" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium">
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  const isVerified = org.verification_status === "approved";

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      {/* Mağaza Üst Kartı (Kurumsal Başlık) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 md:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">{org.name}</h1>
            {isVerified ? (
              <span className="bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full">
                ✓ Onaylı Kurumsal Satıcı
              </span>
            ) : (
              <span className="bg-amber-600/20 border border-amber-500/40 text-amber-300 text-xs font-semibold px-3 py-1 rounded-full">
                Onay Sürecinde
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-slate-400">
            <span>📍 {org.city}, {org.country_code}</span>
            {org.trade_license_no && <span>📄 Yetki Belge No: {org.trade_license_no}</span>}
            <span>🚗 Yayındaki Stok: <strong className="text-white">{listings.length} Araç</strong></span>
          </div>
        </div>

        <Link
          href="/"
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-sm font-medium text-center transition"
        >
          ← Tüm İlanlara Dön
        </Link>
      </div>

      {/* Mağazanın Araç Stoku */}
      <h2 className="text-xl font-bold mb-5">Mağaza İlanları ({listings.length})</h2>

      {listings.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-400">
          Bu mağazada henüz aktif araç ilanı bulunmuyor.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item, index) => {
            const imageUrl = getCoverImageUrl(item.listing_media);
            return (
              <Link
                href={`/ilan/${item.id}`}
                key={item.id}
                className="group bg-slate-900/70 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden transition block"
              >
                <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={`${item.year} ${item.brand} ${item.model}`}
                      loading={index < 3 ? "eager" : "lazy"}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600 text-sm">
                      Görsel Yok
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <span className="text-xs text-slate-400">{item.category} · {item.brand}</span>
                  <h3 className="text-lg font-bold text-white mb-2">{item.model}</h3>

                  <div className="flex flex-wrap gap-2 text-xs text-slate-300 mb-4">
                    <span className="bg-slate-800 px-2 py-1 rounded">{item.year}</span>
                    <span className="bg-slate-800 px-2 py-1 rounded">{item.mileage.toLocaleString("tr-TR")} km</span>
                    <span className="bg-slate-800 px-2 py-1 rounded">{item.fuel_type}</span>
                    <span className="bg-slate-800 px-2 py-1 rounded">{item.transmission}</span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-sm text-slate-400">{item.city}</span>
                    <span className="text-lg font-extrabold text-white">
                      {Number(item.price).toLocaleString("tr-TR")} {item.currency === "EUR" ? "€" : "₺"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
