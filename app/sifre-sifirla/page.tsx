"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Lock, Mail, ArrowLeft, CheckCircle } from "lucide-react";

export default function ResetPasswordPage() {
  const [mode, setMode] = useState<"request" | "update" | "done">(() => {
    if (typeof window === "undefined") return "request";
    const hash = window.location.hash;
    if (hash.includes("type=recovery") || hash.includes("access_token")) return "update";
    return "request";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setMode("update");
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/sifre-sifirla`
        : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    setLoading(false);
    if (error) {
      setMsg({ type: "err", text: "İşlem başarısız: " + error.message });
    } else {
      setMsg({
        type: "ok",
        text: "Şifre sıfırlama bağlantısı e-postanıza gönderildi. Gelen kutunuzu kontrol edin.",
      });
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (password.length < 6) {
      setMsg({ type: "err", text: "Şifre en az 6 karakter olmalıdır." });
      return;
    }
    if (password !== confirm) {
      setMsg({ type: "err", text: "Şifreler eşleşmiyor." });
      return;
    }
    setLoading(true);
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setLoading(false);
      setMsg({
        type: "err",
        text: "Bağlantı geçersiz veya süresi dolmuş. Lütfen tekrar şifre sıfırlama isteyin.",
      });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setMsg({ type: "err", text: "Şifre güncellenemedi: " + error.message });
    } else {
      setMode("done");
      setMsg({ type: "ok", text: "Şifreniz güncellendi. Giriş yapabilirsiniz." });
      await supabase.auth.signOut();
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f8fb", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 420, background: "#fff", border: "1px solid #D5D9E0", borderRadius: 20, padding: 40, boxShadow: "0 8px 40px rgba(16,24,40,.08)" }}>
        <Link href="/giris" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#455468", fontSize: 13, fontWeight: 600, textDecoration: "none", marginBottom: 24 }}>
          <ArrowLeft size={14} /> Giriş sayfasına dön
        </Link>

        <h1 style={{ fontSize: 22, fontWeight: 800, color: "#101828", margin: "0 0 6px" }}>
          {mode === "update" ? "Yeni şifre belirle" : mode === "done" ? "Şifre güncellendi" : "Şifremi unuttum"}
        </h1>
        <p style={{ fontSize: 13, color: "#8793a2", margin: "0 0 24px", lineHeight: 1.55 }}>
          {mode === "update"
            ? "Yeni şifrenizi girin."
            : mode === "done"
              ? "Artık yeni şifrenizle giriş yapabilirsiniz."
              : "E-posta adresinizi girin, şifre sıfırlama bağlantısı gönderelim."}
        </p>

        {msg && (
          <div
            style={{
              padding: 12,
              borderRadius: 9,
              fontSize: 13,
              marginBottom: 18,
              lineHeight: 1.5,
              background: msg.type === "ok" ? "#f0fdf4" : "#fef2f2",
              border: `1px solid ${msg.type === "ok" ? "#86efac" : "#fca5a5"}`,
              color: msg.type === "ok" ? "#15803d" : "#b91c1c",
            }}
          >
            {msg.text}
          </div>
        )}

        {mode === "request" && (
          <form onSubmit={handleRequest} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#455468", display: "flex", alignItems: "center", gap: 5 }}>
              <Mail size={12} /> E-posta
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              style={{ height: 48, padding: "0 14px", border: "1px solid #d9e0e8", borderRadius: 9, fontSize: 14, width: "100%", boxSizing: "border-box" }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", padding: 15, background: "#101828", color: "#fff", border: 0, borderRadius: 10, fontSize: 15, fontWeight: 800, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.55 : 1, fontFamily: "inherit" }}
            >
              {loading ? "Gönderiliyor…" : "Sıfırlama bağlantısı gönder"}
            </button>
          </form>
        )}

        {mode === "update" && (
          <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#455468", display: "flex", alignItems: "center", gap: 5 }}>
              <Lock size={12} /> Yeni şifre
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              style={{ height: 48, padding: "0 14px", border: "1px solid #d9e0e8", borderRadius: 9, fontSize: 14, width: "100%", boxSizing: "border-box" }}
            />
            <label style={{ fontSize: 12, fontWeight: 700, color: "#455468", display: "flex", alignItems: "center", gap: 5 }}>
              <Lock size={12} /> Şifre tekrar
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Şifrenizi tekrar girin"
              style={{ height: 48, padding: "0 14px", border: "1px solid #d9e0e8", borderRadius: 9, fontSize: 14, width: "100%", boxSizing: "border-box" }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", padding: 15, background: "#101828", color: "#fff", border: 0, borderRadius: 10, fontSize: 15, fontWeight: 800, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.55 : 1, fontFamily: "inherit" }}
            >
              {loading ? "Güncelleniyor…" : "Şifreyi güncelle"}
            </button>
          </form>
        )}

        {mode === "done" && (
          <div style={{ textAlign: "center", padding: "8px 0" }}>
            <CheckCircle size={48} color="#15803d" style={{ margin: "0 auto 12px" }} />
            <Link
              href="/giris"
              style={{ display: "inline-block", padding: "12px 24px", background: "#101828", color: "#fff", borderRadius: 10, fontWeight: 800, textDecoration: "none" }}
            >
              Giriş yap
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
