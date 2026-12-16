"use client";
import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "");
const h = React.createElement;
const CATEGORIES = ["Otomobil", "Motosiklet", "Ticari araç", "Kamyon & çekici", "Karavan", "Tarım traktörü", "Diğer araçlar"];

export function AuthModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (user: any) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("İşlem yapılıyor...");
    if (mode === "login") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg("Hata: " + error.message);
      else { onSuccess(data.user); onClose(); }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMsg("Hata: " + error.message);
      else setMsg("Kayıt başarılı! Şimdi giriş yapabilirsiniz.");
    }
  };

  return h("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    h("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 380 } },
      h("h3", { style: { marginBottom: 8 } }, mode === "login" ? "Üye Girişi" : "Yeni Üyelik"),
      h("p", { style: { fontSize: 13, color: "#666", marginBottom: 12 } }, "İlan vermek için üye girişi yapmanız gerekir."),
      h("form", { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 10 } },
        h("input", { type: "email", required: true, placeholder: "E-posta", value: email, onChange: (e: any) => setEmail(e.target.value), style: { padding: 10, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { type: "password", required: true, placeholder: "Şifre (en az 6 karakter)", value: password, onChange: (e: any) => setPassword(e.target.value), style: { padding: 10, border: "1px solid #ddd", borderRadius: 8 } }),
        h("button", { type: "submit", className: "sell", style: { justifyContent: "center", padding: 10 } }, mode === "login" ? "Giriş Yap" : "Kayıt Ol")
      ),
      msg && h("p", { style: { marginTop: 8, fontSize: 13, color: "#d97706" } }, msg),
      h("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 12 } },
        h("button", { onClick: () => setMode(mode === "login" ? "register" : "login"), style: { background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontSize: 13 } }, mode === "login" ? "Hesabın yok mu? Üye ol" : "Giriş yap"),
        h("button", { onClick: onClose, style: { background: "none", border: "none", color: "#666", cursor: "pointer" } }, "Kapat")
      )
    )
  );
}

export function PostModal({ onClose, onAdded }: { onClose: () => void; onAdded: (car: any) => void }) {
  const [form, setForm] = useState({ category: "Otomobil", brand: "", model: "", year: 2023, km: "", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "", phone: "", description: "" });
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session?.user) { alert("İlan verebilmek için önce giriş yapmalısınız!"); return; }
    setLoading(true);
    const urls: string[] = [];
    for (const file of files) {
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const { error: upErr } = await supabase.storage.from("arac-resimleri").upload(fileName, file);
      if (upErr) { alert("Fotoğraf yüklenemedi: " + upErr.message); setLoading(false); return; }
      urls.push(supabase.storage.from("arac-resimleri").getPublicUrl(fileName).data.publicUrl);
    }
    const { data, error } = await supabase.from("ilanlar").insert([{ ...form, image: urls[0] || "", images: urls, tag: "Yeni ilan", user_id: sessionData.session.user.id }]).select();
    setLoading(false);
    if (error) alert("Hata: " + error.message);
    else { if (data?.[0]) onAdded(data[0]); onClose(); }
  };

  return h("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    h("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto" } },
      h("h3", { style: { marginBottom: 12 } }, "Yeni Araç İlanı Ver"),
      h("form", { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 8 } },
        h("select", { value: form.category, onChange: (e: any) => setForm({ ...form, category: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8, fontWeight: "bold" } }, CATEGORIES.map((c) => h("option", { key: c, value: c }, c))),
        h("input", { required: true, placeholder: "Marka (BMW, Yamaha, Ford, John Deere...)", value: form.brand, onChange: (e: any) => setForm({ ...form, brand: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { required: true, placeholder: "Seri / Model (320i, MT-07, Transit...)", value: form.model, onChange: (e: any) => setForm({ ...form, model: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { type: "number", required: true, placeholder: "Yıl (2023)", value: form.year, onChange: (e: any) => setForm({ ...form, year: Number(e.target.value) }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { required: true, placeholder: "KM / Çalışma Saati (45.000)", value: form.km, onChange: (e: any) => setForm({ ...form, km: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("select", { value: form.fuel, onChange: (e: any) => setForm({ ...form, fuel: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }, ["Benzin", "Dizel", "Hibrit", "Elektrik", "LPG"].map((f) => h("option", { key: f, value: f }, f))),
        h("select", { value: form.gear, onChange: (e: any) => setForm({ ...form, gear: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }, ["Otomatik", "Manuel", "Yarı Otomatik"].map((g) => h("option", { key: g, value: g }, g))),
        h("input", { required: true, placeholder: "Şehir (İstanbul)", value: form.city, onChange: (e: any) => setForm({ ...form, city: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { required: true, placeholder: "Fiyat TL (2.450.000)", value: form.price, onChange: (e: any) => setForm({ ...form, price: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { type: "tel", required: true, placeholder: "Telefon Numarası (05XX XXX XX XX)", value: form.phone, onChange: (e: any) => setForm({ ...form, phone: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("textarea", { rows: 3, required: true, placeholder: "Araç açıklaması, hasar/boya durumu, donanım...", value: form.description, onChange: (e: any) => setForm({ ...form, description: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8, fontFamily: "inherit" } }),
        h("label", { style: { fontSize: 13, color: "#444", marginTop: 4 } }, "Araç Fotoğrafları Seç (Çoklu seçim):"),
        h("input", { type: "file", accept: "image/*", multiple: true, required: true, onChange: (e: any) => setFiles(Array.from(e.target.files || [])), style: { padding: 6, border: "1px solid #ddd", borderRadius: 8 } }),
        h("button", { type: "submit", disabled: loading, className: "sell", style: { justifyContent: "center", padding: 10, marginTop: 4 } }, loading ? "Yükleniyor..." : "İlanı Yayınla")
      ),
      h("button", { onClick: onClose, style: { marginTop: 10, background: "none", border: "none", color: "#666", cursor: "pointer" } }, "İptal")
    )
  );
}

export function DetailModal({ car, onClose, user, onDelete }: { car: any; onClose: () => void; user: any; onDelete: (id: any) => void }) {
  const photos: string[] = Array.isArray(car.images) && car.images.length > 0 ? car.images : [car.image];
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const isOwner = user && car.user_id && user.id === car.user_id;
  const prev = (e?: any) => { e?.stopPropagation(); setIdx((i) => (i === 0 ? photos.length - 1 : i - 1)); };
  const next = (e?: any) => { e?.stopPropagation(); setIdx((i) => (i === photos.length - 1 ? 0 : i + 1)); };

  const remove = async () => {
    if (!confirm("Bu ilanı silmek istediğinize emin misiniz?")) return;
    const { error } = await supabase.from("ilanlar").delete().eq("id", car.id);
    if (error) alert("Silinemedi: " + error.message);
    else { onDelete(car.id); onClose(); }
  };

  return h("div", { style: { position: "fixed", inset: 0, background: "#f3f4f6", zIndex: 1000, overflowY: "auto", color: "#111827" } },
    zoom && h("div", { onClick: () => setZoom(false), style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 } },
      h("button", { onClick: () => setZoom(false), style: { position: "fixed", top: 20, right: 24, background: "#fff", color: "#000", border: "none", padding: "10px 18px", borderRadius: 8, fontWeight: "bold", cursor: "pointer" } }, "✕ Kapat"),
