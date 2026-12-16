"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Search, MapPin, ChevronDown, Heart, SlidersHorizontal, ShieldCheck,
  CarFront, Menu, ArrowRight, BadgeCheck, Gauge, CalendarDays, Fuel,
  Plus, Bike, Truck, Caravan, Tractor, Grid2X2, Headphones, Globe2,
  X, LogOut, User, CheckCircle2, Loader2
} from "lucide-react";

// Supabase Bağlantısı (Vercel Environment Variables üzerinden okunur)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

interface CarListing {
  id: number | string;
  brand: string;
  model: string;
  year: number;
  km: string;
  fuel: string;
  gear: string;
  city: string;
  price: string;
  image: string;
  tag: string;
  phone?: string;
}

// Veritabanı boşken veya başlangıç vitrini için örnek araçlar
const initialCars: CarListing[] = [
  { id: "sample-1", brand: "BMW", model: "M5 Competition", year: 2022, km: "34.500", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "6.450.000", image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=85", tag: "Öne çıkan" },
  { id: "sample-2", brand: "Mercedes-Benz", model: "AMG GT R", year: 2021, km: "18.200", fuel: "Benzin", gear: "Otomatik", city: "Ankara", price: "9.850.000", image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=85", tag: "Yeni ilan" },
  { id: "sample-3", brand: "Audi", model: "RS6 Avant Quattro", year: 2021, km: "41.000", fuel: "Benzin", gear: "Otomatik", city: "İzmir", price: "7.250.000", image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1000&q=85", tag: "Fiyatı düştü" },
  { id: "sample-4", brand: "Land Rover", model: "Range Rover Sport", year: 2022, km: "29.800", fuel: "Dizel", gear: "Otomatik", city: "Bursa", price: "5.950.000", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85", tag: "Kurumsal" },
  { id: "sample-5", brand: "Honda", model: "CR-V 1.5 VTEC", year: 2023, km: "15.400", fuel: "Benzin", gear: "Otomatik", city: "Antalya", price: "2.180.000", image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1000&q=85", tag: "Yeni ilan" },
  { id: "sample-6", brand: "Toyota", model: "Camry 2.5 Hybrid", year: 2023, km: "12.400", fuel: "Hibrit", gear: "Otomatik", city: "Konya", price: "2.490.000", image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85", tag: "Öne çıkan" },
];

const brands = ["Tüm markalar", "BMW", "Mercedes-Benz", "Audi", "Land Rover", "Honda", "Toyota", "Volkswagen", "Volvo", "Chevrolet"];
const cities = ["Tüm şehirler", "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya", "Adana", "Mersin"];

const categories = [
  { name: "Otomobil", detail: "12.450 ilan", icon: CarFront },
  { name: "Motosiklet", detail: "2.180 ilan", icon: Bike },
  { name: "Ticari araç", detail: "1.640 ilan", icon: Truck },
  { name: "Kamyon & çekici", detail: "860 ilan", icon: Truck },
  { name: "Karavan", detail: "420 ilan", icon: Caravan },
  { name: "Tarım traktörü", detail: "315 ilan", icon: Tractor },
  { name: "Diğer araçlar", detail: "750 ilan", icon: Grid2X2 },
];

export default function Home() {
  const [cars, setCars] = useState<CarListing[]>(initialCars);
  const [loadingCars, setLoadingCars] = useState(true);
  const [brand, setBrand] = useState("Tüm markalar");
  const [city, setCity] = useState("Tüm şehirler");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<(number | string)[]>([]);
  const [currency, setCurrency] = useState("TL");

  // Üyelik (Auth) State
  const [user, setUser] = useState<any>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("");

  // İlan Verme (Modal) State
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [postLoading, setPostLoading] = useState(false);
  const [postError, setPostError] = useState("");
  const [newCar, setNewCar] = useState({
    brand: "BMW",
    model: "",
    year: 2023,
    km: "",
    fuel: "Benzin",
    gear: "Otomatik",
    city: "İstanbul",
    price: "",
    image: "",
    phone: "",
  });

  // Supabase'den İlanları ve Kullanıcı Oturumunu Çek
  useEffect(() => {
    if (!supabase) {
      setLoadingCars(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    fetchListings();

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const fetchListings = async () => {
    if (!supabase) return;
    setLoadingCars(true);
    const { data, error } = await supabase
      .from("ilanlar")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      const formatted: CarListing[] = data.map((item: any) => ({
        id: item.id,
        brand: item.brand || item.marka || "Otomobil",
        model: item.model || "",
        year: Number(item.year || item.yil || 2023),
        km: String(item.km || "0"),
        fuel: item.fuel || item.yakit || "Benzin",
        gear: item.gear || item.vites || "Otomatik",
        city: item.city || item.sehir || "İstanbul",
        price: String(item.price || item.fiyat || "0"),
        image: item.image || item.resim || "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=85",
        tag: "Yeni ilan",
        phone: item.phone || item.telefon || "",
      }));
      setCars([...formatted, ...initialCars]);
    }
    setLoadingCars(false);
  };

  // Giriş / Kayıt İşlemi
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    setAuthMessage("");

    if (authMode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setAuthMessage(`Hata: ${error.message}`);
      } else {
        setAuthModalOpen(false);
        setEmail("");
        setPassword("");
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setAuthMessage(`Hata: ${error.message}`);
      } else {
        setAuthMessage("Kayıt başarılı! E-posta adresinizi onaylayın veya giriş yapın.");
      }
    }
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  // Yeni İlan Kaydetme İşlemi
  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setPostLoading(true);
    setPostError("");

    const cleanPrice = newCar.price.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    const cleanKm = newCar.km.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    const fallbackImage = "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=85";

    const payload = {
      brand: newCar.brand,
      model: newCar.model,
      year: Number(newCar.year),
      km: cleanKm || "0",
      fuel: newCar.fuel,
      gear: newCar.gear,
      city: newCar.city,
      price: cleanPrice || "1.000.000",
      image: newCar.image.trim() || fallbackImage,
      phone: newCar.phone,
      user_email: user?.email || "misafir@motomototo.com.tr",
    };

    const { error } = await supabase.from("ilanlar").insert([payload]);

    if (error) {
      setPostError(`İlan kaydedilemedi: ${error.message}`);
    } else {
      await fetchListings();
      setPostModalOpen(false);
      setNewCar({
        brand: "BMW",
        model: "",
        year: 2023,
        km: "",
        fuel: "Benzin",
        gear: "Otomatik",
        city: "İstanbul",
        price: "",
        image: "",
        phone: "",
      });
    }
    setPostLoading(false);
  };

  const filtered = useMemo(
    () =>
      cars.filter(
        (car) =>
          (brand === "Tüm markalar" || car.brand === brand) &&
          (city === "Tüm şehirler" || car.city === city) &&
          `${car.brand} ${car.model}`.toLowerCase().includes(query.toLowerCase())
      ),
    [cars, brand, city, query]
  );

  const toggleFav = (id: number | string) =>
    setFavorites((old) => (old.includes(id) ? old.filter((item) => item !== id) : [...old, id]));

  const displayPrice = (price: string) =>
    currency === "TL"
      ? `${price} ₺`
      : `€${Math.round(Number(price.replaceAll(".", "")) / 35).toLocaleString("tr-TR")}`;

  return (
    <main>
      <div className="topline">
        <div className="wrap topline-inner">
          <span>Türkiye ve Avrupa'da araç alım satımının yeni adresi</span>
          <div>
            <a href="#guven">Güvenli alışveriş</a>
            <a href="#yardim">Yardım merkezi</a>
            <span>
              <Globe2 size={13} /> TR <ChevronDown size={12} />
            </span>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="wrap nav">
          <a className="logo" href="#" aria-label="Motomototo ana sayfa">
            <span className="logo-mark">M</span>
            <span>
              MOTOMOTOTO<small>ARAÇ PAZARYERİ</small>
            </span>
          </a>
          <nav>

