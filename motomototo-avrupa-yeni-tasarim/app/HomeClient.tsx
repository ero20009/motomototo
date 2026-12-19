"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  Building2,
  X,
  CheckCircle2,
  LogOut,
  User,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export interface ListingItem {
  id: string;
  user_id?: string;
  category: string;
  brand: string;
  model: string;
  year: number;
  km: string;
  unit: string;
  fuel: string;
  gear: string;
  city: string;
  price: string;
  image: string;
  isFeatured?: boolean;
  isCorporateVerified?: boolean;
  orgName?: string | null;
  orgSlug?: string | null;
}

const CATEGORIES = [
  { name: "Tümü", icon: Grid2X2 },
  { name: "Otomobil", icon: CarFront },
  { name: "SUV & 4x4", icon: CarFront },
  { name: "Motosiklet", icon: Bike },
  { name: "Ticari araç", icon: Truck },
  { name: "Karavan", icon: Caravan },
  { name: "Tarım traktörü", icon: Tractor },
];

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
      } else {
        setMsg("Doğrulama bağlantısı e-posta adresinize gönderildi.");
      }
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <h3 style={{ fontSize: "20px", fontWeight: 800, margin: 0 }}>
            {isReg ? "Ücretsiz Üye Ol" : "Motomototo Giriş"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer" }}
          >
            <X size={20} />
          </button>
        </div>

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
                type="text"
                placeholder="Ad Soyad"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={{
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #334155",
                  background: "#1e293b",
                  color: "#fff",
                  fontSize: "14px",
                }}
              />
              <input
                type="tel"
                placeholder="Telefon (05XX...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #334155",
                  background: "#1e293b",
                  color: "#fff",
                  fontSize: "14px",
                }}
              />
            </>
          )}
          <input
            type="email"
            placeholder="E-posta adresiniz"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid #334155",
              background: "#1e293b",
              color: "#fff",
              fontSize: "14px",
            }}
          />
          <input
            type="password"
            placeholder="Şifreniz"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid #334155",
              background: "#1e293b",
              color: "#fff",
              fontSize: "14px",
            }}
          />
          <button
            type="submit"
            disabled={busy}
            style={{
              marginTop: "6px",
              padding: "11px",
              borderRadius: "8px",
              border: "none",
              background: "#ef4444",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {busy ? "İşleniyor..." : isReg ? "Kayıt Ol" : "Giriş Yap"}
          </button>
        </form>

        <div style={{ marginTop: "14px", textAlign: "center", fontSize: "13px", color: "#94a3b8" }}>
          {isReg ? "Zaten hesabınız var mı?" : "Hesabınız yok mu?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsReg(!isReg);
              setMsg("");
            }}
            style={{
              background: "none",
              border: "none",
              color: "#38bdf8",
              fontWeight: 700,
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            {isReg ? "Giriş Yap" : "Ücretsiz Üye Ol"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HomeClient({
  initialListings = [],
}: {
  initialListings?: ListingItem[];
}) {
  const [user, setUser] = useState<any>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) setUser(data.user);
    });
    try {
      const saved = localStorage.getItem("motomototo_favs");
      if (saved) setFavorites(JSON.parse(saved));
    } catch {}
  }, []);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("motomototo_favs", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const cities = useMemo(() => {
    const set = new Set<string>();
    initialListings.forEach((item) => {
      if (item.city) set.add(item.city);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "tr"));
  }, [initialListings]);

  const filteredListings = useMemo(() => {
    return initialListings.filter((item) => {
      if (onlyFavorites && !favorites.includes(item.id)) return false;
      if (selectedCategory !== "Tümü" && item.category !== selectedCategory) return false;
      if (selectedCity && item.city !== selectedCity) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const text = `${item.brand} ${item.model} ${item.city} ${item.year} ${item.fuel}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [initialListings, selectedCategory, selectedCity, searchQuery, onlyFavorites, favorites]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0b1120", color: "#f8fafc", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* Üst Bilgi Bandı */}
      <div style={{ background: "#060913", borderBottom: "1px solid #1e293b", fontSize: "12px", color: "#94a3b8" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <span>Türkiye’nin yeni nesil araç ilan platformu</span>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>

 

    

