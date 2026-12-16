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
      else setMsg("Kayıt başarılı! Şimdi giriş yapabilirsiniz.");
    }
  };

  return React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    React.createElement("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 380 } },
      React.createElement("h3", { style: { marginBottom: 8 } }, mode === "login" ? "Üye Girişi" : "Yeni Üyelik"),
      React.createElement("p", { style: { fontSize: 13, color: "#666", marginBottom: 12 } }, "İlan vermek için üye girişi yapmanız gerekir."),
      React.createElement("form", { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 10 } },
        React.createElement("input", { type: "email", required: true, placeholder: "E-posta", value: email, onChange: (e: any) => setEmail(e.target.value), style: { padding: 10, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("input", { type: "password", required: true, placeholder: "Şifre (en az 6 karakter)", value: password, onChange: (e: any) => setPassword(e.target.value), style: { padding: 10, border: "1px solid #ddd", borderRadius: 8 } }),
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
  const [form, setForm] = useState({ brand: "BMW", model: "", year: 2023, km: "", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "" });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session?.user) {
      alert("İlan verebilmek için önce sağ üstten giriş yapmalı veya üye olmalısınız!");
      return;
    }

    setLoading(true);
    let imageUrl = "";

    if (file) {
      const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const { error: uploadError } = await supabase.storage.from("arac-resimleri").upload(fileName, file);
      if (uploadError) {
        alert("Fotoğraf yüklenemedi: " + uploadError.message);
        setLoading(false);
        return;
      }
      const { data: urlData } = supabase.storage.from("arac-resimleri").getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    const { data, error } = await supabase
      .from("ilanlar")
      .insert([{ ...form, image: imageUrl, tag: "Yeni ilan", user_id: sessionData.session.user.id }])
      .select();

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
        React.createElement("label", { style: { fontSize: 13, color: "#444", marginTop: 4 } }, "Araç Fotoğrafı Seç:"),
        React.createElement("input", { type: "file", accept: "image/*", required: true, onChange: (e: any) => setFile(e.target.files?.[0] || null), style: { padding: 6, border: "1px solid #ddd", borderRadius: 8 } }),
        React.createElement("button", { type: "submit", disabled: loading, className: "sell", style: { justifyContent: "center", padding: 10, marginTop: 4 } }, loading ? "Yükleniyor..." : "İlanı Yayınla")
      ),
      React.createElement("button", { onClick: onClose, style: { marginTop: 10, background: "none", border: "none", color: "#666", cursor: "pointer" } }, "İptal")
    )
  );
}
export function DetailModal({ car, onClose, user, onDelete }: { car: any; onClose: () => void; user: any; onDelete: (id: any) => void }) {
  const isOwner = user && car.user_id && user.id === car.user_id;

  const remove = async () => {
    if (!confirm("Bu ilanı silmek istediğinize emin misiniz?")) return;
    const { error } = await supabase.from("ilanlar").delete().eq("id", car.id);
    if (error) alert("Silinemedi: " + error.message);
    else { onDelete(car.id); onClose(); }
  };

  return React.createElement("div", { onClick: onClose, style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    React.createElement("div", { onClick: (e: any) => e.stopPropagation(), style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 540, maxHeight: "90vh", overflowY: "auto" } },
      React.createElement("img", { src: car.image, alt: car.model, style: { width: "100%", height: 260, objectFit: "cover", borderRadius: 12, marginBottom: 16 } }),
      React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 } },
        React.createElement("h2", { style: { fontSize: 22 } }, `${car.brand} ${car.model}`),
        React.createElement("b", { style: { fontSize: 20, color: "#1d4ed8" } }, `${car.price} ₺`)
      ),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, background: "#f8fafc", padding: 14, borderRadius: 10, fontSize: 14, marginBottom: 16 } },
        React.createElement("div", null, "Yıl: ", React.createElement("b", null, car.year)),
        React.createElement("div", null, "Kilometre: ", React.createElement("b", null, `${car.km} km`)),
        React.createElement("div", null, "Yakıt: ", React.createElement("b", null, car.fuel)),
        React.createElement("div", null, "Vites: ", React.createElement("b", null, car.gear)),
        React.createElement("div", null, "Şehir: ", React.createElement("b", null, car.city)),
        React.createElement("div", null, "Durum: ", React.createElement("b", null, car.tag || "Yayında"))
      ),
      React.createElement("div", { style: { display: "flex", gap: 10, justifyContent: "flex-end" } },
        isOwner && React.createElement("button", { onClick: remove, style: { padding: "10px 16px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" } }, "İlanı Sil"),
        React.createElement("button", { onClick: onClose, className: "sell", style: { padding: "10px 20px" } }, "Kapat")
      )
    )
  );
}

export function DetailModal({ car, onClose, user, onDelete }: { car: any; onClose: () => void; user: any; onDelete: (id: any) => void }) {
  const isOwner = user && car.user_id && user.id === car.user_id;

  const remove = async () => {
    if (!confirm("Bu ilanı silmek istediğinize emin misiniz?")) return;
    const { error } = await supabase.from("ilanlar").delete().eq("id", car.id);
    if (error) alert("Silinemedi: " + error.message);
    else { onDelete(car.id); onClose(); }
  };

  return React.createElement("div", { onClick: onClose, style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    React.createElement("div", { onClick: (e: any) => e.stopPropagation(), style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 540, maxHeight: "90vh", overflowY: "auto" } },
      React.createElement("img", { src: car.image, alt: car.model, style: { width: "100%", height: 260, objectFit: "cover", borderRadius: 12, marginBottom: 16 } }),
      React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 } },
        React.createElement("h2", { style: { fontSize: 22 } }, `${car.brand} ${car.model}`),
        React.createElement("b", { style: { fontSize: 20, color: "#1d4ed8" } }, `${car.price} ₺`)
      ),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, background: "#f8fafc", padding: 14, borderRadius: 10, fontSize: 14, marginBottom: 16 } },
        React.createElement("div", null, "Yıl: ", React.createElement("b", null, car.year)),
        React.createElement("div", null, "Kilometre: ", React.createElement("b", null, `${car.km} km`)),
        React.createElement("div", null, "Yakıt: ", React.createElement("b", null, car.fuel)),
        React.createElement("div", null, "Vites: ", React.createElement("b", null, car.gear)),
        React.createElement("div", null, "Şehir: ", React.createElement("b", null, car.city)),
        React.createElement("div", null, "Durum: ", React.createElement("b", null, car.tag || "Yayında"))
      ),
      React.createElement("div", { style: { display: "flex", gap: 10, justifyContent: "flex-end" } },
        isOwner && React.createElement("button", { onClick: remove, style: { padding: "10px 16px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" } }, "İlanı Sil"),
        React.createElement("button", { onClick: onClose, className: "sell", style: { padding: "10px 20px" } }, "Kapat")
      )
    )
  );
}
