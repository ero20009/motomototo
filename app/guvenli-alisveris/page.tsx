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
        .gs-page { min-height: 100vh; background: #f6f8fb; color: #1d2938; font-family: var(--font-body, system-ui, sans-serif); }

        /* ── Header ── */
        .gs-header { background: #fff; border-bottom: 1px solid #e6eaf0; }
        .gs-header-inner { max-width: 1180px; margin: 0 auto; padding: 0 24px; height: 72px; display: flex; align-items: center; justify-content: space-between; }
        .gs-logo { display: flex; align-items: center; gap: 10px; color: #101828; font-size: 18px; font-weight: 800; letter-spacing: -.5px; text-decoration: none; }
        .gs-logo-mark { width: 36px; height: 36px; border-radius: 9px; background: #DB3000; color: #fff; display: grid; place-items: center; font-size: 18px; font-weight: 800; font-style: italic; flex-shrink: 0; }
        .gs-logo small { display: block; font-size: 8px; letter-spacing: 2px; color: #8793a2; font-weight: 700; margin-top: 1px; }
        .gs-back { display: inline-flex; align-items: center; gap: 7px; padding: 8px 16px; background: #f1f5f9; border: 1px solid #e2e8f0; color: #455468; border-radius: 8px; font-size: 13px; font-weight: 600; transition: background .15s, color .15s; text-decoration: none; }
        .gs-back:hover { background: #e2e8f0; color: #101828; }

        /* ── Hero ── */
        .gs-hero { background: #101828; padding: 60px 0 50px; }
        .gs-hero-inner { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
        .gs-eyebrow { font-size: 11px; letter-spacing: 2.5px; font-weight: 800; color: #90aec9; text-transform: uppercase; display: flex; align-items: center; gap: 10px; margin-bottom: 18px; }
        .gs-eyebrow::before { content: ""; width: 22px; height: 2px; background: #DB3000; flex-shrink: 0; }
        .gs-hero h1 { font-size: 48px; font-weight: 800; color: #ffffff; margin: 0 0 16px; letter-spacing: -1.5px; line-height: 1.1; }
        .gs-hero h1 em { font-style: normal; color: #6ea8ff; }
        .gs-hero p { font-size: 16px; color: #c4d3e2; max-width: 540px; line-height: 1.75; margin: 0 0 32px; }
        .gs-hero-stats { display: flex; gap: 40px; flex-wrap: wrap; padding-top: 28px; border-top: 1px solid rgba(255,255,255,0.12); }
        .gs-stat strong { font-size: 22px; font-weight: 800; color: #fff; display: block; }
        .gs-stat span { font-size: 12px; color: #90aec9; margin-top: 3px; display: block; }

        /* ── Ana içerik ── */
        .gs-main { max-width: 1180px; margin: 0 auto; padding: 52px 24px 72px; }

        /* ── Kural kartları ── */
        .gs-rules { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 36px; }
        .gs-rule-card { background: #fff; border: 1px solid #D5D9E0; border-radius: 14px; padding: 28px; transition: box-shadow .2s, transform .2s, border-color .2s; }
        .gs-rule-card:hover { box-shadow: 0 8px 28px rgba(16,24,40,.1); transform: translateY(-2px); border-color: #c8d3de; }
        .gs-rule-num { font-size: 11px; font-weight: 800; letter-spacing: 1.5px; color: #c8d3de; margin-bottom: 14px; }
        .gs-rule-icon { width: 46px; height: 46px; border-radius: 12px; display: grid; place-items: center; margin-bottom: 16px; }
        .gs-rule-card h2 { font-size: 15px; font-weight: 800; color: #101828; margin: 0 0 10px; }
        .gs-rule-card p { font-size: 13.5px; color: #5f6d7e; margin: 0; line-height: 1.7; }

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
        .gs-contact-icon { width: 44px; height: 44px; border-radius: 11px; background: rgba(255,255,255,0.1); color: #90aec9; display: grid; place-items: center; flex-shrink: 0; }
        .gs-contact-left b { font-size: 14px; color: #fff; display: block; margin-bottom: 3px; }
        .gs-contact-left span { font-size: 13px; color: #90aec9; }
        .gs-contact-mail { display: inline-flex; align-items: center; gap: 8px; padding: 11px 20px; background: #DB3000; color: #fff; border-radius: 9px; font-size: 13px; font-weight: 700; transition: background .15s; text-decoration: none; white-space: nowrap; }
        .gs-contact-mail:hover { background: #AD2300; }

        /* ── Footer ── */
        .gs-footer { background: #fff; border-top: 1px solid #e6eaf0; }
        .gs-footer-inner { max-width: 1180px; margin: 0 auto; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 12px; color: #8793a2; }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .gs-rules { grid-template-columns: 1fr; }
          .gs-hero h1 { font-size: 34px; }
          .gs-hero { padding: 44px 0 36px; }
          .gs-hero-stats { gap: 24px; }
          .gs-contact { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 480px) {
          .gs-hero h1 { font-size: 28px; }
          .gs-main { padding: 36px 16px 56px; }
          .gs-header-inner, .gs-hero-inner { padding: 0 16px; }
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
              <ArrowLeft size={14} /> Ana Sayfa
            </Link>
          </div>
        </header>

        {/* Hero — koyu lacivert, net beyaz yazı */}
        <div className="gs-hero">
          <div className="gs-hero-inner">
            <div className="gs-eyebrow">Güvenli Alım Satım Kılavuzu</div>
            <h1>Güvenli <em>alım satım</em><br />için 6 altın kural</h1>
            <p>Motomototo&apos;da alıcı ve satıcı güvenliğini korumak için belirlenen temel işlem standartları.</p>
            <div className="gs-hero-stats">
              <div className="gs-stat"><strong>%100</strong><span>Şeffaf ilan politikası</span></div>
              <div className="gs-stat"><strong>SSL</strong><span>Şifreli bağlantı</span></div>
              <div className="gs-stat"><strong>7/24</strong><span>Güvenlik desteği</span></div>
            </div>
          </div>
        </div>

        {/* İçerik — açık gri arka plan, beyaz kartlar */}
        <main className="gs-main">
          <div className="gs-rules">

            <div className="gs-rule-card">
              <div className="gs-rule-num">01</div>
              <div className="gs-rule-icon"><ShieldAlert size={22} /></div>
              <h2>Ön Ödeme ve Kapora Göndermeyin</h2>
              <p>Aracı fiziken görmeden, ruhsat ve şasi numarasını doğrulamadan hiçbir satıcıya kapora veya ayırtma bedeli altında ön ödeme yapmayın. Tüm ödemeleri noter devri ile eş zamanlı yapın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">02</div>
              <div className="gs-rule-icon"><BadgeCheck size={22} /></div>
              <h2>Onaylı Kurumsal Galeri Rozetini Tercih Edin</h2>
              <p>Ticaret Bakanlığı Yetki Belgesi ve vergi levhası doğrulanmış <strong>&quot;✓ Onaylı Galeri&quot;</strong> rozetli kurumsal mağazaları tercih edin. Rozetsiz ilanlar için ek doğrulama yapın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">03</div>
              <div className="gs-rule-icon"><FileSearch size={22} /></div>
              <h2>TSE Belgeli Ekspertiz Yaptırın</h2>
              <p>Satın alma öncesinde bağımsız ve TSE hizmet yeterlilik belgesine sahip merkezlerde ekspertiz yaptırarak TRAMER ve kilometre kayıtlarını doğrulayın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">04</div>
              <div className="gs-rule-icon"><Lock size={22} /></div>
              <h2>Güvenli Ödeme Sistemini Kullanın</h2>
              <p>Araç bedelini elden nakit veya şahıs dışı hesaplara değil; noter devri ile eş zamanlı çalışan banka Güvenli Ödeme Sistemi üzerinden ödeyin.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">05</div>
              <div className="gs-rule-icon"><Building2 size={22} /></div>
              <h2>Resmi Belgeleri Kontrol Edin</h2>
              <p>Araç ruhsatı, sigorta poliçesi ve muayene belgelerini satın almadan önce mutlaka inceleyin. Sahte belge şüphesinde işlemi durdurun ve bize bildirin.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">06</div>
              <div className="gs-rule-icon"><HandshakeIcon size={22} /></div>
              <h2>Güvenli Buluşma Noktaları</h2>
              <p>Araç teslimi için kalabalık ve güvenli lokasyonları (noter önü, banka şubesi, resmi galeri alanı) tercih edin. Izole ve tanımadığınız yerlerde buluşmaktan kaçının.</p>
            </div>

          </div>

          {/* İletişim */}
          <div className="gs-contact">
            <div className="gs-contact-left">
              <span className="gs-contact-icon"><ShieldCheck size={20} /></span>
              <div>
                <b>Şüpheli ilan veya güvenlik bildirimi</b>
                <span>7/24 güvenlik destek ekibimize ulaşabilirsiniz</span>
              </div>
            </div>
            <a href="mailto:destek@motomototo.com.tr" className="gs-contact-mail">
              <Mail size={15} /> destek@motomototo.com.tr
            </a>
          </div>

          <div style={{textAlign:"center"}}>
            <Link href="/" className="gs-back">
              <ArrowLeft size={14} /> İlanlara Dön
            </Link>
          </div>
        </main>

        {/* Footer */}
        <footer className="gs-footer">
          <div className="gs-footer-inner">
            <span>© 2026 Motomototo · Güvenli Alım Satım</span>
            <span>Türkiye · TL</span>
          </div>
        </footer>

      </div>
    </>
  );
}
