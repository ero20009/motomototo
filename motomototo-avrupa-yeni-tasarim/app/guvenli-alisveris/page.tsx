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
        .gs-page { min-height: 100vh; background: #0a0f1e; color: #e2e8f0; font-family: var(--font-body, system-ui, sans-serif); }

        /* Header */
        .gs-header { background: #060b17; border-bottom: 1px solid rgba(255,255,255,0.07); }
        .gs-header-inner { max-width: 1180px; margin: 0 auto; padding: 0 24px; height: 72px; display: flex; align-items: center; justify-content: space-between; }
        .gs-logo { display: flex; align-items: center; gap: 10px; color: #fff; font-size: 18px; font-weight: 800; letter-spacing: -.5px; text-decoration: none; }
        .gs-logo-mark { width: 36px; height: 36px; border-radius: 9px; background: #d23a2f; color: #fff; display: grid; place-items: center; font-size: 18px; font-weight: 800; font-style: italic; flex-shrink: 0; }
        .gs-logo small { display: block; font-size: 8px; letter-spacing: 2px; color: #64748b; font-weight: 700; margin-top: 1px; }
        .gs-back { display: inline-flex; align-items: center; gap: 7px; padding: 8px 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #94a3b8; border-radius: 8px; font-size: 13px; font-weight: 600; transition: background .15s, color .15s; }
        .gs-back:hover { background: rgba(255,255,255,0.1); color: #fff; }

        /* Hero */
        .gs-hero { background: linear-gradient(135deg, #060b17 0%, #0d1a30 50%, #060b17 100%); padding: 64px 0 52px; border-bottom: 1px solid rgba(255,255,255,0.07); position: relative; overflow: hidden; }
        .gs-hero::before { content: ""; position: absolute; top: -80px; right: -80px; width: 400px; height: 400px; background: radial-gradient(circle, rgba(210,58,47,.12) 0%, transparent 70%); pointer-events: none; }
        .gs-hero-inner { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
        .gs-eyebrow { font-size: 11px; letter-spacing: 2.5px; font-weight: 800; color: #94a3b8; text-transform: uppercase; display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
        .gs-eyebrow::before { content: ""; width: 20px; height: 2px; background: #fff; flex-shrink: 0; }
        .gs-hero h1 { font-size: 48px; font-weight: 800; color: #ffffff; margin: 0 0 18px; letter-spacing: -1.5px; line-height: 1.1; }
        .gs-hero h1 em { font-style: normal; color: #ffffff; border-bottom: 3px solid #d23a2f; padding-bottom: 2px; }
        .gs-hero p { font-size: 16px; color: #cbd5e1; max-width: 540px; line-height: 1.75; margin: 0 0 32px; }
        .gs-hero-stats { display: flex; gap: 40px; flex-wrap: wrap; padding-top: 28px; border-top: 1px solid rgba(255,255,255,0.1); }
        .gs-stat { display: flex; flex-direction: column; }
        .gs-stat strong { font-size: 24px; font-weight: 800; color: #ffffff; }
        .gs-stat span { font-size: 12px; color: #94a3b8; margin-top: 3px; letter-spacing: .3px; }

        /* Ana içerik */
        .gs-main { max-width: 1180px; margin: 0 auto; padding: 56px 24px 80px; }

        /* Kural kartları */
        .gs-rules { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 40px; }
        .gs-rule-card { background: #0d1424; border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; padding: 26px; transition: border-color .2s, transform .2s; }
        .gs-rule-card:hover { border-color: rgba(255,255,255,0.15); transform: translateY(-2px); }
        .gs-rule-num { font-size: 11px; font-weight: 800; letter-spacing: 1.5px; color: #334155; margin-bottom: 14px; }
        .gs-rule-icon { width: 44px; height: 44px; border-radius: 11px; display: grid; place-items: center; margin-bottom: 14px; flex-shrink: 0; }
        .gs-rule-card h2 { font-size: 15px; font-weight: 800; color: #f1f5f9; margin: 0 0 10px; letter-spacing: -.2px; }
        .gs-rule-card p { font-size: 13px; color: #64748b; margin: 0; line-height: 1.65; }

        /* Renk varyantları */
        .gs-rule-card:nth-child(1) .gs-rule-icon { background: rgba(210,58,47,.15); color: #f87171; }
        .gs-rule-card:nth-child(2) .gs-rule-icon { background: rgba(16,185,129,.12); color: #34d399; }
        .gs-rule-card:nth-child(3) .gs-rule-icon { background: rgba(251,191,36,.1); color: #fbbf24; }
        .gs-rule-card:nth-child(4) .gs-rule-icon { background: rgba(99,102,241,.12); color: #818cf8; }
        .gs-rule-card:nth-child(5) .gs-rule-icon { background: rgba(14,165,233,.12); color: #38bdf8; }
        .gs-rule-card:nth-child(6) .gs-rule-icon { background: rgba(168,85,247,.12); color: #c084fc; }
        .gs-rule-card:nth-child(1) h2 { color: #fca5a5; }
        .gs-rule-card:nth-child(2) h2 { color: #6ee7b7; }
        .gs-rule-card:nth-child(3) h2 { color: #fde68a; }
        .gs-rule-card:nth-child(4) h2 { color: #a5b4fc; }
        .gs-rule-card:nth-child(5) h2 { color: #7dd3fc; }
        .gs-rule-card:nth-child(6) h2 { color: #d8b4fe; }

        /* Alt bilgi şeridi */
        .gs-contact { background: #0d1424; border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; padding: 24px 28px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; margin-bottom: 32px; }
        .gs-contact-left { display: flex; align-items: center; gap: 14px; }
        .gs-contact-icon { width: 42px; height: 42px; border-radius: 10px; background: rgba(210,58,47,.15); color: #f87171; display: grid; place-items: center; flex-shrink: 0; }
        .gs-contact-left b { font-size: 14px; color: #f1f5f9; display: block; }
        .gs-contact-left span { font-size: 13px; color: #64748b; }
        .gs-contact-mail { display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; background: rgba(210,58,47,.15); border: 1px solid rgba(210,58,47,.3); color: #fca5a5; border-radius: 9px; font-size: 13px; font-weight: 700; transition: background .15s; }
        .gs-contact-mail:hover { background: rgba(210,58,47,.25); }

        /* Footer şeridi */
        .gs-footer { background: #060b17; border-top: 1px solid rgba(255,255,255,0.07); }
        .gs-footer-inner { max-width: 1180px; margin: 0 auto; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 12px; color: #334155; }

        /* Responsive */
        @media (max-width: 768px) {
          .gs-rules { grid-template-columns: 1fr; }
          .gs-hero h1 { font-size: 34px; }
          .gs-hero { padding: 44px 0 36px; }
          .gs-hero-stats { gap: 20px; }
          .gs-contact { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 480px) {
          .gs-hero h1 { font-size: 28px; }
          .gs-main { padding: 36px 16px 60px; }
          .gs-header-inner { padding: 0 16px; }
        }
      `}</style>

      <div className="gs-page">

        {/* Header */}
        <header className="gs-header">
          <div className="gs-header-inner">
            <Link href="/" className="gs-logo">
              <span className="gs-logo-mark">M</span>
              <span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span>
            </Link>
            <Link href="/" className="gs-back">
              <ArrowLeft size={14} /> Ana Sayfa
            </Link>
          </div>
        </header>

        {/* Hero */}
        <div className="gs-hero">
          <div className="gs-hero-inner">
            <div className="gs-eyebrow">GÜVENLİ ALIŞVERİŞ KILAVUZU</div>
            <h1>Güvenli <em>alışveriş</em><br />için 6 altın kural</h1>
            <p>Motomototo'da alıcı ve satıcı güvenliğini korumak için belirlenen temel işlem standartları.</p>
            <div className="gs-hero-stats">
              <div className="gs-stat"><strong>%100</strong><span>Şeffaf ilan politikası</span></div>
              <div className="gs-stat"><strong>SSL</strong><span>Şifreli bağlantı</span></div>
              <div className="gs-stat"><strong>7/24</strong><span>Güvenlik desteği</span></div>
            </div>
          </div>
        </div>

        {/* İçerik */}
        <main className="gs-main">
          <div className="gs-rules">

            <div className="gs-rule-card">
              <div className="gs-rule-num">01</div>
              <div className="gs-rule-icon"><ShieldAlert size={20} /></div>
              <h2>Ön Ödeme ve Kapora Göndermeyin</h2>
              <p>Aracı fiziken görmeden, ruhsat ve şasi numarasını doğrulamadan hiçbir satıcıya kapora veya ayırtma bedeli altında ön ödeme yapmayın. Tüm ödemeleri noter devri ile eş zamanlı yapın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">02</div>
              <div className="gs-rule-icon"><BadgeCheck size={20} /></div>
              <h2>Onaylı Kurumsal Galeri Rozetini Tercih Edin</h2>
              <p>Ticaret Bakanlığı Yetki Belgesi ve vergi levhası doğrulanmış <strong>"✓ Onaylı Galeri"</strong> rozetli kurumsal mağazaları tercih edin. Rozetsiz ilanlar için ek doğrulama yapın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">03</div>
              <div className="gs-rule-icon"><FileSearch size={20} /></div>
              <h2>TSE Belgeli Ekspertiz Yaptırın</h2>
              <p>Satın alma öncesinde bağımsız ve TSE hizmet yeterlilik belgesine sahip merkezlerde ekspertiz yaptırarak TRAMER ve kilometre kayıtlarını doğrulayın.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">04</div>
              <div className="gs-rule-icon"><Lock size={20} /></div>
              <h2>Güvenli Ödeme Sistemini Kullanın</h2>
              <p>Araç bedelini elden nakit veya şahıs dışı hesaplara değil; noter devri ile eş zamanlı çalışan banka Güvenli Ödeme Sistemi üzerinden ödeyin.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">05</div>
              <div className="gs-rule-icon"><Building2 size={20} /></div>
              <h2>Resmi Belgeleri Kontrol Edin</h2>
              <p>Araç ruhsatı, sigorta poliçesi ve muayene belgelerini satın almadan önce mutlaka inceleyin. Sahte belge şüphesinde işlemi durdurun ve bize bildirin.</p>
            </div>

            <div className="gs-rule-card">
              <div className="gs-rule-num">06</div>
              <div className="gs-rule-icon"><HandshakeIcon size={20} /></div>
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
            <Link href="/" className="gs-back" style={{display:"inline-flex"}}>
              <ArrowLeft size={14} /> İlanlara Dön
            </Link>
          </div>
        </main>

        {/* Footer */}
        <footer className="gs-footer">
          <div className="gs-footer-inner">
            <span>© 2026 Motomototo · Güvenli Alışveriş</span>
            <span>Türkiye · TL</span>
          </div>
        </footer>

      </div>
    </>
  );
}
