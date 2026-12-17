"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client"; // Supabase istemci yolunuz
import Link from "next/link";

interface ListingItem {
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
  organizations: {
    name: string;
    slug: string;
    verification_status: string;
  } | null;
  listing_media: {
    storage_key: string;
    is_cover: boolean;
  }[];
}

export default function LiveListingsGrid() {
  const supabase = createClient();
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchListings() {
      const { data, error } = await supabase
        .from("listings")
        .select(`
          id, category, brand, model, year, mileage, fuel_type, transmission, price, currency, city,
          organizations ( name, slug, verification_status ),
          listing_media ( storage_key, is_cover )
        `)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setListings(data as unknown as ListingItem[]);
      }
      setLoading(false);
    }

    fetchListings();
  }, []);

  // Görsel CDN URL oluşturucu (Fotoğraf yoksa şık bir yedek görsel döner)
  const getCoverImageUrl = (media: { storage_key: string; is_cover: boolean }[]) => {
    if (!media || media.length === 0) return null;
    const cover = media.find((m) => m.is_cover) || media[0];
    const { data } = supabase.storage
      .from("listing-images")
      .getPublicUrl(cover.storage_key);
    return data.publicUrl;
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-80 rounded-2xl bg-slate-900/60 animate-pulse border border-slate-800" />
        ))}
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800">
        <p className="text-slate-400 mb-3">Henüz yayında olan gerçek ilan bulunmuyor.</p>
        <Link href="/ilan-ver" className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium">
          İlk İlanı Sen Ver
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {listings.map((item, index) => {
        const imageUrl = getCoverImageUrl(item.listing_media);
        const isVerifiedCorporate = item.organizations?.verification_status === "approved";

        return (
          <div
            key={item.id}
            className="group bg-slate-900/70 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden transition"
          >
            {/* Görsel Alanı (CLS Korumalı 16:10 Oran + CDN Lazy Loading) */}
            <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={`${item.year} ${item.brand} ${item.model} - ${item.city}`}
                  loading={index < 3 ? "eager" : "lazy"}
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600 text-sm">
                  Fotoğraf Yüklenmedi
                </div>
              )}

              {/* Kurumsal Onay Rozeti */}
              {isVerifiedCorporate && (
                <span className="absolute top-3 left-3 bg-emerald-600/90 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-lg shadow">
                  ✓ Onaylı Kurumsal
                </span>
              )}
            </div>

            {/* İlan Bilgileri */}
            <div className="p-5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>{item.category} · {item.brand}</span>
                {item.organizations && (
                  <Link href={`/galeri/${item.organizations.slug}`} className="text-blue-400 hover:underline">
                    {item.organizations.name}
                  </Link>
                )}
              </div>

              <h3 className="text-lg font-bold text-white mb-2">
                {item.model}
              </h3>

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
          </div>
        );
      })}
    </div>
  );
}
