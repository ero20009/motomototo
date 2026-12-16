"use client";
import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "");
const h = React.createElement;
const CATEGORIES = ["Otomobil", "Motosiklet", "Ticari araç", "Kamyon & çekici", "Karavan", "Tarım traktörü", "Diğer araçlar"];
const MAX_ADS = 3;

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
      h("p", { style: { fontSize: 13, color: "#666", marginBottom: 12 } }, `İlan vermek için giriş yapın. Her üye en fazla ${MAX_ADS} aktif ilan yayınlayabilir.`),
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

export function ProfileModal({ user, cars, onClose, onDelete, onLogout }: { user: any; cars: any[]; onClose: () => void; onDelete: (id: any) => void; onLogout: () => void }) {
  const myCars = cars.filter((c) => c.user_id === user?.id);

  const remove = async (id: any) => {
    if (!confirm("Bu ilanı kalıcı olarak silmek istediğinize emin misiniz?")) return;
    const { error } = await supabase.from("ilanlar").delete().eq("id", id);
    if (error) alert("Silinemedi: " + error.message);
    else onDelete(id);
  };

  return h("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    h("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto" } },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e5e7eb", paddingBottom: 12, marginBottom: 14 } },
        h("div", null,
          h("h3", { style: { margin: 0, fontSize: 18 } }, "Üye Profilim"),
          h("span", { style: { fontSize: 12, color: "#64748b" } }, user?.email)
        ),
        h("span", { style: { background: myCars.length >= MAX_ADS ? "#fee2e2" : "#dbeafe", color: myCars.length >= MAX_ADS ? "#dc2626" : "#1d4ed8", padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: "bold" } },
          `İlan Hakkı: ${myCars.length} / ${MAX_ADS}`
        )
      ),
      myCars.length === 0
        ? h("p", { style: { textAlign: "center", color: "#64748b", padding: "24px 0", fontSize: 13 } }, "Henüz yayınlanmış aktif ilanınız bulunmuyor.")
        : h("div", { style: { display: "flex", flexDirection: "column", gap: 10 } },
            myCars.map((c) => h("div", { key: c.id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: 10, border: "1px solid #e5e7eb", borderRadius: 10, gap: 10 } },
              h("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
                h("img", { src: c.image, alt: c.model, style: { width: 56, height: 42, objectFit: "cover", borderRadius: 6 } }),
                h("div", null,
                  h("b", { style: { fontSize: 13, display: "block" } }, `${c.year} ${c.brand} ${c.model}`),
                  h("span", { style: { fontSize: 12, color: "#e34d42", fontWeight: "bold" } }, `${c.price} ₺ · ${c.city}`)
                )
              ),
              h("button", { onClick: () => remove(c.id), style: { background: "#fee2e2", color: "#dc2626", border: "none", padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: "bold", cursor: "pointer" } }, "Sil")
            ))
          ),
      h("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 18, paddingTop: 12, borderTop: "1px solid #e5e7eb" } },
        h("button", { onClick: () => { onLogout(); onClose(); }, style: { background: "#f1f5f9", color: "#334155", border: "none", padding: "8px 14px", borderRadius: 8, fontSize: 13, fontWeight: "bold", cursor: "pointer" } }, "Çıkış Yap"),
        h("button", { onClick: onClose, style: { background: "#142c4b", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: "bold", cursor: "pointer" } }, "Kapat")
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
    const currentUser = sessionData.session?.user;
    if (!currentUser) { alert("İlan verebilmek için önce giriş yapmalısınız!"); return; }

    setLoading(true);
    // 3 İlan Kotası Kontrolü
    const { count, error: countErr } = await supabase.from("ilanlar").select("*", { count: "exact", head: true }).eq("user_id", currentUser.id);
    if (!countErr && (count ?? 0) >= MAX_ADS) {
      setLoading(false);
      alert(`İlan limitinize (${MAX_ADS} aktif ilan) ulaştınız! Yeni ilan verebilmek için Profilim bölümünden mevcut ilanlarınızdan birini silmelisiniz.`);
      return;
    }

    const urls: string[] = [];
    for (const file of files) {
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const { error: upErr } = await supabase.storage.from("arac-resimleri").upload(fileName, file);
      if (upErr) { alert("Fotoğraf yüklenemedi: " + upErr.message); setLoading(false); return; }
      urls.push(supabase.storage.from("arac-resimleri").getPublicUrl(fileName).data.publicUrl);
    }
    const { data, error } = await supabase.from("ilanlar").insert([{ ...form, image: urls[0] || "", images: urls, tag: "Yeni ilan", user_id: currentUser.id }]).select();
    setLoading(false);
    if (error) alert("Hata: " + error.message);
    else { if (data?.[0]) onAdded(data[0]); onClose(); }
  };

  return h("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    h("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto" } },
      h("h3", { style: { marginBottom: 4 } }, "Yeni Araç İlanı Ver"),
      h("p", { style: { fontSize: 12, color: "#64748b", marginBottom: 12 } }, `Maksimum ${MAX_ADS} adet aktif ilan yayınlayabilirsiniz.`),
      h("form", { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 8 } },
        h("select", { value: form.category, onChange: (e: any) => setForm({ ...form, category: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8, fontWeight: "bold" } }, CATEGORIES.map((c) => h("option", { key: c, value: c }, c))),
        h("input", { required: true, placeholder: "Marka (BMW, Yamaha, Ford, John Deere...)", value: form.brand, onChange: (e: any) => setForm({ ...form, brand: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("input", { required: true, placeholder: "Seri / Model (320i, MT-07, Transit...)", value: form.model, onChange: (e: any) => setForm({ ...form, model: e.target.value }), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),

