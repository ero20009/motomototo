'use client';

import { useMemo, useState } from "react";
import { Search, MapPin, ChevronDown, Heart, SlidersHorizontal, ShieldCheck, CarFront, Menu, ArrowRight, BadgeCheck, Gauge, CalendarDays, Fuel, Plus } from "lucide-react";

const cars = [
  { id: 1, brand: "BMW", model: "320i M Sport", year: 2022, km: "42.500", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "2.485.000", image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=85", tag: "Öne çıkan" },
  { id: 2, brand: "Mercedes-Benz", model: "C 200 AMG", year: 2021, km: "58.000", fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: "2.675.000", image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=85", tag: "Yeni ilan" },
  { id: 3, brand: "Audi", model: "A4 2.0 TDI", year: 2020, km: "76.200", fuel: "Dizel", gear: "Otomatik", city: "İzmir", price: "1.895.000", image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1000&q=85", tag: "Fiyatı düştü" },
  { id: 4, brand: "Volkswagen", model: "Tiguan Elegance", year: 2023, km: "19.800", fuel: "Benzin", gear: "Otomatik", city: "Bursa", price: "2.350.000", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85", tag: "Yeni ilan" },
  { id: 5, brand: "Volvo", model: "XC60 B4", year: 2022, km: "35.000", fuel: "Dizel", gear: "Otomatik", city: "Antalya", price: "3.150.000", image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1000&q=85", tag: "Kurumsal" },
  { id: 6, brand: "Toyota", model: "Corolla Hybrid", year: 2023, km: "12.400", fuel: "Hibrit", gear: "Otomatik", city: "Konya", price: "1.675.000", image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85", tag: "Öne çıkan" },
];

const brands = ["Tüm markalar", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Volvo", "Toyota"];

export default function Home() {
  const [brand, setBrand] = useState("Tüm markalar");
  const [city, setCity] = useState("Tüm şehirler");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [currency, setCurrency] = useState("TL");
  const filtered = useMemo(() => cars.filter(c =>
    (brand === "Tüm markalar" || c.brand === brand) &&
    (city === "Tüm şehirler" || c.city === city) &&
    (`${c.brand} ${c.model}`.toLowerCase().includes(query.toLowerCase()))
  ), [brand, city, query]);
  const toggleFav = (id: number) => setFavorites(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
import { supabase, type Ilan } from "../lib/supabase";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ marka?: string; sehir?: string; q?: string }> };

export default async function Home({ searchParams }: Props) {
  const { marka = "", sehir = "", q = "" } = await searchParams;
  let sorgu = supabase.from("ilanlar").select("*").eq("aktif", true).order("olusturma_tarihi", { ascending: false });
  if (marka) sorgu = sorgu.eq("marka", marka);
  if (sehir) sorgu = sorgu.eq("sehir", sehir);
  if (q.trim()) sorgu = sorgu.ilike("model", `%${q.trim()}%`);

  const { data, error } = await sorgu;
  const ilanlar = (data ?? []) as Ilan[];

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 1100, margin: "0 auto", padding: 20 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #ddd", paddingBottom: 15, marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 24, color: "#c8321e" }}>Motomototo</h1>
        <form method="get" style={{ display: "flex", gap: 8 }}>
          <input name="marka" defaultValue={marka} placeholder="Marka" style={{ padding: 8, border: "1px solid #ccc", borderRadius: 6 }} />
          <input name="q" defaultValue={q} placeholder="Model" style={{ padding: 8, border: "1px solid #ccc", borderRadius: 6 }} />
          <input name="sehir" defaultValue={sehir} placeholder="Şehir" style={{ padding: 8, border: "1px solid #ccc", borderRadius: 6 }} />
          <button type="submit" style={{ padding: "8px 16px", background: "#c8321e", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>Ara</button>
        </form>
      </header>
      {error && <p style={{ color: "red" }}>İlanlar yüklenemedi.</p>}
      {!error && ilanlar.length === 0 && <p>Henüz aktif ilan bulunmuyor.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
        {ilanlar.map((i) => (
          <div key={i.id} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 14 }}>
            {i.gorsel_url && <img src={i.gorsel_url} alt={i.model} style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 6, marginBottom: 10 }} />}
            <div style={{ fontSize: 12, color: "#64748b" }}>{i.marka} • {i.sehir}</div>
            <h3 style={{ margin: "4px 0" }}>{i.model} ({i.yil})</h3>
            <div style={{ fontSize: 13, color: "#475569" }}>{Number(i.km).toLocaleString("tr-TR")} km • {i.yakit} • {i.vites}</div>
            <div style={{ marginTop: 10, fontSize: 18, fontWeight: 700, color: "#c8321e" }}>{Number(i.fiyat).toLocaleString("tr-TR")} ₺</div>
          </div>
        ))}
      </div>
    </div>
  );
}
