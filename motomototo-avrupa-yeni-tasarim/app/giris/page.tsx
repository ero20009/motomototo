"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone } },
      });
      if (error) {
        setMsg({ type: "err", text: error.message });
      } else if (data.session) {
        router.push("/");
      } else {
        setMsg({ type: "ok", text: "Kayıt başarılı! E-posta adresinize gelen onay linkine tıkladıktan sonra giriş yapabilirsiniz." });
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMsg({ type: "err", text: "Giriş başarısız: " + error.message });
      } else {
        router.push("/");
      }
    }
    setLoading(false);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px 14px",
    borderRadius: "10px",
    backgroundColor: "#020617",
    border: "1px solid #1e293b",
    color: "#f8fafc",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#050811", color: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: "420px", backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "18px", padding: "32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#3b82f6", letterSpacing: "0.08em" }}>MOTOMOTOTO HESAP</span>
          <Link href="/" style={{ fontSize: "12px", color: "#94a3b8", textDecoration: "none" }}>← Ana Sayfa</Link>
        </div>

        <h1 style={{ fontSize: "24px", fontWeight: 800, margin: "0 0 6px 0" }}>
          {isRegister ? "Ücretsiz Üye Ol" : "Giriş Yap"}
        </h1>
        <p style={{ fontSize: "13px", color: "#94a3b8", margin: "0 0 20px 0" }}>
          {isRegister ? "Bireysel (3 ücretsiz ilan) veya kurumsal mağaza için hemen üye olun." : "İlan vermek ve kurumsal panelinize erişmek için giriş yapın."}
        </p>

        {msg && (
          <div style={{ marginBottom: "16px", padding: "12px", borderRadius: "10px", fontSize: "13px", backgroundColor: msg.type === "ok" ? "#064e3b" : "#450a0a", color: msg.type === "ok" ? "#6ee7b7" : "#fecaca", border: `1px solid ${msg.type === "ok" ? "#059669" : "#b91c1c"}` }}>
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {isRegister && (
            <>
              <input type="text" required placeholder="Adınız Soyadınız" value={fullName} onChange={(e) => setFullName(e.target.value)} style={inputStyle} />
              <input type="tel" required placeholder="Telefon (+90 5XX XXX XX XX)" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
            </>
          )}
          <input type="email" required placeholder="E-posta adresiniz" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
          <input type="password" required minLength={6} placeholder="Şifreniz (en az 6 karakter)" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />

          <button type="submit" disabled={loading} style={{ marginTop: "6px", padding: "14px", backgroundColor: "#2563eb", color: "#fff", fontWeight: 700, fontSize: "15px", borderRadius: "12px", border: "none", cursor: "pointer" }}>
            {loading ? "İşleniyor..." : isRegister ? "Kayıt Ol" : "Giriş Yap"}
          </button>
        </form>

        <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #1e293b", textAlign: "center", fontSize: "13px", color: "#94a3b8" }}>
          {isRegister ? (
            <>Zaten hesabınız var mı? <button type="button" onClick={() => setIsRegister(false)} style={{ background: "none", border: "none", color: "#60a5fa", fontWeight: 700, cursor: "pointer" }}>Giriş Yapın</button></>
          ) : (
            <>Henüz hesabınız yok mu? <button type="button" onClick={() => setIsRegister(true)} style={{ background: "none", border: "none", color: "#60a5fa", fontWeight: 700, cursor: "pointer" }}>Hemen Üye Olun</button></>
          )}
        </div>
      </div>
    </div>
  );
}
