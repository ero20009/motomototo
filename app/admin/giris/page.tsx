"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";

/* Turnstile token'ı tek kullanımlıktır; tekrar denemede süresi dolmuş sayılır. */
function friendlyAuthError(message: string): string {
  if (message.includes("timeout-or-duplicate")) {
    return "Güvenlik doğrulaması geçersiz veya süresi doldu. Lütfen tekrar deneyin.";
  }
  return message;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const turnstileWrapRef = useRef<HTMLDivElement>(null);
  const turnstileIdRef = useRef<string | null>(null);

  /* Turnstile: açık render; token tek kullanımlık olduğu için her denemeden sonra sıfırlanır. */
  const renderTurnstile = useCallback(() => {
    const w = window as unknown as {
      turnstile?: {
        render: (
          el: HTMLElement,
          opts: {
            sitekey: string;
            callback: (t: string) => void;
            "expired-callback": () => void;
            "error-callback": () => void;
          }
        ) => string;
      };
    };
    if (!turnstileSiteKey || !w.turnstile || !turnstileWrapRef.current || turnstileIdRef.current) return;
    turnstileIdRef.current = w.turnstile.render(turnstileWrapRef.current, {
      sitekey: turnstileSiteKey,
      callback: (t) => setTurnstileToken(t),
      "expired-callback": () => setTurnstileToken(null),
      "error-callback": () => setTurnstileToken(null),
    });
  }, [turnstileSiteKey]);

  const resetTurnstile = () => {
    setTurnstileToken(null);
    const w = window as unknown as { turnstile?: { reset: (id: string) => void } };
    if (w.turnstile && turnstileIdRef.current) w.turnstile.reset(turnstileIdRef.current);
  };

  useEffect(() => {
    renderTurnstile();
  }, [renderTurnstile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (turnstileSiteKey && !turnstileToken) {
      setMsg({ type: "err", text: "Lütfen CAPTCHA doğrulamasını tamamlayın." });
      return;
    }
    setLoading(true);

    const captchaOptions = turnstileToken ? { captchaToken: turnstileToken } : undefined;
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: captchaOptions,
    });
    resetTurnstile();
    if (error) {
      setMsg({ type: "err", text: "Giriş başarısız: " + friendlyAuthError(error.message) });
      setLoading(false);
      return;
    }

    const uid = authData.user?.id;
    const { data: prof } = uid
      ? await supabase.from("profiles").select("is_admin").eq("id", uid).maybeSingle()
      : { data: null };

    if (!prof || (prof as { is_admin?: boolean }).is_admin !== true) {
      await supabase.auth.signOut();
      setMsg({ type: "err", text: "Bu hesap yönetici değil. Yönetici yetkisi yalnızca yetkili kişi tarafından verilir." });
      setLoading(false);
      return;
    }

    setLoading(false);
    router.replace("/admin");
  };

  return (
    <>
      <style>{`
        .ag-page { min-height: 100vh; background: #0b1220; background-image: radial-gradient(circle at 20% 15%, #16243d 0%, transparent 45%), radial-gradient(circle at 85% 85%, #2a1614 0%, transparent 45%); display: flex; align-items: center; justify-content: center; padding: 24px; font-family: var(--font-body, system-ui, sans-serif); }
        .ag-wrap { width: 100%; max-width: 420px; }
        .ag-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; padding: 0 4px; }
        .ag-brand { display: flex; align-items: center; gap: 10px; color: #fff; font-size: 14px; font-weight: 800; letter-spacing: 1px; }
        .ag-brand-mark { width: 30px; height: 30px; border-radius: 7px; background: #AD2300; color: #fff; display: grid; place-items: center; }
        .ag-back { display: inline-flex; align-items: center; gap: 6px; color: #93a4bd; font-size: 12px; font-weight: 600; text-decoration: none; }
        .ag-back:hover { color: #fff; }
        .ag-card { background: #111b2e; border: 1px solid #24324b; border-radius: 16px; padding: 36px 32px 30px; box-shadow: 0 24px 60px rgba(0,0,0,.45); }
        .ag-badge { display: inline-flex; align-items: center; gap: 7px; padding: 5px 11px; border-radius: 999px; background: rgba(173,35,0,.16); border: 1px solid rgba(219,48,0,.45); color: #ff8a6b; font-size: 10.5px; font-weight: 800; letter-spacing: 1.6px; text-transform: uppercase; }
        .ag-title { font-size: 24px; font-weight: 800; color: #fff; margin: 16px 0 6px; letter-spacing: -.4px; }
        .ag-sub { font-size: 13px; color: #8da0bc; line-height: 1.6; margin: 0 0 24px; }
        .ag-alert { padding: 11px 13px; border-radius: 8px; font-size: 12.5px; margin-bottom: 16px; line-height: 1.5; }
        .ag-alert.err { background: rgba(220,38,38,.12); border: 1px solid rgba(248,113,113,.45); color: #fca5a5; }
        .ag-form { display: flex; flex-direction: column; gap: 14px; }
        .ag-field { display: flex; flex-direction: column; gap: 6px; }
        .ag-field label { font-size: 11.5px; font-weight: 700; color: #a9b8ce; display: flex; align-items: center; gap: 6px; letter-spacing: .4px; text-transform: uppercase; }
        .ag-field input { height: 46px; padding: 0 13px; border: 1px solid #2a3a55; border-radius: 8px; font-size: 14px; color: #fff; background: #0b1424; outline: none; transition: border-color .15s, box-shadow .15s; font-family: inherit; width: 100%; box-sizing: border-box; }
        .ag-field input:focus { border-color: #DB3000; box-shadow: 0 0 0 3px rgba(219,48,0,.22); }
        .ag-field input::placeholder { color: #4f607a; }
        .ag-submit { width: 100%; padding: 14px; background: #AD2300; color: #fff; border: 0; border-radius: 9px; font-size: 14px; font-weight: 800; cursor: pointer; margin-top: 6px; font-family: inherit; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: background .15s; }
        .ag-submit:hover:not(:disabled) { background: #DB3000; }
        .ag-submit:disabled { opacity: .55; cursor: not-allowed; }
        .ag-foot { display: flex; align-items: flex-start; gap: 9px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #1e2c43; color: #6f829e; font-size: 11.5px; line-height: 1.55; }
      `}</style>

      <div className="ag-page">
        <div className="ag-wrap">
          <div className="ag-top">
            <span className="ag-brand">
              <span className="ag-brand-mark"><ShieldCheck size={17} /></span>
              MOTOMOTOTO
            </span>
            <Link href="/" className="ag-back"><ArrowLeft size={13} /> Ana Sayfa</Link>
          </div>

          <div className="ag-card">
            <span className="ag-badge"><Lock size={11} /> Yetkili Erişim</span>
            <h1 className="ag-title">Yönetici Girişi</h1>
            <p className="ag-sub">Bu alan yalnızca yönetim ekibi içindir. Üyelik kaydı burada yapılmaz.</p>

            {msg && <div className={`ag-alert ${msg.type}`}>{msg.text}</div>}

            <form className="ag-form" onSubmit={handleSubmit}>
              <div className="ag-field">
                <label><Mail size={11} /> E-posta</label>
                <input
                  type="email"
                  required
                  aria-label="Yönetici e-posta"
                  autoComplete="username"
                  placeholder="yonetici@mail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="ag-field">
                <label><KeyRound size={11} /> Şifre</label>
                <input
                  type="password"
                  required
                  aria-label="Yönetici şifre"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {turnstileSiteKey && (
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Script
                    src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                    strategy="afterInteractive"
                    onLoad={renderTurnstile}
                  />
                  <div ref={turnstileWrapRef} />
                </div>
              )}

              <button type="submit" disabled={loading} className="ag-submit">
                <ShieldCheck size={16} /> {loading ? "Doğrulanıyor…" : "Panele Gir"}
              </button>
            </form>

            <div className="ag-foot">
              <Lock size={13} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Yönetici olmayan hesaplar bu girişten reddedilir. Üye girişi için <a href="/giris" style={{ color: "#ff8a6b", fontWeight: 700 }}>üye giriş sayfasını</a> kullanın.</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
