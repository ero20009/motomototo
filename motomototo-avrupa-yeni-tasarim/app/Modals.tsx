"use client";
import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  X, Mail, Lock, User, Phone, ShieldCheck, KeyRound,
  MapPin, CalendarDays, Gauge, Fuel, Trash2, LogOut, ExternalLink
} from "lucide-react";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

/* ============================================================================
   1. GİRİŞ YAP / KAYIT OL / 6 HANELİ KOD DOĞRULAMA MODALI (AuthModal)
============================================================================ */
export function AuthModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (user: any) => void }) {
  const [mode, setMode] = useState<"login" | "register" | "otp">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage({ type: "err", text: "Giriş başarısız: " + error.message });
    } else if (data.user) {
      onSuccess(data.user);
      onClose();
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone: phone },
      },
    });

    if (error) {
      setMessage({ type: "err", text: error.message });
    } else if (data.session && data.user) {
      onSuccess(data.user);
      onClose();
    } else {
      setMessage({
        type: "ok",
        text: "6 haneli doğrulama kodu e-posta adresinize gönderildi. Lütfen kontrol edin.",
      });
      setMode("otp");
    }
    setLoading(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otpCode.trim(),
      type: "signup",
    });

    if (error) {
      setMessage({ type: "err", text: "Kod hatalı veya süresi dolmuş: " + error.message });
    } else if (data.user) {
      onSuccess(data.user);
      onClose();
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative text-slate-100 shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase mb-1">
          <ShieldCheck size={16} /> Güvenli Hesap Doğrulama
        </div>
        <h2 className="text-2xl font-extrabold mb-1">
          {mode === "login" && "Motomototo'ya Giriş Yap"}
          {mode === "register" && "Ücretsiz Hesap Oluştur"}
          {mode === "otp" && "E-posta Kodunu Doğrula"}
        </h2>
        <p className="text-xs text-slate-400 mb-5">
          {mode === "login" && "Bireysel (1 ücretsiz ilan) veya kurumsal galeri hesabınıza erişin."}
          {mode === "register" && "Hemen üye olun, Türkiye ve Avrupa pazarına araç ilanı verin."}
          {mode === "otp" && `${email} adresine gönderilen 6 haneli kodu girin.`}
        </p>

        {message && (
          <div className={`mb-4 p-3 rounded-xl text-xs border ${message.type === "ok" ? "bg-emerald-950/60 border-emerald-700 text-emerald-300" : "bg-red-950/60 border-red-700 text-red-300"}`}>
            {message.text}
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input type="email" required placeholder="E-posta adresiniz" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input type="password" required placeholder="Şifreniz" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition">
              {loading ? "Giriş Yapılıyor..." : "Giriş Yap"}
            </button>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input type="text" required placeholder="Adınız Soyadınız" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
            </div>
            <div className="relative">
              <Phone size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input type="tel" required placeholder="Telefon (+90 5XX XXX XX XX)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
            </div>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input type="email" required placeholder="E-posta adresiniz" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input type="password" required minLength={6} placeholder="Şifre (en az 6 karakter)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm transition">
              {loading ? "Hesap Oluşturuluyor..." : "Kayıt Ol ve Doğrula"}
            </button>
          </form>
        )}

        {mode === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-3.5">
            <div className="relative">
              <KeyRound size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input type="text" required maxLength={6} placeholder="6 Haneli Doğrulama Kodu" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-800 text-center tracking-widest font-bold text-base" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition">
              {loading ? "Doğrulanıyor..." : "Kodu Onayla ve Giriş Yap"}
            </button>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
          {mode === "login" ? (
            <>Henüz hesabınız yok mu? <button onClick={() => setMode("register")} className="text-blue-400 font-semibold hover:underline">Hemen Kayıt Olun</button></>
          ) : (
            <>Zaten hesabınız var mı? <button onClick={() => setMode("login")} className="text-blue-400 font-semibold hover:underline">Giriş Yapın</button></>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. HIZLI İLAN YÖNLENDİRME MODALI (PostModal)
============================================================================ */
export function PostModal({ onClose }: { onClose: () => void; onAdded?: (c: any) => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative text-slate-100 text-center">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X size={20} /></button>
        <h3 className="text-xl font-bold mb-2">Yeni Araç İlanı Oluştur</h3>
        <p className="text-xs text-slate-400 mb-6">
          Fotoğraflarınızı otomatik WebP + CDN optimizasyonuyla yüklemek için ilan formuna geçin.
        </p>
        <Link href="/ilan-ver" onClick={onClose} className="block w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm">
          İlan Verme Sayfasına Git →
        </Link>
      </div>
    </div>
  );
}

/* ============================================================================
   3. ARAÇ HIZLI ÖNİZLEME & DETAY MODALI (DetailModal)
============================================================================ */
export function DetailModal({ car, onClose }: { car: any; onClose: () => void }) {
  if (!car) return null;
  const priceNumber = Number(String(car.price).replaceAll(".", "").replaceAll(",", ""));

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden text-slate-100 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative aspect-[16/10] bg-slate-950">
          <img src={car.image} alt={`${car.brand} ${car.model}`} className="w-full h-full object-cover" />
          <button onClick={onClose} className="absolute top-3 right-3 bg-black/70 text-white p-2 rounded-full hover:bg-black">
            <X size={18} />
          </button>
          {car.isCorporateVerified && (
            <span className="absolute top-3 left-3 bg-emerald-600 text-white text-xs font-semibold px-3 py-1 rounded-lg">
              ✓ Onaylı Kurumsal Galeri
            </span>
          )}
        </div>

        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-xs text-slate-400">{car.category} · {car.brand}</span>
              <h2 className="text-2xl font-extrabold text-white">{car.year} {car.brand} {car.model}</h2>
            </div>
            <div className="text-2xl font-black text-blue-400">
              {priceNumber ? `${priceNumber.toLocaleString("tr-TR")} ₺` : `${car.price} ₺`}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-6">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center gap-2"><CalendarDays size={15} className="text-blue-400" /> {car.year} Model</div>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center gap-2"><Gauge size={15} className="text-blue-400" /> {car.km} km</div>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center gap-2"><Fuel size={15} className="text-blue-400" /> {car.fuel}</div>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center gap-2"><MapPin size={15} className="text-blue-400" /> {car.city}</div>
          </div>

          <div className="flex flex-wrap gap-3">
            {typeof car.id === "string" && (
              <Link href={`/ilan/${car.id}`} onClick={onClose} className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm text-center flex items-center justify-center gap-2">
                Tam İlan Sayfası & Galeri <ExternalLink size={15} />
              </Link>
            )}
            {car.orgSlug && (
              <Link href={`/galeri/${car.orgSlug}`} onClick={onClose} className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-sm text-center">
                Mağaza Vitrini ({car.orgName})
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. KULLANICI PROFİLİ & İLANLARIM MODALI (ProfileModal)
============================================================================ */
export function ProfileModal({
  user,
  cars,
  onClose,
  onDelete,
  onLogout,
}: {
  user: any;
  cars: any[];
  onClose: () => void;
  onDelete: (id: any) => void;
  onLogout: () => void;
}) {
  const myCars = cars.filter((c) => c.user_id === user.id);

  const handleDeleteListing = async (id: any) => {
    await supabase.from("listings").delete().eq("id", id);
    onDelete(id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 relative text-slate-100 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X size={20} /></button>

        <h2 className="text-xl font-extrabold mb-1">Hesabım & İlanlarım</h2>
        <p className="text-xs text-slate-400 mb-5">{user.email} · Bireysel Kota: {myCars.length} / 1 İlan</p>

        <div className="space-y-2.5 max-h-64 overflow-y-auto mb-6">
          {myCars.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6 bg-slate-950/60 rounded-xl border border-slate-800">
              Henüz aktif bir ilanınız bulunmuyor.
            </p>
          ) : (
            myCars.map((c) => (
              <div key={c.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                <div>
                  <strong className="text-sm block">{c.year} {c.brand} {c.model}</strong>
                  <span className="text-xs text-slate-400">{Number(c.price).toLocaleString("tr-TR")} ₺ · {c.city}</span>
                </div>
                <button onClick={() => handleDeleteListing(c.id)} className="p-2 text-red-400 hover:bg-red-950/60 rounded-lg" title="İlanı Sil">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-800">
          <Link href="/kurumsal-basvuru" onClick={onClose} className="flex-1 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-center rounded-xl text-xs font-semibold">
            Kurumsal Hesaba Geç
          </Link>
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="py-2.5 px-4 bg-red-950/60 hover:bg-red-900/60 text-red-300 rounded-xl text-xs font-semibold flex items-center gap-1.5"
          >
            <LogOut size={14} /> Çıkış Yap
          </button>
        </div>
      </div>
    </div>
  );
}
