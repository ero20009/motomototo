// Bu dosya artık bir SUNUCU bileşenidir ('use client' yok):
// statik bölümler tarayıcıya JavaScript olarak gönderilmez.
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ChevronDown, Heart, Plus, Search, ShieldCheck } from "lucide-react";
import { ExplorerProvider } from "./components/ExplorerProvider";
import SearchPanel from "./components/SearchPanel";
import Listings from "./components/Listings";
import MobileMenu from "./components/MobileMenu";

export default function Home() {
  return (
    <>
      <div className="topline">
        <div className="wrap topline-inner">
          <span>Türkiye’nin araç ilan platformu</span>
          <div>
            <a href="#guven">Güvenli alışveriş</a>
            <a href="#yardim">Yardım</a>
            <span>TR <ChevronDown size={12} aria-hidden /></span>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="wrap nav">
          <Link className="logo" href="/" aria-label="Motomototo ana sayfa">
            <span className="logo-mark">M</span>
            <span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span>
          </Link>
          <nav aria-label="Ana menü">
            <a className="active" href="#ilanlar">Araç bul</a>
            <a href="#ilanlar">Vitrin ilanları</a>
            <a href="#kurumsal">Kurumsal</a>
            <a href="#guven">Nasıl çalışır?</a>
          </nav>
          <div className="nav-actions">
            <button type="button" className="login">Giriş yap</button>
            <a className="sell" href="#ilanver"><Plus size={17} aria-hidden /> Ücretsiz ilan ver</a>
            <MobileMenu />
          </div>
        </div>
      </header>

      <main id="icerik">
        <ExplorerProvider>
          <section className="hero">
            <div className="hero-bg" aria-hidden="true">
              {/* LCP görseli: öncelikli yüklenir, AVIF/WebP'ye çevrilir, ekrana göre boyutlanır */}
              <Image
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1920&q=75"
                alt=""
                fill
                priority
                sizes="100vw"
              />
            </div>
            <div className="wrap hero-content">
              <div className="eyebrow"><span /> YENİ NESİL ARAÇ İLAN PLATFORMU</div>
              <h1>Doğru araç,<br /><em>doğru yerde.</em></h1>
              <p>
                Türkiye genelindeki araç ilanlarını tek platformda inceleyin, karşılaştırın
                ve satıcılarla güvenle iletişime geçin.
              </p>
              <div className="hero-note"><ShieldCheck size={17} aria-hidden /> Şeffaf ilan. Kolay arama. Güvenli iletişim.</div>
            </div>
            <div className="wrap search-wrap">
              <SearchPanel />
            </div>
          </section>

          <section className="wrap trust-row" id="guven" aria-label="Neden Motomototo">
            <div>
              <span className="trust-icon"><ShieldCheck aria-hidden /></span>
              <span><b>Şeffaf ilanlar</b><small>Fiyat, kilometre ve araç bilgileri net</small></span>
            </div>
            <div>
              <span className="trust-icon"><Search aria-hidden /></span>
              <span><b>Hızlı arama</b><small>Marka, model ve şehre göre filtreleyin</small></span>
            </div>
            <div>
              <span className="trust-icon"><BadgeCheck aria-hidden /></span>
              <span><b>Kurumsal vitrin</b><small>Galeriler için profesyonel mağaza sayfası</small></span>
            </div>
            <div>
              <span className="trust-icon"><Heart aria-hidden /></span>
              <span><b>Favori listesi</b><small>Beğendiğiniz ilanları kaydedin</small></span>
            </div>
          </section>

          <Listings />
        </ExplorerProvider>

        <section className="dealer" id="kurumsal">
          <div className="wrap dealer-inner">
            <div>
              <div className="eyebrow">MOTOMOTOTO KURUMSAL</div>
              <h2>Galeriniz için<br /><em>dijital vitrin.</em></h2>
              <p>
                Otomotiv profesyonelleri için markanızı öne çıkaran ve ilanlarınızın
                görünürlüğünü artıran kurumsal çözümler sunuyoruz.
              </p>
              <a href="#ilanver" className="dealer-link">Kurumsal çözümleri inceleyin <ArrowRight size={16} aria-hidden /></a>
            </div>
            <div className="dealer-art">
              <div className="dealer-stat"><strong>360°</strong><span>Markanıza özel mağaza sayfası</span></div>
              <div className="dealer-car">
                <Image
                  src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1400&q=80"
                  alt="Kurumsal vitrin için premium otomobil"
                  width={1100}
                  height={800}
                  sizes="(min-width: 900px) 550px, 100vw"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="yardim">
        <div className="wrap footer-main">
          <div className="footer-brand">
            <Link className="logo light" href="/" aria-label="Motomototo ana sayfa">
              <span className="logo-mark">M</span>
              <span>MOTOMOTOTO<small>ARAÇ PAZARYERİ</small></span>
            </Link>
            <p>Türkiye’nin yeni nesil araç ilan platformu.</p>
          </div>
          <div>
            <b>Keşfet</b>
            <a href="#ilanlar">Otomobil ilanları</a>
            <a href="#ilanlar">SUV &amp; 4x4</a>
            <a href="#ilanlar">Ticari araçlar</a>
          </div>
          <div>
            <b>Motomototo</b>
            <a href="#kurumsal">Hakkımızda</a>
            <a href="#guven">Güvenli alışveriş</a>
            <a href="#yardim">İletişim</a>
          </div>
          <div>
            <b>Satıcılar</b>
            <a href="#ilanver">Ücretsiz ilan ver</a>
            <a href="#kurumsal">Kurumsal üyelik</a>
            <a href="#yardim">Yardım merkezi</a>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© 2026 Motomototo. Tüm hakları saklıdır.</span>
          <span>Türkiye · TL / EUR</span>
        </div>
      </footer>

      <div id="ilanver" className="floating-note">
        <span><Plus size={16} aria-hidden /></span> İlan verme ve üyelik özellikleri çok yakında hizmetinizde.
      </div>
    </>
  );
}
