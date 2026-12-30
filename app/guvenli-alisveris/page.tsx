"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  FileSearch,
  HandshakeIcon,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export default function SafeShoppingPage() {
  return (
    <>
      <style>{`
        .gs-page { min-height: 100vh; background: #f6f8fb; color: #1d2938; font-family: var(--font-body), system-ui, sans-serif; }

        /* ── Header ── */
        .gs-header { background: #fff; border-bottom: 1px solid #e6eaf0; }
        .gs-header-inner { max-width: 1180px; margin: 0 auto; padding: 0 24px; height: 72px; display: flex; align-items: center; justify-content: space-between; }
        .gs-logo { display: flex; align-items: center; gap: 10px; color: #101828; font-family: var(--font-display), var(--font-body), system-ui, sans-serif; font-size: 18px; font-weight: 800; letter-spacing: -.4px; text-decoration: none; }
        .gs-logo-mark { width: 36px; height: 36px; border-radius: 9px; background: #DB3000; color: #fff; display: grid; place-items: center; font-size: 18px; font-weight: 800; font-style: italic; flex-shrink: 0; }
        .gs-logo small { display: block; font-size: 9px; letter-spacing: 1.6px; color: #8793a2; font-weight: 700; margin-top: 1px; }
        .gs-back { display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px; background: #f1f5f9; border: 1px solid #e2e8f0; color: #455468; border-radius: 8px; font-size: 14px; font-weight: 600; transition: background .15s, color .15s; text-decoration: none; }
        .gs-back:hover { background: #e2e8f0; color: #101828; }

        /* ── Hero ── */
        .gs-hero { background: #101828; padding: 60px 0 50px; }
        .gs-hero-inner { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
        .gs-eyebrow { font-size: 12px; letter-spacing: 1.4px; font-weight: 700; color: #9db4cb; display: flex; align-items: center; gap: 10px; margin-bottom: 18px; }
        .gs-eyebrow::before { content: ""; width: 22px; height: 2px; background: #DB3000; flex-shrink: 0; }
        .gs-hero h1 { font-family: var(--font-display), var(--font-body), system-ui, sans-serif; font-size: clamp(26px, 3.5vw, 42px); font-weight: 800; color: #ffffff; margin: 0 0 16px; letter-spacing: -0.8px; line-height: 1.15; white-space: nowrap; }
        .gs-hero h1 em { font-style: normal; color: #8fb8f5; }
        .gs-hero p { font-size: 17px; color: #c9d6e3; max-width: 580px; line-height: 1.7; margin: 0 0 32px; }
        @media (min-width: 900px) {
          .gs-hero p { max-width: none; white-space: nowrap; }
        }
        .gs-hero-stats { display: flex; gap: 40px; flex-wrap: wrap; padding-top: 28px; border-top: 1px solid rgba(255,255,255,0.12); }
        .gs-stat strong { font-family: var(--font-display), var(--font-body), system-ui, sans-serif; font-size: 24px; font-weight: 800; color: #fff; display: block; }
        .gs-stat span { font-size: 13px; color: #9db4cb; margin-top: 4px; display: block; }

        /* ── Ana içerik ── */
        .gs-main { max-width: 1180px; margin: 0 auto; padding: 52px 24px 72px; }

        /* ── Kural kartları ── */
        .gs-rules { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 36px; }
        .gs-rule-card { background: #fff; border: 1px solid #D5D9E0; border-radius: 14px; padding: 28px; transition: box-shadow .2s, transform .2s, border-color .2s; }
        .gs-rule-card:hover { box-shadow: 0 8px 28px rgba(16,24,40,.1); transform: translateY(-2px); border-color: #c8d3de; }
        .gs-rule-num { font-size: 12px; font-weight: 800; letter-spacing: 1px; color: #94a3b8; margin-bottom: 14px; }
        .gs-rule-icon { width: 46px; height: 46px; border-radius: 12px; display: grid; place-items: center; margin-bottom: 16px; }
        .gs-rule-card h2 { font-family: var(--font-display), var(--font-body), system-ui, sans-serif; font-size: 19px; font-weight: 700; color: #101828; margin: 0 0 10px; line-height: 1.3; }
        .gs-rule-card p { font-size: 15px; color: #475467; margin: 0; line-height: 1.75; }

        /* İkon renkleri */
        .gs-rule-card:nth-child(1) .gs-rule-icon { background: #fef2f2; color: #ef4444; }
        .gs-rule-card:nth-child(2) .gs-rule-icon { background: #f0fdf4; color: #16a34a; }
        .gs-rule-card:nth-child(3) .gs-rule-icon { background: #fffbeb; color: #d97706; }
        .gs-rule-card:nth-child(4) .gs-rule-icon { background: #FFF3ED; color: #2563eb; }
        .gs-rule-card:nth-child(5) .gs-rule-icon { background: #f0f9ff; color: #0284c7; }
        .gs-rule-card:nth-child(6) .gs-rule-icon { background: #faf5ff; color: #7c3aed; }

        /* ── İletişim şeridi ── */
        .gs-contact { background: #101828; border-radius: 14px; padding: 24px 28px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; margin-bottom: 32px; }
        .gs-contact-left { display: flex; align-items: center; gap: 14px; }
        .gs-contact-icon { width: 44px; height: 44px; border-radius: 11px; background: rgba(255,255,255,0.1); color: #9db4cb; display: grid; place-items: center; flex-shrink: 0; }
        .gs-contact-left b { font-size: 15px; color: #fff; display: block; margin-bottom: 3px; }
        .gs-contact-left span { font-size: 14px; color: #9db4cb; }
        .gs-contact-mail { display: inline-flex; align-items: center; gap: 8px; padding: 11px 20px; background: #DB3000; color: #fff; border-radius: 9px; font-size: 14px; font-weight: 700; transition: background .15s; text-decoration: none; white-space: nowrap; }
        .gs-contact-mail:hover { background: #AD2300; }

        /* ── Footer ── */
        .gs-footer { background: #fff; border-top: 1px solid #e6eaf0; }
        .gs-footer-inner { max-width: 1180px; margin: 0 auto; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; color: #8793a2; }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .gs-rules { grid-template-columns: 1fr; }
          .gs-hero h1 { white-space: normal; font-size: clamp(26px, 6.4vw, 34px); }
          .gs-hero { padding: 44px 0 36px; }
          .gs-hero-stats { gap: 24px; }
          .gs-contact { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 480px) {
          .gs-main { padding: 36px 16px 56px; }
          .gs-header-inner, .gs-hero-inner { padding: 0 16px; }
          .gs-rule-card { padding: 22px; }
        }
      `}</style>

      <div className="gs-page">

        {/* Header */}
        <header className="gs-header">
          <div className="gs-header-inner">
            <Link href="/" className="gs-logo" aria-label="Motomototo ana sayfa">
              <span className="gs-logo-mark">M</span>
              <span>MOTOMOT<span style={{ color: "#DB3000" }}>OTO</span><small>ARAÇ PAZARYERİ</small></span>
            </Link>
            <Link href="/" className="gs-back">
              <ArrowLeft size={14} /> Ana sayfa
            </Link>
          </div>
        </header>

        {/* Hero */}
        <div className="gs-hero">
          <div className="gs-hero-inner">
            <div className="gs-eyebrow">Güvenli alım satım rehberi</div>
            <h1>Güvenli alım satım için <em>altı temel kural</em></h1>
            <p>Motomototo&apos;da alıcı ve satıcı güvenliğini korumak için hazırlanan temel işlem standartları.</p>
            <div className="gs-hero-stats">
              <div className="gs-stat"><strong>%100</strong><span>Şeffaf ilan politikası</span></div>
              <div className="gs-stat"><strong>SSL</strong><span>Şifreli bağlantı</span></div>
              <div className="gs-stat"><strong>7/24</strong><span>Güvenlik bildirimi</span></div>
            </div>
          </div>
        </div>

        {/* İçerik */}
        <main className="gs-main">
          <div className="gs-rules">

            <div className="gs-rule-card">
              <div className="gs-rule-num">01</div>
              <div className="gs-rule-icon"><ShieldAlert size={22} /></div>
              <h2>Ön ödeme ve kapora göndermeyin</h2>
              <p>Aracı görmeden, ruhsat ve şasi numarasını doğrulamadan satıcıya kapora veya ayırtma bedeli göndermeyin. Tüm ödemeleri noter devriyle eş zamanlı yapın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">02</div>
              <div className="gs-rule-icon"><BadgeCheck size={22} /></div>
              <h2>Onaylı kurumsal galeri rozetini tercih edin</h2>
              <p>Ticaret Bakanlığı yetki belgesi ve vergi levhası doğrulanmış <strong>&quot;✓ Onaylı Galeri&quot;</strong> rozetli kurumsal mağazaları tercih edin. Rozetsiz ilanlarda ek doğrulama yapın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">03</div>
              <div className="gs-rule-icon"><FileSearch size={22} /></div>
              <h2>TSE belgeli ekspertiz yaptırın</h2>
              <p>Satın almadan önce bağımsız ve TSE hizmet yeterlilik belgeli merkezlerde ekspertiz yaptırın. TRAMER ve kilometre kayıtlarını doğrulayın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">04</div>
              <div className="gs-rule-icon"><Lock size={22} /></div>
              <h2>Güvenli ödeme sistemini kullanın</h2>
              <p>Araç bedelini elden nakit ödemeyin veya şahıs hesaplarına göndermeyin. Ödemeyi noter devriyle eş zamanlı çalışan banka Güvenli Ödeme Sistemi üzerinden yapın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">05</div>
              <div className="gs-rule-icon"><Building2 size={22} /></div>
              <h2>Resmi belgeleri kontrol edin</h2>
              <p>Araç ruhsatı, sigorta poliçesi ve muayene belgelerini satın almadan önce mutlaka inceleyin. Sahte belge şüphesinde işlemi durdurun ve bize bildirin.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">06</div>
              <div className="gs-rule-icon"><HandshakeIcon size={22} /></div>
              <h2>Güvenli buluşma noktaları</h2>
              <p>Araç teslimi için noter önü, banka şubesi veya resmi galeri alanı gibi kalabalık ve güvenli yerleri tercih edin. Issız ve tanımadığınız yerlerde buluşmaktan kaçının.</p>
            </div>

          </div>

          {/* İletişim */}
          <div className="gs-contact">
            <div className="gs-contact-left">
              <span className="gs-contact-icon"><ShieldCheck size={20} /></span>
              <div>
                <b>Şüpheli ilan veya güvenlik bildirimi</b>
                <span>Durumu bize yazın; ilanı inceleyip gerekli işlemi yapalım.</span>
              </div>
            </div>
            <a href="mailto:destek@motomototo.com.tr" className="gs-contact-mail">
              <Mail size={15} /> destek@motomototo.com.tr
            </a>
          </div>

          <div style={{textAlign:"center"}}>
            <Link href="/" className="gs-back">
              <ArrowLeft size={14} /> İlanlara dön
            </Link>
          </div>
        </main>

        {/* Footer */}
        <footer className="gs-footer">
          <div className="gs-footer-inner">
            <span>© 2026 Motomototo · Güvenli alım satım</span>
            <span>Türkiye · TL</span>
          </div>
        </footer>

      </div>
    </>
  );
}
