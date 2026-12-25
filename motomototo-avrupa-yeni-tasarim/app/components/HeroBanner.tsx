"use client";

import "./HeroBanner.css";

/**
 * Ana sayfa üst banner'ı.
 * Araç fotoğrafı banner'ın arkasındadır; yazı ve arama formu fotoğrafın üstünde durur.
 * Arama formu ana sayfaya GET ile gider: /?q=...&brand=...&yearMin=...#ilanlar
 * Böylece mevcut filtre paneli aynı parametreleri uygular.
 */
export default function HeroBanner() {
  return (
    <section className="moto-hero">
      <img
        className="moto-hero-bg"
        src="/hero-banner-arac.webp"
        alt=""
        aria-hidden="true"
        width={1493}
        height={640}
        fetchPriority="high"
      />
      <div className="moto-hero-scrim" aria-hidden="true" />

      <div className="moto-hero-content">
        <div className="moto-hero-head">
          <span className="moto-eyebrow">
            TÜRKİYE&apos;NİN OTOMOBİL PAZARYERİ
          </span>

          <h1>
            Aradığın Araç
            <br />
            <span>Burada.</span>
          </h1>

          <p>
            Binlerce araç ilanını keşfet.
            Hayalindeki otomobile kolayca ulaş.
          </p>
        </div>

        <div className="moto-hero-actions">
          <form action="/#ilanlar" method="GET" className="moto-search">
            <div className="moto-search-field">
              <label htmlFor="hb-q">Ne arıyorsun?</label>
              <input
                id="hb-q"
                type="text"
                name="q"
                placeholder="Marka, model veya ilan numarası"
              />
            </div>

            <div className="moto-search-field">
              <label htmlFor="hb-brand">Marka</label>
              <select id="hb-brand" name="brand" defaultValue="">
                <option value="">Tüm markalar</option>
                <option>BMW</option>
                <option>Mercedes-Benz</option>
                <option>Volkswagen</option>
                <option>Renault</option>
                <option>Fiat</option>
              </select>
            </div>

            <div className="moto-search-field">
              <label htmlFor="hb-year">Model yılı</label>
              <select id="hb-year" name="yearMin" defaultValue="">
                <option value="">Tüm yıllar</option>
                <option>2025</option>
                <option>2024</option>
                <option>2023</option>
                <option>2022</option>
                <option>2021</option>
              </select>
            </div>

            <button type="submit">
              Ara <span>→</span>
            </button>
          </form>

          <div className="moto-hero-links">
            <a href="/#ilanlar">Tüm ilanlar →</a>
            <a href="/ilan-ver">Ücretsiz ilan ver →</a>
          </div>

          <div className="moto-hero-bottom">
            <span>Güvenilir ilanlar</span>
            <span>•</span>
            <span>Kolay araç arama</span>
            <span>•</span>
            <span>Türkiye genelinde</span>
          </div>
        </div>
      </div>
    </section>
  );
}
