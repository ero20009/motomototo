"use client";
import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "");
const h = React.createElement;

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
  const [form, setForm] = useState({ brand: "BMW", model: "", year: 2023, km: "", fuel: "Benzin", gear: "Otomatik", city: "İstanbul", price: "", phone: "", description: "" });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session?.user) { alert("İlan verebilmek için önce giriş yapmalısınız!"); return; }
    setLoading(true);
    let imageUrl = "";
    if (file) {
      const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const { error: upErr } = await supabase.storage.from("arac-resimleri").upload(fileName, file);
      if (upErr) { alert("Fotoğraf yüklenemedi: " + upErr.message); setLoading(false); return; }
      imageUrl = supabase.storage.from("arac-resimleri").getPublicUrl(fileName).data.publicUrl;
    }
    const { data, error } = await supabase.from("ilanlar").insert([{ ...form, image: imageUrl, tag: "Yeni ilan", user_id: sessionData.session.user.id }]).select();
    setLoading(false);
    if (error) alert("Hata: " + error.message);
    else { if (data?.[0]) onAdded(data[0]); onClose(); }
  };

  return h("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    h("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto" } },
      h("h3", { style: { marginBottom: 12 } }, "Yeni Araç İlanı Ver"),
      h("form", { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 8 } },
        h("input", { required: true, placeholder: "Marka (BMW, Audi...)", value: form.brand, onChange: (e: any) => setForm({ ...form, brand: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { required: true, placeholder: "Model (320i M Sport)", value: form.model, onChange: (e: any) => setForm({ ...form, model: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { type: "number", required: true, placeholder: "Yıl (2023)", value: form.year, onChange: (e: any) => setForm({ ...form, year: Number(e.target.value) }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { required: true, placeholder: "KM (45.000)", value: form.km, onChange: (e: any) => setForm({ ...form, km: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { required: true, placeholder: "Şehir (İstanbul)", value: form.city, onChange: (e: any) => setForm({ ...form, city: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { required: true, placeholder: "Fiyat TL (2.450.000)", value: form.price, onChange: (e: any) => setForm({ ...form, price: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { type: "tel", required: true, placeholder: "Telefon Numarası (05XX XXX XX XX)", value: form.phone, onChange: (e: any) => setForm({ ...form, phone: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("textarea", { rows: 3, required: true, placeholder: "Araç açıklaması, hasar/boya durumu, donanım...", value: form.description, onChange: (e: any) => setForm({ ...form, description: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8, fontFamily: "inherit" } }),
        h("label", { style: { fontSize: 13, color: "#444", marginTop: 4 } }, "Araç Fotoğrafı Seç:"),
        h("input", { type: "file", accept: "image/*", required: true, onChange: (e: any) => setFile(e.target.files?.[0] || null), style: { padding: 6, border: "1px solid #ddd", borderRadius: 8 } }),
        h("button", { type: "submit", disabled: loading, className: "sell", style: { justifyContent: "center", padding: 10, marginTop: 4 } }, loading ? "Yükleniyor..." : "İlanı Yayınla")
      ),
      h("button", { onClick: onClose, style: { marginTop: 10, background: "none", border: "none", color: "#666", cursor: "pointer" } }, "İptal")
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

  return h("div", { style: { position: "fixed", inset: 0, background: "#f1f5f9", zIndex: 1000, overflowY: "auto" } },
    h("div", { style: { background: "#0f172a", color: "#fff", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 10 } },
      h("button", { onClick: onClose, style: { background: "#1e293b", color: "#fff", border: "1px solid #334155", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontWeight: "bold" } }, "← İlanlara Dön"),
      h("span", { style: { fontWeight: "bold", letterSpacing: 1 } }, "MOTOMOTOTO İLAN DETAYI"),
      isOwner ? h("button", { onClick: remove, style: { background: "#dc2626", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 8, cursor: "pointer" } }, "İlanı Sil") : h("div", { style: { width: 80 } })
    ),
    h("div", { style: { maxWidth: 1140, margin: "28px auto", padding: "0 20px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 28 } },
      h("div", { style: { background: "#fff", borderRadius: 16, padding: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.06)" } },
        h("img", { src: car.image, alt: car.model, style: { width: "100%", height: 460, objectFit: "cover", borderRadius: 12 } }),
        h("div", { style: { marginTop: 20, padding: 16, background: "#f8fafc", borderRadius: 12 } },
          h("h3", { style: { marginBottom: 8, fontSize: 18 } }, "Araç Açıklaması"),
          h("p", { style: { color: "#475569", lineHeight: 1.6, fontSize: 15, whiteSpace: "pre-line" } }, car.description || `${car.year} model ${car.brand} ${car.model} aracımız ${car.city} lokasyonunda satışa sunulmuştur.`)
        )
      ),
      h("div", { style: { background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 4px 20px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column", justifyContent: "space-between" } },
        h("div", null,
          h("span", { style: { background: "#dbeafe", color: "#1d4ed8", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: "bold" } }, car.tag || "Onaylı İlan"),
          h("h1", { style: { fontSize: 28, marginTop: 12, marginBottom: 4 } }, `${car.brand} ${car.model}`),
          h("div", { style: { fontSize: 30, fontWeight: "bold", color: "#1d4ed8", marginBottom: 24 } }, `${car.price} ₺`),
          h("div", { style: { display: "flex", flexDirection: "column", gap: 12, borderTop: "1px solid #e2e8f0", paddingTop: 16, fontSize: 15 } },
            h("div", { style: { display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #f1f5f9" } }, h("span", { style: { color: "#64748b" } }, "Marka"), h("b", null, car.brand)),
            h("div", { style: { display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #f1f5f9" } }, h("span", { style: { color: "#64748b" } }, "Model"), h("b", null, car.model)),
            h("div", { style: { display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #f1f5f9" } }, h("span", { style: { color: "#64748b" } }, "Yıl / KM"), h("b", null, `${car.year} · ${car.km} km`)),
            h("div", { style: { display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #f1f5f9" } }, h("span", { style: { color: "#64748b" } }, "Yakıt / Vites"), h("b", null, `${car.fuel} · ${car.gear}`)),
            h("div", { style: { display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #f1f5f9" } }, h("span", { style: { color: "#64748b" } }, "Konum"), h("b", null, car.city)),
            h("div", { style: { display: "flex", justifyContent: "space-between", paddingBottom: 8 } }, h("span", { style: { color: "#64748b" } }, "Satıcı Telefon"), h("b", { style: { color: "#059669" } }, car.phone || "Belirtilmemiş"))
          )
        ),
        h("div", { style: { marginTop: 24, display: "flex", flexDirection: "column", gap: 10 } },
          car.phone && h("a", { href: `tel:${car.phone}`, className: "sell", style: { justifyContent: "center", padding: 14, fontSize: 16, textDecoration: "none" } }, `Hemen Ara: ${car.phone}`),
          h("button", { onClick: onClose, style: { padding: 12, background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer", fontWeight: "bold" } }, "Listeye Geri Dön")
        )
      )
    )
  );
}
