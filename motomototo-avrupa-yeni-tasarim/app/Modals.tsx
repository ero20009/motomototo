"use client";
import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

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
      else setMsg("Kayıt başarılı! E-postanızı onaylayın veya giriş yapın.");
    }
  };

  return React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    React.createElement("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 380 } },
      React.createElement("h3", { style: { marginBottom: 12 } }, mode === "login" ? "Giriş Yap" : "Üye Ol"),
      React.createElement("form", { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 10 } },
        React.createElement("input", { type: "email", required: true, placeholder: "E-posta", value: email, onChange: (e: any) => setEmail(e.target.value), style: { padding: 10, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("input", { type: "password", required: true, placeholder: "Şifre", value: password, onChange: (e: any) => setPassword(e.target.value), style: { padding: 10, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("button", { type: "submit", className: "sell", style: { justifyContent: "center", padding: 10 } }, mode === "login" ? "Giriş Yap" : "Kayıt Ol")
      ),
      msg && React.createElement("p", { style: { marginTop: 8, fontSize: 13, color: "#d97706" } }, msg),
      React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 12 } },
        React.createElement("button", { onClick: () => setMode(mode === "login" ? "register" : "login"), style: { background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontSize: 13 } }, mode === "login" ? "Hesabın yok mu? Üye ol" : "Giriş yap"),
        React.createElement("button", { onClick: onClose, style: { background: "none", border: "none", color: "#666", cursor: "pointer" } }, "Kapat")
      )
    )
  );
}

export function PostModal({ onClose, onAdded }: { onClose: () => void; onAdded: (car: any) => void }) {
  const [form, setForm] = useState({ brand: "BMW", model: "", year: 2023, km: "", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "", image: "https://unsplash.com" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.from("ilanlar").insert([{ ...form, tag: "Yeni ilan" }]).select();
    setLoading(false);
    if (error) alert("Hata: " + error.message);
    else { if (data?.[0]) onAdded(data[0]); onClose(); }
  };

  return React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    React.createElement("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 420 } },
      React.createElement("h3", { style: { marginBottom: 12 } }, "Yeni Araç İlanı Ver"),
      React.createElement("form", { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 8 } },
        React.createElement("input", { required: true, placeholder: "Marka (BMW, Audi...)", value: form.brand, onChange: (e: any) => setForm({ ...form, brand: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("input", { required: true, placeholder: "Model (320i M Sport)", value: form.model, onChange: (e: any) => setForm({ ...form, model: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("input", { type: "number", required: true, placeholder: "Yıl (2023)", value: form.year, onChange: (e: any) => setForm({ ...form, year: Number(e.target.value) }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("input", { required: true, placeholder: "KM (45.000)", value: form.km, onChange: (e: any) => setForm({ ...form, km: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("input", { required: true, placeholder: "Şehir (İstanbul)", value: form.city, onChange: (e: any) => setForm({ ...form, city: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("input", { required: true, placeholder: "Fiyat TL (2.450.000)", value: form.price, onChange: (e: any) => setForm({ ...form, price: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("button", { type: "submit", disabled: loading, className: "sell", style: { justifyContent: "center", padding: 10, marginTop: 4 } }, loading ? "Kaydediliyor..." : "İlanı Yayınla")
      ),
      React.createElement("button", { onClick: onClose, style: { marginTop: 10, background: "none", border: "none", color: "#666", cursor: "pointer" } }, "İptal")
    )
  );
}
