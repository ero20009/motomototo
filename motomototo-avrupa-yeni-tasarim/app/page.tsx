"use client";
import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Search, MapPin, ChevronDown, Heart, SlidersHorizontal, ShieldCheck, CarFront, Menu, ArrowRight, BadgeCheck, Gauge, CalendarDays, Fuel, Plus, Bike, Truck, Caravan, Tractor, Grid2X2, Headphones, Globe2 } from "lucide-react";
import { AuthModal, PostModal } from "./Modals";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "");
const h = React.createElement;
const SVG_NS = "http://" + "www.w3" + ".org/2000/svg";

const carImg = (title: string, c1: string, c2: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="${SVG_NS}" width="800" height="500" viewBox="0 0 800 500">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <path d="M140 310 Q220 210 380 210 L520 210 Q610 245 660 310 L680 340 L120 340 Z" fill="rgba(255,255,255,0.2)"/>
      <circle cx="230" cy="345" r="42" fill="#111" stroke="#fff" stroke-width="6"/>
      <circle cx="570" cy="345" r="42" fill="#111" stroke="#fff" stroke-width="6"/>
      <text x="50%" y="120" fill="#ffffff" font-family="Arial, sans-serif" font-size="38" font-weight="bold" text-anchor="middle">${title}</text>
      <text x="50%" y="160" fill="rgba(255,255,255,0.85)" font-family="Arial, sans-serif" font-size="18" text-anchor="middle">MOTOMOTOTO ONAYLI İLAN</text>
    </svg>`
  );

const cars = [
  { id: 1, brand: "BMW", model: "320i M Sport", year: 2022, km: "42.500", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "2.485.000", image: carImg("BMW 320i M Sport", "#1e3a8a", "#0f172a"), tag: "Öne çıkan" },
  { id: 2, brand: "Mercedes-Benz", model: "C 200 AMG", year: 2021, km: "58.000", fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: "2.675.000", image: carImg("Mercedes-Benz C 200", "#334155", "#090d16"), tag: "Yeni ilan" },
  { id: 3, brand: "Audi", model: "A4 2.0 TDI", year: 2020, km: "76.200", fuel: "Dizel", gear: "Otomatik", city: "İzmir", price: "1.895.000", image: carImg("Audi A4 2.0 TDI", "#7f1d1d", "#1f2937"), tag: "Fiyatı düştü" },
  { id: 4, brand: "Volkswagen", model: "Tiguan Elegance", year: 2023, km: "19.800", fuel: "Benzin", gear: "Otomatik", city: "Bursa", price: "2.350.000", image: carImg("VW Tiguan Elegance", "#065f46", "#064e3b"), tag: "Yeni ilan" },
  { id: 5, brand: "Volvo", model: "XC60 B4", year: 2022, km: "35.000", fuel: "Dizel", gear: "Otomatik", city: "Antalya", price: "3.150.000", image: carImg("Volvo XC60 B4", "#3730a3", "#1e1b4b"), tag: "Kurumsal" },
  { id: 6, brand: "Toyota", model: "Corolla Hybrid", year: 2023, km: "12.400", fuel: "Hibrit", gear: "Otomatik", city: "Konya", price: "1.675.000", image: carImg("Toyota Corolla Hybrid", "#9a3412", "#431407"), tag: "Öne çıkan" }
];


const cars = [
  { id: 1, brand: "BMW", model: "320i M Sport", year: 2022, km: "42.500", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "2.485.000", image: carImg("BMW 320i M Sport", "#1e3a8a", "#0f172a"), tag: "Öne çıkan" },
  { id: 2, brand: "Mercedes-Benz", model: "C 200 AMG", year: 2021, km: "58.000", fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: "2.675.000", image: carImg("Mercedes-Benz C 200", "#334155", "#090d16"), tag: "Yeni ilan" },
  { id: 3, brand: "Audi", model: "A4 2.0 TDI", year: 2020, km: "76.200", fuel: "Dizel", gear: "Otomatik", city: "İzmir", price: "1.895.000", image: carImg("Audi A4 2.0 TDI", "#7f1d1d", "#1f2937"), tag: "Fiyatı düştü" },
  { id: 4, brand: "Volkswagen", model: "Tiguan Elegance", year: 2023, km: "19.800", fuel: "Benzin", gear: "Otomatik", city: "Bursa", price: "2.350.000", image: carImg("VW Tiguan Elegance", "#065f46", "#064e3b"), tag: "Yeni ilan" },
  { id: 5, brand: "Volvo", model: "XC60 B4", year: 2022, km: "35.000", fuel: "Dizel", gear: "Otomatik", city: "Antalya", price: "3.150.000", image: carImg("Volvo XC60 B4", "#3730a3", "#1e1b4b"), tag: "Kurumsal" },
  { id: 6, brand: "Toyota", model: "Corolla Hybrid", year: 2023, km: "12.400", fuel: "Hibrit", gear: "Otomatik", city: "Konya", price: "1.675.000", image: carImg("Toyota Corolla Hybrid", "#9a3412", "#431407"), tag: "Öne çıkan" }
];

 

const brands = ["Tüm markalar", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Volvo", "Toyota"];
const cities = ["Tüm şehirler", "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya"];
const categories = [
  { name: "Otomobil", detail: "12.450 ilan", icon: CarFront },
  { name: "Motosiklet", detail: "2.180 ilan", icon: Bike },
  { name: "Ticari araç", detail: "1.640 ilan", icon: Truck },
  { name: "Kamyon & çekici", detail: "860 ilan", icon: Truck },
  { name: "Karavan", detail: "420 ilan", icon: Caravan },
  { name: "Tarım traktörü", detail: "315 ilan", icon: Tractor },
  { name: "Diğer araçlar", detail: "750 ilan", icon: Grid2X2 }
];

export default function Home() {
  const [brand, setBrand] = useState("Tüm markalar");
  const [city, setCity] = useState("Tüm şehirler");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<any[]>([]);
  const [currency, setCurrency] = useState("TL");
  const [dbCars, setDbCars] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showPost, setShowPost] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    supabase.from("ilanlar").select("*").order("id", { ascending: false }).then(({ data }) => { if (data?.length) setDbCars(data); });
  }, []);

  const list = dbCars.length > 0 ? dbCars : cars;
  const filtered = useMemo(() => list.filter((c) => (brand === "Tüm markalar" || c.brand === brand) && (city === "Tüm şehirler" || c.city === city) && (`${c.brand} ${c.model}`.toLowerCase().includes(query.toLowerCase()))), [list, brand, city, query]);
  const toggleFav = (id: any) => setFavorites((o) => o.includes(id) ? o.filter((i) => i !== id) : [...o, id]);
  const displayPrice = (p: string) => { const n = Number(String(p).replaceAll(".", "").replaceAll(",", "")); return !n ? `${p} ₺` : currency === "TL" ? `${n.toLocaleString("tr-TR")} ₺` : `€${Math.round(n / 35).toLocaleString("tr-TR")}`; };

  return h("main", null,
    h("div", { className: "topline" }, h("div", { className: "wrap topline-inner" }, h("span", null, "Türkiye ve Avrupa'da araç alım satımının yeni adresi"), h("div", null, h("a", { href: "#guven" }, "Güvenli alışveriş"), h("a", { href: "#yardim" }, "Yardım merkezi"), h("span", null, h(Globe2, { size: 13 }), " TR ", h(ChevronDown, { size: 12 }))))),
    h("header", { className: "header" }, h("div", { className: "wrap nav" },
      h("a", { className: "logo", href: "#" }, h("span", { className: "logo-mark" }, "M"), h("span", null, "MOTOMOTOTO", h("small", null, "ARAÇ PAZARYERİ"))),
      h("nav", null, h("a", { className: "active", href: "#" }, "Ana sayfa"), h("a", { href: "#ilanlar" }, "Tüm ilanlar"), h("a", { href: "#kategoriler" }, "Kategoriler"), h("a", { href: "#kurumsal" }, "Kurumsal"), h("a", { href: "#yardim" }, "İletişim")),
      h("div", { className: "nav-actions" },
        user ? h("button", { className: "login", onClick: () => { supabase.auth.signOut(); setUser(null); } }, `Çıkış (${user.email?.split("@")[0]})`) : h("button", { className: "login", onClick: () => setShowAuth(true) }, "Giriş yap"),
        h("button", { className: "sell", onClick: () => setShowPost(true) }, h(Plus, { size: 17 }), " İlan ver"),
        h("button", { className: "mobile-menu" }, h(Menu))
      )
    )),
    h("section", { className: "hero" }, h("div", { className: "wrap hero-inner" },
      h("div", { className: "hero-copy" }, h("div", { className: "eyebrow" }, h("span"), " MOTOMOTOTO'YA HOŞ GELDİNİZ"), h("h1", null, "Araç alım satımında", h("br"), h("em", null, "güvenilir adres.")), h("p", null, "Hayalinizdeki aracı kolayca bulun. Türkiye ve Avrupa'dan binlerce ilanı keşfedin."), h("div", { className: "hero-points" }, h("span", null, h(ShieldCheck, { size: 16 }), " Güvenli alışveriş"), h("span", null, h(BadgeCheck, { size: 16 }), " Kolay ilan yönetimi"))),
      h("div", { className: "hero-visual" }, h("div", { className: "hero-glow" }), h("img", { src: U + "1555215695-3004980ad54e?auto=format&fit=crop&w=1400&q=90", alt: "BMW" }), h("div", { className: "hero-stamp" }, h("b", null, "DOĞRU ARAÇ"), h("span", null, "DOĞRU YERDE")))
    )),
    h("div", { className: "wrap search-wrap", id: "arama" }, h("div", { className: "search-panel" },
      h("div", { className: "search-heading" }, h("div", null, h("b", null, "Aracınızı hemen bulun"), h("span", null, "Size en uygun ilanları listeleyin")), h("span", { className: "search-type" }, h(CarFront, { size: 17 }), " Otomobil")),
      h("div", { className: "search-fields" },
        h("label", { className: "field" }, h("span", null, "MARKA"), h("select", { value: brand, onChange: (e: any) => setBrand(e.target.value) }, brands.map((b) => h("option", { key: b }, b)))),
        h("label", { className: "field" }, h("span", null, "MODEL / ANAHTAR KELİME"), h("input", { value: query, onChange: (e: any) => setQuery(e.target.value), placeholder: "Örn. 320i, Corolla..." })),
        h("label", { className: "field" }, h("span", null, "ŞEHİR"), h("select", { value: city, onChange: (e: any) => setCity(e.target.value) }, cities.map((c) => h("option", { key: c }, c)))),
        h("button", { className: "search-btn", onClick: () => document.getElementById("ilanlar")?.scrollIntoView({ behavior: "smooth" }) }, h(Search, { size: 18 }), " Ara")
      ),
      h("div", { className: "search-bottom" }, h("span", null, h(SlidersHorizontal, { size: 14 }), " Marka, model ve konuma göre arayın"), h("span", null, h("b", null, filtered.length), " ilan listeleniyor"))
    )),
    h("section", { className: "wrap categories", id: "kategoriler" },
      h("div", { className: "section-mini-head" }, h("div", null, h("span", { className: "eyebrow dark" }, "ARADIĞINIZ HER ARAÇ"), h("h2", null, "Kategorileri ", h("em", null, "keşfedin"))), h("a", { className: "all-link", href: "#ilanlar" }, "Tüm kategoriler ", h(ArrowRight, { size: 16 }))),
      h("div", { className: "category-grid" }, categories.map(({ name, detail, icon: Icon }) => h("a", { className: "category-card", href: "#ilanlar", key: name }, h("span", { className: "category-icon" }, h(Icon, { size: 22 })), h("b", null, name), h("small", null, detail))))
    ),
    h("section", { className: "wrap trust-row", id: "guven" },
      h("div", null, h("span", { className: "trust-icon" }, h(ShieldCheck)), h("span", null, h("b", null, "Güvenli alışveriş"), h("small", null, "Şeffaf ilan deneyimi"))),
      h("div", null, h("span", { className: "trust-icon" }, h(Search)), h("span", null, h("b", null, "Hızlı ve kolay"), h("small", null, "Aradığınız araca kolay ulaşın"))),
      h("div", null, h("span", { className: "trust-icon" }, h(Headphones)), h("span", null, h("b", null, "7/24 destek"), h("small", null, "Her zaman yanınızdayız"))),
      h("div", null, h("span", { className: "trust-icon" }, h(Globe2)), h("span", null, h("b", null, "Türkiye ve Avrupa"), h("small", null, "Geniş ilan ağı")))
    ),
    h("section", { className: "wrap listings", id: "ilanlar" },
      h("div", { className: "section-head" }, h("div", null, h("span", { className: "eyebrow dark" }, "SİZİN İÇİN SEÇTİKLERİMİZ"), h("h2", null, "Öne çıkan ", h("em", null, "ilanlar")), h("p", null, "Özenle seçilmiş araç ilanlarını keşfedin.")), h("a", { className: "all-link", href: "#ilanlar" }, "Tüm ilanları gör ", h(ArrowRight, { size: 16 }))),
      h("div", { className: "listing-tools" }, h("span", null, `${filtered.length} ilan listeleniyor`), h("div", null, h("button", { className: "currency", onClick: () => setCurrency(currency === "TL" ? "EUR" : "TL") }, currency, " ", h(ChevronDown, { size: 14 })), h("button", { className: "filter", onClick: () => document.getElementById("arama")?.scrollIntoView({ behavior: "smooth" }) }, h(SlidersHorizontal, { size: 15 }), " Filtrele"))),
      h("div", { className: "listing-layout" },
        h("div", { className: "car-grid" }, filtered.map((car) => h("article", { className: "car-card", key: car.id },
          h("div", { className: "car-image" }, h("img", { src: car.image, alt: `${car.brand} ${car.model}` }), h("span", { className: "car-tag" }, car.tag || "İlan"), h("button", { className: `fav ${favorites.includes(car.id) ? "saved" : ""}`, onClick: () => toggleFav(car.id) }, h(Heart, { size: 18, fill: favorites.includes(car.id) ? "currentColor" : "none" }))),
          h("div", { className: "car-info" }, h("div", { className: "car-brand" }, car.brand), h("h3", null, car.model), h("div", { className: "specs" }, h("span", null, h(CalendarDays, { size: 14 }), car.year), h("span", null, h(Gauge, { size: 14 }), `${car.km} km`)), h("div", { className: "specs second" }, h("span", null, h(Fuel, { size: 14 }), car.fuel), h("span", null, h(MapPin, { size: 14 }), car.city)), h("div", { className: "car-foot" }, h("b", null, displayPrice(car.price)), h("span", null, car.gear)))
        ))),
        h("aside", { className: "seller-card", id: "kurumsal" }, h("div", { className: "seller-kicker" }, "MOTOMOTOTO'DA SATIŞA BAŞLAYIN"), h("h3", null, "Aracınızı kolayca ", h("em", null, "satın.")), h("p", null, "İlanınızı birkaç adımda yayınlayın, binlerce potansiyel alıcıya ulaşın."), h("button", { onClick: () => setShowPost(true), className: "seller-button" }, "Ücretsiz ilan ver ", h(ArrowRight, { size: 16 })), h("div", { className: "seller-art" }, h("img", { src: U + "1492144534655-ae79c964c9d7" + Q, alt: "Satış" })))
      )
    ),
    h("section", { className: "bottom-cta", id: "ilanver" }, h("div", { className: "wrap bottom-cta-inner" }, h("div", null, h("span", { className: "eyebrow" }, "MOTOMOTOTO KURUMSAL"), h("h2", null, "Aracınızı doğru alıcıyla", h("br"), h("em", null, "buluşturun.")), h("p", null, "Otomotiv profesyonelleri için güçlü dijital vitrin.")), h("button", { onClick: () => setShowPost(true), className: "sell" }, h(Plus, { size: 17 }), " Hemen ilan ver"))),
    h("footer", { id: "yardim" }, h("div", { className: "wrap footer-bottom" }, h("span", null, "© 2026 Motomototo. Tüm hakları saklıdır."), h("span", null, "Türkiye · TL / EUR"))),
    showAuth && h(AuthModal, { onClose: () => setShowAuth(false), onSuccess: setUser }),
    showPost && h(PostModal, { onClose: () => setShowPost(false), onAdded: (c: any) => setDbCars([c, ...dbCars]) })
  );
}


