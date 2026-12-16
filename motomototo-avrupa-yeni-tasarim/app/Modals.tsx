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
  const meta = user?.user_metadata || {};
  const [username, setUsername] = useState(meta.username || "");
  const [fullName, setFullName] = useState(meta.full_name || "");
  const [displayName, setDisplayName] = useState(meta.display_name || "");
  const [phone, setPhone] = useState(meta.phone || "");
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.auth.updateUser({
      data: { username, full_name: fullName, display_name: displayName, phone }
    });
    setSaving(false);
    if (error) alert("Hata: " + error.message);
    else alert("Profil bilgileriniz başarıyla kaydedildi!");
  };

  const remove = async (id: any) => {
    if (!confirm("Bu ilanı kalıcı olarak silmek istediğinize emin misiniz?")) return;
    const { error } = await supabase.from("ilanlar").delete().eq("id", id);
    if (error) alert("Silinemedi: " + error.message);
    else onDelete(id);
  };

  return h("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 } },
    h("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto" } },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e5e7eb", paddingBottom: 12, marginBottom: 14 } },
        h("h3", { style: { margin: 0, fontSize: 18 } }, "Üye Profilim"),
        h("span", { style: { background: myCars.length >= MAX_ADS ? "#fee2e2" : "#dbeafe", color: myCars.length >= MAX_ADS ? "#dc2626" : "#1d4ed8", padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: "bold" } },
          `İlan Hakkı: ${myCars.length} / ${MAX_ADS}`
        )
      ),
      h("form", { onSubmit: saveProfile, style: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 18, paddingBottom: 16, borderBottom: "1px solid #e5e7eb" } },
        h("label", { style: { fontSize: 11, fontWeight: "bold", color: "#64748b" } }, "Kullanıcı Adı"),
        h("input", { placeholder: "Kullanıcı adınız", value: username, onChange: (e: any) => setUsername(e.target.value), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("label", { style: { fontSize: 11, fontWeight: "bold", color: "#64748b" } }, "Ad Soyad"),
        h("input", { placeholder: "Adınız ve soyadınız", value: fullName, onChange: (e: any) => setFullName(e.target.value), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("label", { style: { fontSize: 11, fontWeight: "bold", color: "#64748b" } }, "Görünen Ad Soyad (İlanlarda görünür)"),
        h("input", { placeholder: "Örn. Ahmet Y. veya MotoGaleri", value: displayName, onChange: (e: any) => setDisplayName(e.target.value), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("label", { style: { fontSize: 11, fontWeight: "bold", color: "#64748b" } }, "Cep Telefonu Numarası"),
        h("input", { type: "tel", placeholder: "05XX XXX XX XX", value: phone, onChange: (e: any) => setPhone(e.target.value), style: { padding: 9, border: "1px solid #ddd", borderRadius: 8 } }),
        h("label", { style: { fontSize: 11, fontWeight: "bold", color: "#64748b" } }, "E-posta Adresi"),
        h("input", { type: "email", value: user?.email || "", disabled: true, style: { padding: 9, border: "1px solid #e2e8f0", borderRadius: 8, background: "#f8fafc", color: "#64748b" } }),
        h("button", { type: "submit", disabled: saving, className: "sell", style: { justifyContent: "center", padding: 10, marginTop: 4 } }, saving ? "Kaydediliyor..." : "Bilgileri Kaydet")
      ),
      h("h4", { style: { margin: "0 0 10px", fontSize: 14, color: "#142c4b" } }, "Aktif İlanlarım"),
      myCars.length === 0
        ? h("p", { style: { textAlign: "center", color: "#64748b", padding: "12px 0", fontSize: 13 } }, "Henüz yayınlanmış aktif ilanınız bulunmuyor.")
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
      photos.length > 1 && h("button", { onClick: prev, style: { position: "fixed", left: 20, background: "rgba(255,255,255,0.2)", color: "#fff", border: "none", width: 48, height: 48, borderRadius: "50%", fontSize: 22, cursor: "pointer" } }, "‹"),
      h("img", { onClick: (e: any) => e.stopPropagation(), src: photos[idx], alt: car.model, style: { maxWidth: "94vw", maxHeight: "92vh", objectFit: "contain" } }),
      photos.length > 1 && h("button", { onClick: next, style: { position: "fixed", right: 20, background: "rgba(255,255,255,0.2)", color: "#fff", border: "none", width: 48, height: 48, borderRadius: "50%", fontSize: 22, cursor: "pointer" } }, "›")
    ),
    h("div", { style: { background: "#1e293b", color: "#fff", padding: "12px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 10 } },
      h("button", { onClick: onClose, style: { background: "#334155", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontWeight: "bold", fontSize: 13 } }, "← İlan Listesine Dön"),
      h("span", { style: { fontSize: 13, color: "#cbd5e1" } }, `Vasıta > ${car.category || "Otomobil"} > ${car.brand} > ${car.model}`),
      isOwner ? h("button", { onClick: remove, style: { background: "#dc2626", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontSize: 13 } }, "İlanı Sil") : h("div", { style: { width: 80 } })
    ),
    h("div", { style: { maxWidth: 1220, margin: "20px auto", padding: "0 16px" } },
      h("div", { style: { background: "#fff", padding: "14px 20px", borderRadius: 8, border: "1px solid #e5e7eb", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 } },
        h("h1", { style: { fontSize: 20, fontWeight: "bold", margin: 0 } }, `${car.year} ${car.brand} ${car.model} · ${car.city}`),
        h("span", { style: { fontSize: 13, color: "#6b7280" } }, `İlan No: #${car.id}`)
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 16, alignItems: "start" } },
        h("div", { style: { background: "#fff", padding: 12, borderRadius: 8, border: "1px solid #e5e7eb" } },
          h("div", { onClick: () => setZoom(true), style: { position: "relative", cursor: "zoom-in", background: "#000", borderRadius: 6, overflow: "hidden" } },
            h("img", { src: photos[idx], alt: car.model, style: { width: "100%", height: 420, objectFit: "contain", display: "block" } }),
            photos.length > 1 && h("button", { onClick: prev, style: { position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.65)", color: "#fff", border: "none", width: 36, height: 36, borderRadius: "50%", fontSize: 20, cursor: "pointer" } }, "‹"),
            photos.length > 1 && h("button", { onClick: next, style: { position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.65)", color: "#fff", border: "none", width: 36, height: 36, borderRadius: "50%", fontSize: 20, cursor: "pointer" } }, "›")
          ),
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 4px", borderBottom: "1px solid #f3f4f6", fontSize: 13, color: "#2563eb" } },
            h("span", { onClick: () => setZoom(true), style: { cursor: "pointer", fontWeight: "bold" } }, "🔍 Büyük Fotoğraf"),
            h("span", { style: { color: "#6b7280" } }, `${idx + 1} / ${photos.length} Fotoğraf`)
          ),
          photos.length > 1 && h("div", { style: { display: "flex", gap: 6, marginTop: 10, overflowX: "auto" } },
            photos.map((p, i) => h("img", { key: i, src: p, onClick: () => setIdx(i), style: { width: 68, height: 50, objectFit: "cover", borderRadius: 4, cursor: "pointer", border: i === idx ? "2px solid #2563eb" : "1px solid #d1d5db" } }))
          )
        ),
        h("div", { style: { background: "#fff", padding: 18, borderRadius: 8, border: "1px solid #e5e7eb" } },
          h("div", { style: { fontSize: 24, fontWeight: "bold", color: "#1d4ed8", marginBottom: 4 } }, `${car.price} TL`),
          h("div", { style: { fontSize: 13, color: "#6b7280", marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #e5e7eb" } }, `${car.city} / Merkez`),
          h("div", { style: { display: "flex", flexDirection: "column", fontSize: 13 } },
            [["İlan No", `#${car.id}`], ["Kategori", car.category || "Otomobil"], ["Marka", car.brand], ["Seri / Model", car.model], ["Yıl", car.year], ["Yakıt", car.fuel], ["Vites", car.gear], ["KM", `${car.km} km`], ["Kimden", "Sahibinden"]].map(([k, v], i) =>
              h("div", { key: i, style: { display: "flex", justifyContent: "space-between", padding: "8px 4px", borderBottom: "1px solid #f3f4f6" } },
                h("b", { style: { color: "#374151" } }, k),
                h("span", { style: { color: k === "İlan No" ? "#dc2626" : "#111827", fontWeight: k === "İlan No" ? "bold" : "normal" } }, v)
              )
            )
          )
        ),
        h("div", { style: { background: "#fff", padding: 18, borderRadius: 8, border: "1px solid #e5e7eb" } },
          h("div", { style: { fontWeight: "bold", fontSize: 15, marginBottom: 4 } }, "Bireysel Satıcı"),
          h("div", { style: { fontSize: 12, color: "#059669", marginBottom: 16 } }, "✓ Doğrulanmış Hesap"),
          h("div", { style: { background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 14, textAlign: "center", marginBottom: 12 } },
            h("div", { style: { fontSize: 12, color: "#64748b", marginBottom: 4 } }, "Cep Telefonu"),
            h("b", { style: { fontSize: 18, color: "#0f172a" } }, car.phone || "05XX XXX XX XX")
          ),
          car.phone && h("a", { href: `tel:${car.phone}`, className: "sell", style: { display: "flex", justifyContent: "center", padding: 12, fontSize: 14, textDecoration: "none", marginBottom: 8 } }, "📞 Satıcıyı Ara"),
          h("button", { onClick: onClose, style: { width: "100%", padding: 10, background: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: 6, cursor: "pointer", fontSize: 13 } }, "Listeye Geri Dön")
        )
      ),
      h("div", { style: { background: "#fff", borderRadius: 8, border: "1px solid #e5e7eb", marginTop: 16, overflow: "hidden" } },
        h("div", { style: { background: "#f9fafb", padding: "10px 20px", borderBottom: "1px solid #e5e7eb", fontWeight: "bold", fontSize: 14, color: "#1d4ed8" } }, "İlan Açıklaması"),
        h("div", { style: { padding: 20, fontSize: 14, lineHeight: 1.7, color: "#374151", whiteSpace: "pre-line" } },
          car.description || `${car.year} model ${car.brand} ${car.model} aracımız ${car.city} lokasyonunda satışa sunulmuştur.`
        )
      )
    )
  );
}

