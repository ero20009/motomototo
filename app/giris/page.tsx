"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { ArrowLeft, BadgeCheck, Building2, Mail, Phone, ShieldCheck, User } from "lucide-react";

/* Turnstile token'ı tek kullanımlıktır; tekrar denemede süresi dolmuş sayılır. */
function friendlyAuthError(message: string): string {
  if (message.includes("timeout-or-duplicate")) {
    return "Güvenlik doğrulaması geçersiz veya süresi doldu. Lütfen tekrar deneyin.";
  }
  return message;
}

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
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

  const goAfterLogin = (isAdminAccount = false) => {
    if (isAdminAccount) {
      router.push("/admin");
      return;
    }
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      router.push(next);
      return;
    }
    router.push("/#hizli-ilan");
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

    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, phone },
          emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/giris` : undefined,
          ...captchaOptions,
        },
      });
      resetTurnstile();
      if (error) {
        setMsg({ type: "err", text: friendlyAuthError(error.message) });
      } else {
        if (data.session) await supabase.auth.signOut();
        setMsg({
          type: "ok",
          text: data.session
            ? "Kayıt tamamlandı. Hesabınız yönetici onayından sonra aktif olur."
            : "Kayıt başarılı! E-postanızdaki onay linkine tıklayın. Hesabınız ayrıca yönetici onayından sonra aktif olur.",
        });
      }
    } else {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: captchaOptions,
      });
      resetTurnstile();
      if (error) {
        setMsg({ type: "err", text: "Giriş başarısız: " + friendlyAuthError(error.message) });
      } else {
        const uid = authData.user?.id;
        const { data: prof } = uid
          ? await supabase.from("profiles").select("is_admin, is_approved, is_banned, ban_reason, banned_until").eq("id", uid).maybeSingle()
          : { data: null };
        const isAdminAccount = Boolean((prof as { is_admin?: boolean } | null)?.is_admin);
        if (prof && prof.is_banned) {
          await supabase.auth.signOut();
          setMsg({ type: "err", text: "Hesabınız engellenmiştir" + (prof.ban_reason ? ": " + prof.ban_reason : ".") });
        } else if (prof && prof.is_approved === false && !isAdminAccount) {
          await supabase.auth.signOut();
          setMsg({ type: "err", text: "Hesabınız yönetici onayı bekliyor. Onaylandıktan sonra giriş yapabilirsiniz." });
        } else {
          goAfterLogin(isAdminAccount);
        }
      }
    }
    setLoading(false);
  };

  return (
    <>
      <style>{`
        .gp-page { min-height: 100vh; background: #f6f8fb; display: flex; flex-direction: column; font-family: var(--font-body, system-ui, sans-serif); }

        /* Header */
        .gp-header { background: #fff; border-bottom: 1px solid #e6eaf0; }
        .gp-header-inner { max-width: 1180px; margin: 0 auto; padding: 0 24px; height: 68px; display: flex; align-items: center; justify-content: space-between; }
        .gp-logo { display: flex; align-items: center; gap: 10px; color: #101828; font-size: 18px; font-weight: 800; letter-spacing: -.5px; text-decoration: none; }
        .gp-logo-mark { width: 36px; height: 36px; border-radius: 9px; background: #DB3000; color: #fff; display: grid; place-items: center; font-size: 18px; font-weight: 800; font-style: italic; flex-shrink: 0; }
        .gp-logo small { display: block; font-size: 8px; letter-spacing: 2px; color: #8793a2; font-weight: 700; margin-top: 1px; }
        .gp-back { display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; background: #f1f5f9; border: 1px solid #e2e8f0; color: #455468; border-radius: 8px; font-size: 13px; font-weight: 600; text-decoration: none; transition: background .15s; }
        .gp-back:hover { background: #e2e8f0; color: #101828; }

        /* Ana layout */
        .gp-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; min-height: calc(100vh - 68px); }

        /* Sol panel */
        .gp-left { background: #101828; padding: 60px 56px; display: flex; flex-direction: column; justify-content: center; }
        .gp-left-eyebrow { font-size: 11px; letter-spacing: 2px; font-weight: 800; color: #90aec9; text-transform: uppercase; display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
        .gp-left-eyebrow::before { content: ""; width: 20px; height: 2px; background: #DB3000; }
        .gp-left h2 { font-size: 36px; font-weight: 800; color: #fff; margin: 0 0 14px; letter-spacing: -1px; line-height: 1.15; }
        .gp-left h2 em { font-style: normal; color: #6ea8ff; }
        .gp-left p { font-size: 15px; color: #90aec9; line-height: 1.75; margin: 0 0 36px; max-width: 380px; }
        .gp-features { display: flex; flex-direction: column; gap: 18px; }
        .gp-feature { display: flex; align-items: flex-start; gap: 14px; }
        .gp-feature-icon { width: 40px; height: 40px; border-radius: 10px; background: rgba(255,255,255,0.08); color: #90aec9; display: grid; place-items: center; flex-shrink: 0; }
        .gp-feature b { font-size: 14px; color: #fff; display: block; margin-bottom: 3px; }
        .gp-feature span { font-size: 13px; color: #90aec9; line-height: 1.5; }

        /* Sağ panel */
        .gp-right { display: flex; align-items: center; justify-content: center; padding: 48px 24px; background: #f6f8fb; }
        .gp-card { width: 100%; max-width: 420px; background: #fff; border: 1px solid #D5D9E0; border-radius: 20px; padding: 40px; box-shadow: 0 8px 40px rgba(16,24,40,.08); }

        /* Tab */
        .gp-tabs { display: grid; grid-template-columns: 1fr 1fr; background: #f1f5f9; border-radius: 10px; padding: 4px; margin-bottom: 28px; gap: 4px; }
        .gp-tab { padding: 10px; border: 0; background: transparent; border-radius: 8px; font-size: 14px; font-weight: 700; color: #8793a2; cursor: pointer; transition: background .15s, color .15s; font-family: inherit; }
        .gp-tab.active { background: #fff; color: #101828; box-shadow: 0 2px 8px rgba(16,24,40,.1); }

        /* Form başlık */
        .gp-form-title { font-size: 22px; font-weight: 800; color: #101828; margin: 0 0 6px; }
        .gp-form-sub { font-size: 13px; color: #8793a2; margin: 0 0 24px; line-height: 1.55; }

        /* Alert */
        .gp-alert { padding: 12px 14px; border-radius: 9px; font-size: 13px; margin-bottom: 18px; line-height: 1.5; }
        .gp-alert.ok  { background: #f0fdf4; border: 1px solid #86efac; color: #15803d; }
        .gp-alert.err { background: #fef2f2; border: 1px solid #fca5a5; color: #b91c1c; }

        /* Form alanları */
        .gp-form { display: flex; flex-direction: column; gap: 14px; }
        .gp-field { display: flex; flex-direction: column; gap: 5px; }
        .gp-field label { font-size: 12px; font-weight: 700; color: #455468; display: flex; align-items: center; gap: 5px; }
        .gp-field input { height: 48px; padding: 0 14px; border: 1px solid #d9e0e8; border-radius: 9px; font-size: 14px; color: #101828; background: #fff; outline: none; transition: border-color .15s, box-shadow .15s; font-family: inherit; width: 100%; box-sizing: border-box; }
        .gp-field input:focus { border-color: #AD2300; box-shadow: 0 0 0 3px #AD230025; }
        .gp-field input::placeholder { color: #b0bac6; }

        /* Submit */
        .gp-submit { width: 100%; padding: 15px; background: #101828; color: #fff; border: 0; border-radius: 10px; font-size: 15px; font-weight: 800; cursor: pointer; margin-top: 4px; transition: background .15s; font-family: inherit; }
        .gp-submit:hover:not(:disabled) { background: #AD2300; }
        .gp-submit:disabled { opacity: .55; cursor: not-allowed; }

        /* Alt link */
        .gp-switch { margin-top: 20px; padding-top: 18px; border-top: 1px solid #e6eaf0; text-align: center; font-size: 13px; color: #8793a2; }
        .gp-switch button { background: none; border: none; color: #DB3000; font-weight: 800; cursor: pointer; font-family: inherit; font-size: 13px; }
        .gp-switch button:hover { text-decoration: underline; text-underline-offset: 3px; }

        /* Kurumsal link */
        .gp-corp-link { display: flex; align-items: center; gap: 10px; margin-top: 16px; padding: 13px 16px; background: #f6f8fb; border: 1px solid #D5D9E0; border-radius: 10px; text-decoration: none; transition: border-color .15s, background .15s; }
        .gp-corp-link:hover { border-color: #c8d3de; background: #FFF3ED; }
        .gp-corp-link-icon { width: 34px; height: 34px; border-radius: 8px; background: #101828; color: #90aec9; display: grid; place-items: center; flex-shrink: 0; }
        .gp-corp-link b { font-size: 13px; color: #101828; display: block; }
        .gp-corp-link span { font-size: 12px; color: #8793a2; }

        /* Responsive */
        @media (max-width: 860px) {
          .gp-body { grid-template-columns: 1fr; }
          .gp-left { display: none; }
          .gp-right { padding: 32px 16px; min-height: calc(100vh - 68px); }
        }
      `}</style>

      <div className="gp-page">

        {/* Header */}
        <header className="gp-header">
          <div className="gp-header-inner">
            <Link href="/" className="gp-logo" aria-label="Motomototo ana sayfa">
              <span className="gp-logo-mark">M</span>
              <span>MOTOMOT<span style={{ color: "#DB3000" }}>OTO</span><small>ARAÇ PAZARYERİ</small></span>
            </Link>
            <Link href="/" className="gp-back">
              <ArrowLeft size={14} /> Ana Sayfa
            </Link>
          </div>
        </header>

        <div className="gp-body">

          {/* Sol — tanıtım paneli */}
          <div className="gp-left">
            <div className="gp-left-eyebrow">Motomototo Hesap</div>
            <h2>Araç alım satımında<br /><em>güvenilir platform</em></h2>
            <p>Üye olarak ücretsiz ilan verin, kurumsal mağaza açın ve onaylı galeri rozetini kazanın.</p>
            <div className="gp-features">
              <div className="gp-feature">
                <span className="gp-feature-icon"><ShieldCheck size={18} /></span>
                <div>
                  <b>Güvenli Alım Satım</b>
                  <span>Şifreli bağlantı ve onaylı satıcı sistemi</span>
                </div>
              </div>
              <div className="gp-feature">
                <span className="gp-feature-icon"><BadgeCheck size={18} /></span>
                <div>
                  <b>Onaylı Kurumsal Rozet</b>
                  <span>Belge doğrulamasıyla güven kazanın</span>
                </div>
              </div>
              <div className="gp-feature">
                <span className="gp-feature-icon"><Building2 size={18} /></span>
                <div>
                  <b>Kurumsal Mağaza</b>
                  <span>Galeriniz için sınırsız ilan hakkı</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sağ — form */}
          <div className="gp-right">
            <div className="gp-card">

              {/* Tab */}
              <div className="gp-tabs">
                <button
                  type="button"
                  className={`gp-tab${!isRegister ? " active" : ""}`}
                  onClick={() => { setIsRegister(false); setMsg(null); }}
                >
                  Giriş Yap
                </button>
                <button
                  type="button"
                  className={`gp-tab${isRegister ? " active" : ""}`}
                  onClick={() => { setIsRegister(true); setMsg(null); }}
                >
                  Üye Ol
                </button>
              </div>

              <div className="gp-form-title">
                {isRegister ? "Ücretsiz Hesap Oluştur" : "Hesabınıza Giriş Yapın"}
              </div>
              <div className="gp-form-sub">
                {isRegister
                  ? "1 ücretsiz ilan hakkı ve kurumsal başvuru için kayıt olun."
                  : "İlan vermek ve panele erişmek için giriş yapın."}
              </div>

              {msg && (
                <div className={`gp-alert ${msg.type}`}>{msg.text}</div>
              )}

              <form className="gp-form" onSubmit={handleSubmit}>
                {isRegister && (
                  <>
                    <div className="gp-field">
                      <label><User size={12} /> Ad Soyad</label>
                      <input type="text" required aria-label="Ad soyad" autoComplete="name" placeholder="Adınız Soyadınız" value={fullName} onChange={e => setFullName(e.target.value)} />
                    </div>
                    <div className="gp-field">
                      <label><Phone size={12} /> Telefon</label>
                      <input type="tel" required aria-label="Telefon" autoComplete="tel" placeholder="+90 5XX XXX XX XX" value={phone} onChange={e => setPhone(e.target.value)} />
                    </div>
                  </>
                )}
                <div className="gp-field">
                  <label><Mail size={12} /> E-posta</label>
                  <input type="email" required aria-label="E-posta" autoComplete="email" placeholder="ornek@mail.com" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className="gp-field">
                  <label>Şifre</label>
                  <input type="password" required minLength={6} aria-label="Şifre" autoComplete={isRegister ? "new-password" : "current-password"} placeholder="En az 6 karakter" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                {!isRegister && (
                  <div style={{ textAlign: "right", marginTop: -6 }}>
                    <Link href="/sifre-sifirla" style={{ fontSize: 12, color: "#DB3000", fontWeight: 700, textDecoration: "none" }}>
                      Şifremi unuttum
                    </Link>
                  </div>
                )}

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

                <button type="submit" disabled={loading} className="gp-submit">
                  {loading ? "İşleniyor…" : isRegister ? "Hesap Oluştur" : "Giriş Yap"}
                </button>
              </form>

              <div className="gp-switch">
                {isRegister
                  ? <>Zaten hesabınız var mı? <button type="button" onClick={() => { setIsRegister(false); setMsg(null); }}>Giriş yapın</button></>
                  : <>Hesabınız yok mu? <button type="button" onClick={() => { setIsRegister(true); setMsg(null); }}>Üye olun</button></>}
              </div>

              <a href="/kurumsal-basvuru" className="gp-corp-link">
                <span className="gp-corp-link-icon"><Building2 size={16} /></span>
                <div>
                  <b>Kurumsal Mağaza Başvurusu</b>
                  <span>Galeri ve yetkili satıcılar için</span>
                </div>
              </a>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}
