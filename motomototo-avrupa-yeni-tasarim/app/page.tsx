"use client";
import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Search,
  MapPin,
  Heart,
  ShieldCheck,
  CarFront,
  Plus,
  Bike,
  Truck,
  Caravan,
  Tractor,
  Grid2X2,
  Globe2,
  Building2,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);
const h = React.createElement;

function InlineAuthModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (u: any) => void;
}) {
  const [isReg, setIsReg] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    if (isReg) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone } },
      });
      if (error) setMsg(error.message);
      else if (data.user) {
        onSuccess(data.user);
        onClose();
      } else setMsg("Doğrulama bağlantısı e-posta adresinize gönderildi.");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setMsg("Giriş hatası: " + error.message);
      else if (data.user) {
        onSuccess(data.user);
        onClose();
      }
    }
    setBusy(false);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.8)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: "16px",
          padding: "24px",
          width: "100%",
          maxWidth: "400px",
          color: "#fff",
        }}
      >
        <h3 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "12px" }}>
          {isReg ? "Ücretsiz Üye Ol" : "Motomototo Giriş"}
        </h3>
        {msg && (
          <p
            style={{
              background: "#450a0a",
              color: "#fca5a5",
              padding: "8px 12px",
              borderRadius: "8px",
              fontSize: "12px",
              marginBottom: "12px",
            }}
          >
            {msg}
          </p>
        )}
        <form
          onSubmit={submit}
          style={{ display: "flex", flexDirection: "column", gap: "10px" }}
        >
          {isReg && (
            <>
              <input
                required
                placeholder="Adınız Soyadınız"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  background: "#020617",
                  border: "1px solid #334155",
                  color: "#fff",
                }}
              />
              <input
                required
                placeholder="Telefon (+90 5XX...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  background: "#020617",
                  border: "1px solid #334155",
                  color: "#fff",
                }}
              />
            </>
          )}
          <input
            type="email"
            required
            placeholder="E-posta adresiniz"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              background: "#020617",
              border: "1px solid #334155",
              color: "#fff",
            }}
          />
          <input
            type="password"
            required
            placeholder="Şifreniz"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              background: "#020617",
              border: "1px solid #334155",
              color: "#fff",
            }}
          />
          <button
            type="submit"
            disabled={busy}
            style={{
              padding: "12px",
              borderRadius: "8px",
              background: "#2563eb",
              color: "#fff",
              fontWeight: 700,
              border: "none",
              cursor: "pointer",
            }}
          >
            {busy ? "Bekleyin..." : isReg ? "Kayıt Ol" : "Giriş Yap"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => setIsReg(!isReg)}
          style={{
            marginTop: "12px",
            background: "none",
            border: "none",
            color: "#60a5fa",
            fontSize: "12px",
            cursor: "pointer",
          }}
        >
          {isReg
            ? "Zaten hesabım var, Giriş Yap"
            : "Hesabın yok mu? Hemen Üye Ol"}
        </button>
      </div>
    </div>
  );
}

function DetailModal({ car, onClose }: { car: any; onClose: () => void }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.8)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: "16px",
          padding: "24px",
          width: "100%",
          maxWidth: "520px",
          color: "#fff",
        }}
      >
        <img
          src={car.image}
          alt={car.model}
          style={{ width: "100%", borderRadius: "12px", marginBottom: "16px" }}
        />
        <h3 style={{ fontSize: "22px", fontWeight: 800 }}>
          {car.brand} {car.model} ({car.year})
        </h3>
        <p style={{ color: "#94a3b8", margin: "8px 0 16px" }}>
          {car.city} · {car.km} km · {car.fuel} · {car.gear}
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <strong style={{ fontSize: "20px", color: "#60a5fa" }}>
            {car.price} ₺
          </strong>
          <button
            onClick={onClose}
            style={{
              padding: "8px 16px",
              borderRadius: "8px",
              background: "#334155",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}

function ProfileModal({ user, cars, onClose, onDelete, onLogout }: any) {
  const myCars = cars.filter((c: any) => c.user_id === user.id);
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.8)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: "16px",
          padding: "24px",
          width: "100%",
          maxWidth: "460px",
          color: "#fff",
        }}
      >
        <h3 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "8px" }}>
          Profilim
        </h3>
        <p style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "16px" }}>
          {user.email}
        </p>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          {myCars.length === 0 ? (
            <p style={{ fontSize: "13px" }}>Henüz aktif ilanınız yok.</p>
          ) : (
            myCars.map((c: any) => (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  background: "#020617",
                  padding: "10px",
                  borderRadius: "8px",
                }}
              >
                <span>
                  {c.brand} {c.model}
                </span>
                <button
                  onClick={() => onDelete(c.id)}
                  style={{
                    color: "#f87171",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Sil
                </button>
              </div>
            ))
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              background: "#991b1b",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            Çıkış Yap
          </button>
          <button
            onClick={onClose}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              background: "#334155",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}

const SVG_NS = "http://" + "www.w3" + ".org/2000/svg";
const carImg = (title: string, c1: string, c2: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="${SVG_NS}" width="800" height="500" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><path d="M140 310 Q220 210 380 210 L520 210 Q610 245 660 310 L680 340 L120 340 Z" fill="rgba(255,255,255,0.2)"/><circle cx="230" cy="345" r="42" fill="#111" stroke="#fff" stroke-width="6"/><circle cx="570" cy="345" r="42" fill="#111" stroke="#fff" stroke-width="6"/><text x="50%" y="120" fill="#ffffff" font-family="Arial, sans-serif" font-size="38" font-weight="bold" text-anchor="middle">${title}</text><text x="50%" y="160" fill="rgba(255,255,255,0.85)" font-family="Arial, sans-serif" font-size="18" text-anchor="middle">MOTOMOTOTO ONAYLI İLAN</text></svg>`
  );

const cars = [
  { id: 2, category: "Otomobil", brand: "Mercedes-Benz", model: "C 200 AMG", year: 2021, km: "58.000", fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: "2.675.000", image: carImg("Mercedes C 200 AMG", "#334155", "#090d16"), tag: "Vitrin", isFeatured: true },
  { id: 3, category: "Otomobil", brand: "Audi", model: "A4 2.0 TDI", year: 2020, km: "76.200", fuel: "Dizel", gear: "Otomatik", city: "İzmir", price: "1.895.000", image: carImg("Audi A4 2.0 TDI", "#7f1d1d", "#1f2937"), tag: "Fırsat", isFeatured: false },
  { id: 4, category: "Otomobil", brand: "Volkswagen", model: "Tiguan Elegance", year: 2023, km: "19.800", fuel: "Benzin", gear: "Otomatik", city: "Bursa", price: "2.350.000", image: carImg("VW Tiguan Elegance", "#065f46", "#064e3b"), tag: "Yeni", isFeatured: false },
  { id: 5, category: "Motosiklet", brand: "Yamaha", model: "MT-07 ABS", year: 2023, km: "8.400", fuel: "Benzin", gear: "Manuel", city: "Antalya", price: "415.000", image: carImg("Yamaha MT-07 ABS", "#3730a3", "#1e1b4b"), tag: "Motosiklet", isFeatured: false },
  { id: 6, category: "Ticari araç", brand: "Ford", model: "Transit 350 L", year: 2022, km: "64.000", fuel: "Dizel", gear: "Manuel", city: "Konya", price: "1.180.000", image: carImg("Ford Transit 350 L", "#9a3412", "#431407"), tag: "Ticari", isFeatured: false },
  { id: 7, category: "Otomobil", brand: "Volvo", model: "XC60 B5 AWD", year: 2022, km: "34.000", fuel: "Hibrit", gear: "Otomatik", city: "İstanbul", price: "3.450.000", image: carImg("Volvo XC60 B5 AWD", "#1e293b", "#0f172a"), tag: "Vitrin", isFeatured: true },
  { id: 8, category: "Otomobil", brand: "Toyota", model: "Corolla Hybrid", year: 2023, km: "22.100", fuel: "Hibrit", gear: "Otomatik", city: "Ankara", price: "1.540.000", image: carImg("Toyota Corolla Hybrid", "#0f766e", "#115e59"), tag: "Ekonomik", isFeatured: false },
  { id: 9, category: "Otomobil", brand: "Renault", model: "Megane 1.3 TCe", year: 2022, km: "39.500", fuel: "Benzin", gear: "Otomatik", city: "İzmir", price: "1.290.000", image: carImg("Renault Megane", "#b45309", "#78350f"), tag: "Vitrin", isFeatured: true },
  { id: 10, category: "Otomobil", brand: "Hyundai", model: "Tucson Prime", year: 2023, km: "15.000", fuel: "Benzin", gear: "Otomatik", city: "Adana", price: "1.980.000", image: carImg("Hyundai Tucson", "#1d4ed8", "#1e3a8a"), tag: "Yeni", isFeatured: false },
  { id: 11, category: "Motosiklet", brand: "Honda", model: "Africa Twin 1100", year: 2022, km: "12.300", fuel: "Benzin", gear: "Otomatik", city: "Muğla", price: "790.000", image: carImg("Honda Africa Twin", "#991b1b", "#450a0a"), tag: "Touring", isFeatured: false },
  { id: 12, category: "Karavan", brand: "Fiat", model: "Ducato Motokaravan", year: 2021, km: "48.000", fuel: "Dizel", gear: "Manuel", city: "Antalya", price: "1.750.000", image: carImg("Ducato Karavan", "#3f6212", "#1a2e05"), tag: "Karavan", isFeatured: false },
  { id: 13, category: "Tarım traktörü", brand: "John Deere", model: "5075E 4WD", year: 2021, km: "1.450", fuel: "Dizel", gear: "Manuel", city: "Konya", price: "1.620.000", image: carImg("John Deere 5075E", "#15803d", "#052e16"), tag: "Traktör", isFeatured: false },
  { id: 14, category: "Otomobil", brand: "BMW", model: "520i Special Edition", year: 2023, km: "18.200", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "3.890.000", image: carImg("BMW 520i M Sport", "#1e3a8a", "#020617"), tag: "Premium", isFeatured: false },
  { id: 15, category: "Otomobil", brand: "Audi", model: "Q5 40 TDI Quattro", year: 2022, km: "41.000", fuel: "Dizel", gear: "Otomatik", city: "Bursa", price: "3.290.000", image: carImg("Audi Q5 Quattro", "#4c1d95", "#1e1b4b"), tag: "Vitrin", isFeatured: true },
];

const brands = ["Tüm markalar", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Volvo", "Toyota", "Renault", "Fiat", "Ford", "Hyundai", "Yamaha", "Honda", "John Deere"];
const cities = ["Tüm şehirler", "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya", "Adana", "Muğla"];
const categories = [
  { name: "Tümü", detail: "Tüm araçlar", icon: Grid2X2 },
  { name: "Otomobil", detail: "Binek araçlar", icon: CarFront },
  { name: "Motosiklet", detail: "2 & 3 teker", icon: Bike },
  { name: "Ticari araç", detail: "Panelvan & hafif", icon: Truck },
  { name: "Kamyon & çekici", detail: "Ağır vasıta", icon: Truck },
  { name: "Karavan", detail: "Motokaravan & çekme", icon: Caravan },
  { name: "Tarım traktörü", detail: "Traktör & ekipman", icon: Tractor },
  { name: "Diğer araçlar", detail: "Özel amaçlı", icon: Grid2X2 },
];

export default function Home() {
  const [category, setCategory] = useState("Tümü");
  const [brand, setBrand] = useState("Tüm markalar");
  const [city, setCity] = useState("Tüm şehirler");
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minYear, setMinYear] = useState("");
  const [maxYear, setMaxYear] = useState("");
  const [maxKm, setMaxKm] = useState("");
  const [fuelFilter, setFuelFilter] = useState("Tümü");
  const [gearFilter, setGearFilter] = useState("Tümü");
  const [sortBy, setSortBy] = useState("newest");
  const [favorites, setFavorites] = useState<any[]>([]);
  const [currency, setCurrency] = useState("TL");
  const [dbCars, setDbCars] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [isCorporate, setIsCorporate] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [selectedCar, setSelectedCar] = useState<any>(null);
  const [vitrinIdx, setVitrinIdx] = useState(0);

  const resetFilters = () => {
    setCategory("Tümü");
    setBrand("Tüm markalar");
    setCity("Tüm şehirler");
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setMinYear("");
    setMaxYear("");
    setMaxKm("");
    setFuelFilter("Tümü");
    setGearFilter("Tümü");
    setSortBy("newest");
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) {
        const { data: mem } = await supabase
          .from("organization_members")
          .select("id")
          .eq("user_id", u.id)
          .maybeSingle();
        if (mem) setIsCorporate(true);
      }
    });

    supabase
      .from("listings")
      .select(
        "*, organizations(name, slug, verification_status), listing_media(storage_key, is_cover)"
      )
      .eq("status", "active")
      .order("is_featured", { ascending: false })
      .order("boost_score", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) {
          const mapped = data.map((r: any) => {
            const cover =
              r.listing_media?.find((m: any) => m.is_cover) ||
              r.listing_media?.[0];
            const cdnUrl = cover
              ? supabase.storage
                  .from("listing-images")
                  .getPublicUrl(cover.storage_key).data.publicUrl
              : carImg(`${r.brand} ${r.model}`, "#1e293b", "#0f172a");
            return {
              id: r.id,
              user_id: r.user_id,
              category: r.category || "Otomobil",
              brand: r.brand,
              model: r.model,
              year: r.year,
              km: Number(r.mileage || 0).toLocaleString("tr-TR"),
              fuel: r.fuel_type,
              gear: r.transmission,
              city: r.city,
              price: String(r.price),
              image: cdnUrl,
              isFeatured: Boolean(r.is_featured),
              isCorporateVerified:
                r.organizations?.verification_status === "approved",
              orgName: r.organizations?.name || null,
              orgSlug: r.organizations?.slug || null,
            };
          });
          setDbCars(mapped);
        }
      });
  }, []);

  const list = dbCars.length > 0 ? dbCars : cars;

  const vitrinList = useMemo(() => {
    const featured = list.filter((c) => c.isFeatured);
    return featured.length > 0 ? featured.slice(0, 15) : list.slice(0, 15);
  }, [list]);

  useEffect(() => {
    if (vitrinList.length <= 1) return;
    const t = setInterval(
      () => setVitrinIdx((i) => (i + 1) % vitrinList.length),
      2500
    );
    return () => clearInterval(t);
  }, [vitrinList.length]);

  const currentVitrin =
    vitrinList[vitrinIdx % Math.max(vitrinList.length, 1)] || list[0];

  const filtered = useMemo(() => {
    const parseNum = (val: any) =>
      Number(String(val).replaceAll(".", "").replaceAll(",", "")) || 0;
    const result = list.filter((c) => {
      const numericPrice = parseNum(c.price);
      const numericKm = parseNum(c.km);
      const itemYear = Number(c.year) || 0;
      if (category !== "Tümü" && (c.category || "Otomobil") !== category)
        return false;
      if (brand !== "Tüm markalar" && c.brand !== brand) return false;
      if (city !== "Tüm şehirler" && c.city !== city) return false;
      if (
        query &&
        !`${c.brand} ${c.model}`.toLowerCase().includes(query.toLowerCase())
      )
        return false;
      if (minPrice && numericPrice < Number(minPrice)) return false;
      if (maxPrice && numericPrice > Number(maxPrice)) return false;
      if (minYear && itemYear < Number(minYear)) return false;
      if (maxYear && itemYear > Number(maxYear)) return false;
      if (maxKm && numericKm > Number(maxKm)) return false;
      if (fuelFilter !== "Tümü" && c.fuel !== fuelFilter) return false;
      if (gearFilter !== "Tümü" && c.gear !== gearFilter) return false;
      return true;
    });
    return [...result].sort((a, b) => {
      if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) {
        return a.isFeatured ? -1 : 1;
      }
      if (sortBy === "price_asc") return parseNum(a.price) - parseNum(b.price);
      if (sortBy === "price_desc")
        return parseNum(b.price) - parseNum(a.price);
      if (sortBy === "km_asc") return parseNum(a.km) - parseNum(b.km);
      if (sortBy === "year_desc")
        return (Number(b.year) || 0) - (Number(a.year) || 0);
      return 0;
    });
  }, [
    list,
    category,
    brand,
    city,
    query,
    minPrice,
    maxPrice,
    minYear,
    maxYear,
    maxKm,
    fuelFilter,
    gearFilter,
    sortBy,
  ]);

  const toggleFav = (id: any) =>
    setFavorites((o) =>
      o.includes(id) ? o.filter((i) => i !== id) : [...o, id]
    );

  const displayPrice = (p: string) => {
    const n = Number(String(p).replaceAll(".", "").replaceAll(",", ""));
    return !n
      ? `${p} ₺`
      : currency === "TL"
      ? `${n.toLocaleString("tr-TR")} ₺`
      : `€${Math.round(n / 35).toLocaleString("tr-TR")}`;
  };

  return h(
    "main",
    null,
    h(
      "div",
      { className: "topline" },
      h(
        "div",
        { className: "wrap topline-inner" },
        h("span", null, "Türkiye ve Avrupa'da araç alım satımının yeni adresi"),
        h(
          "div",
          null,
          h("a", { href: "#guven" }, "Güvenli alışveriş"),
          h("a", { href: "/kurumsal-basvuru" }, "Kurumsal mağaza aç"),
          h("span", null, h(Globe2, { size: 13 }), " TR")
        )
      )
    ),
    h(
      "header",
      { className: "header" },
      h(
        "div",
        { className: "wrap nav" },
        h(
          "a",
          { className: "logo", href: "#", onClick: () => setCategory("Tümü") },
          h("span", { className: "logo-mark" }, "M"),
          h(
            "span",
            null,
            "MOTOMOT",
            h("span", { className: "logo-oto" }, "OTO"),
            h("small", null, "ARAÇ PAZARYERİ")
          )
        ),
        h(
          "nav",
          null,
          h(
            "a",
            {
              className: "active",
              href: "#",
              onClick: () => setCategory("Tümü"),
            },
            "Ana sayfa"
          ),
          h("a", { href: "#ilanlar" }, "Tüm ilanlar"),
          h("a", { href: "#kategoriler" }, "Kategoriler"),
          user && h("a", { href: "/mesajlar" }, "Mesajlarım"),
          h(
            "a",
            { href: isCorporate ? "/kurumsal-panel" : "/kurumsal-basvuru" },
            isCorporate ? "Galeri Paneli" : "Kurumsal"
          ),
          h("a", { href: "/guvenli-alisveris" }, "Güvenli alışveriş")
        ),
        h(
          "div",
          { className: "nav-actions" },
          user
            ? h(
                "button",
                { className: "login", onClick: () => setShowProfile(true) },
                isCorporate
                  ? "Kurumsal Hesabım"
                  : `Profilim (${
                      dbCars.filter((c) => c.user_id === user.id).length
                    }/3)`
              )
            : h(
                "button",
                { className: "login", onClick: () => setShowAuth(true) },
                "Giriş Yap"
              ),
          h(
            "a",
            {
              href: "/ilan-ver",
              className: "sell",
              style: {
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              },
            },
            h(Plus, { size: 17 }),
            " İlan ver"
          )
        )
      )
    ),
    h(
      "section",
      { className: "hero" },
      h(
        "div",
        { className: "wrap hero-inner" },
        h(
          "div",
          { className: "hero-copy" },
          h("div", { className: "eyebrow" }, h("span"), " MOTOMOTOTO"),
          h(
            "h1",
            null,
            "Türkiye ve Avrupa İkinci El & Sıfır ",
            h("em", null, "Araç İlanları.")
          ),
          h(
            "p",
            null,
            "Onaylı otomobil, motosiklet ve ticari araç ilanlarını karşılaştırın, güvenle alın veya ücretsiz ilan verin."
          ),
          h(
            "div",
            { className: "hero-points" },
            h("span", null, h(ShieldCheck, { size: 16 }), " Güvenli alışveriş")
          )
        ),
        currentVitrin &&
          h(
            "div",
            {
              className: "hero-visual",
              onClick: () => setSelectedCar(currentVitrin),
              style: { cursor: "pointer" },
            },
            h("div", { className: "hero-glow" }),
            h("img", {
              src: currentVitrin.image,
              alt: `${currentVitrin.brand} ${currentVitrin.model}`,
            }),
            h(
              "div",
              { className: "hero-stamp" },
              h(
                "b",
                null,
                `${currentVitrin.isFeatured ? "★ " : ""}${currentVitrin.brand} ${
                  currentVitrin.model
                }`
              ),
              h(
                "span",
                null,
                `${displayPrice(currentVitrin.price)} · ${currentVitrin.city}`
              )
            )
          )
      )
    ),
    h(
      "div",
      { className: "wrap search-wrap", id: "arama" },
      h(
        "div",
        { className: "search-panel" },
        h(
          "div",
          { className: "search-fields" },
          h(
            "label",
            { className: "field" },
            h("span", null, "MARKA"),
            h(
              "select",
              { value: brand, onChange: (e: any) => setBrand(e.target.value) },
              brands.map((b) => h("option", { key: b }, b))
            )
          ),
          h(
            "label",
            { className: "field" },
            h("span", null, "MODEL"),
            h("input", {
              value: query,
              onChange: (e: any) => setQuery(e.target.value),
              placeholder: "Model ara...",
            })
          ),
          h(
            "label",
            { className: "field" },
            h("span", null, "ŞEHİR"),
            h(
              "select",
              { value: city, onChange: (e: any) => setCity(e.target.value) },
              cities.map((c) => h("option", { key: c }, c))
            )
          ),
          h(
            "button",
            {
              className: "search-btn",
              onClick: () =>
                document
                  .getElementById("ilanlar")
                  ?.scrollIntoView({ behavior: "smooth" }),
            },
            h(Search, { size: 18 }),
            " Ara"
          )
        ),
        h(
          "div",
          {
            style: {
              marginTop: "12px",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              paddingTop: "10px",
            },
          },
          h(
            "div",
            {
              style: {
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              },
            },
            h(
              "button",
              {
                type: "button",
                onClick: () => setShowFilters(!showFilters),
                style: {
                  background: "transparent",
                  border: "none",
                  color: "#60a5fa",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                },
              },
              showFilters
                ? "▲ Detaylı Filtreleri Gizle"
                : "▼ Detaylı Filtreler (Fiyat, Yıl, KM, Yakıt, Vites)"
            ),
            (minPrice ||
              maxPrice ||
              minYear ||
              maxYear ||
              maxKm ||
              fuelFilter !== "Tümü" ||
              gearFilter !== "Tümü") &&
              h(
                "button",
                {
                  type: "button",
                  onClick: resetFilters,
                  style: {
                    background: "transparent",
                    border: "none",
                    color: "#f87171",
                    fontSize: "12px",
                    cursor: "pointer",
                  },
                },
                "Filtreleri Temizle ✕"
              )
          ),
          showFilters &&
            h(
              "div",
              {
                style: {
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                  gap: "10px",
                  marginTop: "12px",
                },
              },
              h(
                "label",
                { className: "field" },
                h("span", null, "MİN FİYAT (₺)"),
                h("input", {
                  type: "number",
                  placeholder: "500000",
                  value: minPrice,
                  onChange: (e: any) => setMinPrice(e.target.value),
                })
              ),
              h(
                "label",
                { className: "field" },
                h("span", null, "MAX FİYAT (₺)"),
                h("input", {
                  type: "number",
                  placeholder: "3000000",
                  value: maxPrice,
                  onChange: (e: any) => setMaxPrice(e.target.value),
                })
              ),
              h(
                "label",
                { className: "field" },
                h("span", null, "MİN YIL"),
                h("input", {
                  type: "number",
                  placeholder: "2018",
                  value: minYear,
                  onChange: (e: any) => setMinYear(e.target.value),
                })
              ),
              h(
                "label",
                { className: "field" },
                h("span", null, "MAX YIL"),
                h("input", {
                  type: "number",
                  placeholder: "2026",
                  value: maxYear,
                  onChange: (e: any) => setMaxYear(e.target.value),
                })
              ),
              h(
                "label",
                { className: "field" },
                h("span", null, "MAX KM"),
                h("input", {
                  type: "number",
                  placeholder: "100000",
                  value: maxKm,
                  onChange: (e: any) => setMaxKm(e.target.value),
                })
              ),
              h(
                "label",
                { className: "field" },
                h("span", null, "YAKIT"),
                h(
                  "select",
                  {
                    value: fuelFilter,
                    onChange: (e: any) => setFuelFilter(e.target.value),
                  },
                  ["Tümü", "Benzin", "Dizel", "Hibrit", "Elektrik", "LPG"].map(
                    (f) => h("option", { key: f }, f)
                  )
                )
              ),
              h(
                "label",
                { className: "field" },
                h("span", null, "VİTES"),
                h(
                  "select",
                  {
                    value: gearFilter,
                    onChange: (e: any) => setGearFilter(e.target.value),
                  },
                  ["Tümü", "Otomatik", "Manuel"].map((g) =>
                    h("option", { key: g }, g)
                  )
                )
              )
            )
        )
      )
    ),
    h(
      "section",
      { className: "wrap categories", id: "kategoriler" },
      h(
        "div",
        { className: "category-grid" },
        categories.map(({ name, detail, icon: Icon }) =>
          h(
            "button",
            {
              type: "button",
              className: "category-card",
              key: name,
              onClick: () => {
                setCategory(name);
                setBrand("Tüm markalar");
              },
              style: {
                cursor: "pointer",
                textAlign: "left",
                borderColor: category === name ? "#2563eb" : undefined,
              },
            },
            h("span", { className: "category-icon" }, h(Icon, { size: 22 })),
            h("b", null, name),
            h("small", null, detail)
          )
        )
      )
    ),
    h(
      "section",
      { className: "wrap listings", id: "ilanlar" },
      h(
        "div",
        { className: "listing-tools" },
        h("span", null, `${filtered.length} ilan`),
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: "10px" } },
          h(
            "select",
            {
              value: sortBy,
              onChange: (e: any) => setSortBy(e.target.value),
              className: "currency",
              style: { cursor: "pointer", paddingRight: "10px" },
            },
            h("option", { value: "newest" }, "Sıralama: En Yeni"),
            h("option", { value: "price_asc" }, "Fiyat: En Düşük"),
            h("option", { value: "price_desc" }, "Fiyat: En Yüksek"),
            h("option", { value: "km_asc" }, "Kilometre: En Düşük"),
            h("option", { value: "year_desc" }, "Model Yılı: En Yeni")
          ),
          h(
            "button",
            {
              className: "currency",
              onClick: () => setCurrency(currency === "TL" ? "EUR" : "TL"),
            },
            currency
          )
        )
      ),
      h(
        "div",
        { className: "listing-layout" },
        h(
          "div",
          { className: "car-grid" },
          filtered.map((car) =>
            h(
              "article",
              {
                className: `car-card ${car.isFeatured ? "featured-card" : ""}`,
                key: car.id,
                onClick: () => setSelectedCar(car),
                style: {
                  cursor: "pointer",
                  border: car.isFeatured
                    ? "1px solid rgba(234, 179, 8, 0.5)"
                    : undefined,
                },
              },
              h(
                "div",
                { className: "car-image" },
                h("img", {
                  src: car.image,
                  alt: `${car.brand} ${car.model}`,
                }),
                h(
                  "span",
                  {
                    className: `car-tag ${
                      car.isFeatured ? "featured-tag" : ""
                    }`,
                    style: car.isFeatured
                      ? {
                          backgroundColor: "#eab308",
                          color: "#000",
                          fontWeight: "bold",
                        }
                      : undefined,
                  },
                  car.isFeatured
                    ? "★ Vitrin"
                    : car.isCorporateVerified
                    ? "✓ Onaylı Galeri"
                    : car.category || "İlan"
                ),
                h(
                  "button",
                  {
                    className: `fav ${
                      favorites.includes(car.id) ? "saved" : ""
                    }`,
                    onClick: (e: any) => {
                      e.stopPropagation();
                      toggleFav(car.id);
                    },
                  },
                  h(Heart, {
                    size: 18,
                    fill: favorites.includes(car.id) ? "currentColor" : "none",
                  })
                )
              ),
              h(
                "div",
                { className: "car-info" },
                h(
                  "div",
                  { className: "car-brand" },
                  car.orgName ? `${car.brand} · ${car.orgName}` : car.brand
                ),
                h("h3", null, car.model),
                h(
                  "div",
                  { className: "specs" },
                  h("span", null, `${car.year}`),
                  h("span", null, `${car.km} km`)
                ),
                h(
                  "div",
                  { className: "specs second" },
                  h("span", null, car.fuel),
                  h("span", null, h(MapPin, { size: 14 }), car.city)
                ),
                h(
                  "div",
                  { className: "car-foot" },
                  h("b", null, displayPrice(car.price)),
                  h("span", null, car.gear)
                )
              )
            )
          )
        ),
        h(
          "aside",
          { className: "seller-card", id: "kurumsal" },
          h("h3", null, "Aracınızı kolayca ", h("em", null, "satın.")),
          h(
            "a",
            {
              href: "/ilan-ver",
              className: "seller-button",
              style: { textDecoration: "none", marginBottom: "10px" },
            },
            "Ücretsiz ilan ver →"
          ),
          h(
            "a",
            {
              href: isCorporate ? "/kurumsal-panel" : "/kurumsal-basvuru",
              className: "seller-button",
              style: { textDecoration: "none" },
            },
            h(Building2, { size: 16 }),
            isCorporate ? " Galeri Paneli" : " Kurumsal Mağaza Aç"
          )
        )
      )
    ),
    h(
      "footer",
      { id: "yardim" },
      h(
        "div",
        { className: "wrap footer-bottom" },
        h("span", null, "© 2026 Motomototo"),
        h("span", null, "Türkiye · TL / EUR")
      )
    ),
    showAuth &&
      h(InlineAuthModal, {
        onClose: () => setShowAuth(false),
        onSuccess: setUser,
      }),
    selectedCar &&
      h(DetailModal, {
        car: selectedCar,
        onClose: () => setSelectedCar(null),
      }),
    showProfile &&
      user &&
      h(ProfileModal, {
        user,
        cars: dbCars,
        onClose: () => setShowProfile(false),
        onDelete: (id: any) => setDbCars(dbCars.filter((x) => x.id !== id)),
        onLogout: () => {
          supabase.auth.signOut();
          setUser(null);
          setIsCorporate(false);
        },
      })
  );
}

   
 

    

