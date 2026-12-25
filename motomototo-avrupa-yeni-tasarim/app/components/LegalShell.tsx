import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
};

export default function LegalShell({ eyebrow, title, intro, children }: Props) {
  return (
    <>
      <style>{`
        .lp-page { min-height: 100vh; background: #fff; color: #14141A; font-family: var(--font-body, system-ui, sans-serif); }
        .lp-header { background: #fff; border-bottom: 1px solid #D5DAE0; }
        .lp-header-inner { max-width: 1180px; margin: 0 auto; padding: 0 24px; height: 72px; display: flex; align-items: center; justify-content: space-between; }
        .lp-logo { display: flex; align-items: center; gap: 10px; color: #14141A; font-size: 18px; font-weight: 800; letter-spacing: -.5px; text-decoration: none; }
        .lp-logo-mark { width: 36px; height: 36px; border-radius: 9px; background: #FA3C00; color: #fff; display: grid; place-items: center; font-size: 18px; font-weight: 800; font-style: italic; flex-shrink: 0; }
        .lp-logo small { display: block; font-size: 8px; letter-spacing: 2px; color: #6b7280; font-weight: 700; margin-top: 1px; }
        .lp-back { display: inline-flex; align-items: center; gap: 7px; padding: 8px 16px; background: #fff; border: 1px solid #D5DAE0; color: #14141A; border-radius: 8px; font-size: 13px; font-weight: 600; text-decoration: none; }
        .lp-back:hover { border-color: #AD2300; color: #DB3000; }
        .lp-main { max-width: 900px; margin: 0 auto; padding: 44px 24px 64px; }
        .lp-eyebrow { font-size: 11px; letter-spacing: 2.5px; font-weight: 800; color: #DB3000; margin: 0 0 8px; }
        .lp-main h1 { font-size: 34px; font-weight: 800; color: #14141A; letter-spacing: -1px; margin: 0 0 10px; line-height: 1.15; }
        .lp-intro { font-size: 14px; color: #5f6d7e; margin: 0 0 28px; line-height: 1.7; }
        .lp-cards { display: grid; gap: 16px; }
        .lp-card { background: #fff; border: 1px solid #D5DAE0; border-radius: 14px; padding: 24px 26px; }
        .lp-card h2 { font-size: 17px; font-weight: 800; color: #14141A; margin: 0 0 8px; letter-spacing: -.2px; }
        .lp-card p { font-size: 14px; color: #455468; line-height: 1.8; margin: 0; }
        .lp-card p + p { margin-top: 10px; }
        .lp-card ul { margin: 0; padding-left: 20px; color: #455468; font-size: 14px; line-height: 1.9; }
        .lp-card a { color: #DB3000; font-weight: 700; }
        .lp-card a:hover { color: #AD2300; }
        .lp-faq { border-bottom: 1px solid #E6EAF0; padding: 16px 0; }
        .lp-faq:last-child { border-bottom: 0; padding-bottom: 0; }
        .lp-faq h3 { font-size: 15px; font-weight: 700; color: #14141A; margin: 0 0 6px; }
        .lp-faq p { font-size: 14px; color: #455468; line-height: 1.8; margin: 0; }
        .lp-actions { margin-top: 28px; display: flex; gap: 10px; flex-wrap: wrap; }
        .lp-actions a { padding: 11px 18px; border-radius: 8px; font-size: 13px; font-weight: 600; text-decoration: none; }
        .lp-actions .ghost { background: #fff; border: 1px solid #D5DAE0; color: #14141A; }
        .lp-actions .primary { background: #DB3000; color: #fff; font-weight: 700; }
        .lp-actions .primary:hover { background: #AD2300; }
        .lp-footer { background: #fff; border-top: 1px solid #D5DAE0; }
        .lp-footer-inner { max-width: 1180px; margin: 0 auto; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 12px; color: #6b7280; flex-wrap: wrap; }
        .lp-footer-inner a { color: #5f6d7e; text-decoration: none; }
        .lp-footer-inner a:hover { color: #DB3000; }
        @media (max-width: 640px) {
          .lp-main { padding: 32px 16px 48px; }
          .lp-main h1 { font-size: 27px; }
          .lp-header-inner, .lp-footer-inner { padding: 0 16px; }
          .lp-card { padding: 20px; }
        }
      `}</style>

      <div className="lp-page">
        <header className="lp-header">
          <div className="lp-header-inner">
            <Link href="/" className="lp-logo" aria-label="Motomototo ana sayfa">
              <span className="lp-logo-mark">M</span>
              <span>
                MOTOMOT<span style={{ color: "#FA3C00" }}>OTO</span>
                <small>ARAÇ PAZARYERİ</small>
              </span>
            </Link>
            <Link href="/" className="lp-back">← Ana Sayfa</Link>
          </div>
        </header>

        <main className="lp-main">
          <p className="lp-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="lp-intro">{intro}</p>
          <div className="lp-cards">{children}</div>
          <div className="lp-actions">
            <Link href="/" className="primary">İlanlara dön</Link>
            <Link href="/iletisim" className="ghost">İletişim</Link>
          </div>
        </main>

        <footer className="lp-footer">
          <div className="lp-footer-inner">
            <span>© 2026 Motomototo</span>
            <span>
              <Link href="/kvkk">KVKK</Link> · <Link href="/kullanim-kosullari">Kullanım koşulları</Link> · <Link href="/cerez-politikasi">Çerez politikası</Link>
            </span>
          </div>
        </footer>
      </div>
    </>
  );
}
