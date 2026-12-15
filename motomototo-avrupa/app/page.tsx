import { supabase, type Ilan } from "../../lib/supabase";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ marka?: string; sehir?: string; q?: string }>;
};

const sayi = (n: number) => n.toLocaleString("tr-TR");

const css = [
  ':root{--bg:#f6f5f2;--yuzey:#fff;--yazi:#16181d;--soluk:#5d6470;--cizgi:#e3e1dc;--vurgu:#c8321e}',
  '@media (prefers-color-scheme:dark){:root{--bg:#101215;--yuzey:#181b20;--yazi:#f2f2f0;--soluk:#a3a9b3;--cizgi:#2a2e35;--vurgu:#ff6a4d}}',
  '*{box-sizing:border-box}',
  'html{scroll-behavior:smooth}',
  'body{margin:0;background:var(--bg);color:var(--yazi);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5}',
  'a{color:inherit}',
  'em{font-style:italic;color:var(--vurgu)}',
  '.ust-serit{display:flex;justify-content:space-between;gap:12px;padding:8px 5vw;font-size:13px;color:var(--soluk);border-bottom:1px solid var(--cizgi)}',
  '.ust-serit a{margin-left:16px;text-decoration:none}',
  '.nav{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 5vw;background:var(--yuzey);border-bottom:1px solid var(--cizgi);position:sticky;top:0;z-index:20}',
  '.logo{text-decoration:none;display:flex;flex-direction:column;line-height:1.1}',
  '.logo b{font-size:20px;letter-spacing:-0.02em}',
  '.logo small{font-size:10px;letter-spacing:0.12em;color:var(--soluk)}',
  '.nav nav{display:flex;gap:24px;font-size:14px}',
  '.nav nav a{text-decoration:none;color:var(--soluk)}',
  '.nav nav a:hover{color:var(--yazi)}',
  '.nav-sag{display:flex;gap:10px;align-items:center}',
  '.btn,.btn-ince{display:inline-flex;align-items:center;justify-content:center;padding:10px 18px;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none;cursor:pointer;border:1px solid transparent}',
  '.btn{background:var(--vurgu);color:#fff}',
  '.btn:hover{opacity:0.92}',
  '.btn-ince{border-color:var(--cizgi);background:transparent}',
  '.hero{padding:64px 5vw 48px;max-width:1100px;margin:0 auto}',
  '.etiket{font-size:12px;font-weight:700;letter-spacing:0.1em;color:var(--vurgu);margin:0 0 12px}',
  '.hero h1{font-size:clamp(32px,5vw,56px);line-height:1.1;margin:0 0 16px;letter-spacing:-0.03em}',
  '.alt{font-size:17px;color:var(--soluk);max-width:560px;margin:0 0 32px}',
  '.arama{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;background:var(--yuzey);padding:16px;border-radius:12px;border:1px solid var(--cizgi);align-items:end}',
  '.arama label{display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:600;color:var(--soluk)}',
  '.arama select,.arama input{padding:10px 12px;border-radius:8px;border:1px solid var(--cizgi);background:var(--bg);color:var(--yazi);font-size:14px}',
  '.ozellikler{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;padding:24px 5vw;border-top:1px solid var(--cizgi);border-bottom:1px solid var(--cizgi);background:var(--yuzey)}',
  '.ozellikler div{display:flex;flex-direction:column;gap:4px}',
  '.ozellikler span{font-size:13px;color:var(--soluk)}',
  '.bolum{padding:56px 5vw;max-width:1280px;margin:0 auto}',
  '.baslik{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:32px;flex-wrap:wrap}',
  '.baslik h2{font-size:clamp(24px,3vw,36px);margin:0;letter-spacing:-0.02em}',
  '.sayac{font-size:14px;color:var(--soluk)}',
  '.bos{padding:32px;text-align:center;background:var(--yuzey);border:1px solid var(--cizgi);border-radius:12px;color:var(--soluk)}',
  '.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:20px}',
  '.kart{background:var(--yuzey);border:1px solid var(--cizgi);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}',
  '.foto{position:relative;aspect-ratio:16/10;background:var(--cizgi)}',
  '.foto img{width:100%;height:100%;object-fit:cover;display:block}',
  '.rozet{position:absolute;top:10px;left:10px;background:var(--vurgu);color:#fff;font-size:11px;font-weight:700;padding:4px 8px;border-radius:6px}',
  '.kart-ic{padding:16px;display:flex;flex-direction:column;gap:4px}',
  '.kart-ic small{font-size:12px;color:var(--soluk);text-transform:uppercase;letter-spacing:0.05em}',
  '.kart-ic h3{margin:0 0 4px;font-size:18px}',
  '.ozet{margin:0;font-size:13px;color:var(--soluk)}',
  '.fiyat{margin:12px 0 0;font-size:19px;font-weight:700;color:var(--vurgu)}',
  '.kurumsal{margin:24px 5vw;padding:48px;background:var(--yuzey);border:1px solid var(--cizgi);border-radius:16px}',
  '.kurumsal h2{font-size:clamp(24px,3vw,36px);margin:0 0 12px}',
  '.kurumsal p{color:var(--soluk);max-width:540px;margin:0 0 24px}',
  '.yakinda{text-align:center;padding:56px 5vw;border-top:1px solid var(--cizgi)}',
  '.yakinda h2{margin:0 0 8px}',
  '.yakinda p{color:var(--soluk);margin:0}',
  'footer{background:var(--yuzey);border-top:1px solid var(--cizgi);padding:48px 5vw 24px}',
  '.foot-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:32px;margin-bottom:32px}',
  '.foot-grid div{display:flex;flex-direction:column;gap:8px}',
  '.foot-grid a,.foot-grid p{font-size:14px;color:var(--soluk);text-decoration:none;margin:0}',
  '.telif{font-size:13px;color:var(--soluk);border-top:1px solid var(--cizgi);padding-top:20px;margin:0}',
  '@media (max-width:720px){.nav nav{display:none}}'
].join('\n');

export default async function Home({ searchParams }: Props) {
  const { marka = "", sehir = "", q = "" } = await searchParams;

  let sorgu = supabase
    .from("ilanlar")
    .select("*")
    .eq("aktif", true)
    .order("olusturma_tarihi", { ascending: false });

  if (marka) sorgu = sorgu.eq("marka", marka);
  if (sehir) sorgu = sorgu.eq("sehir", sehir);
  const temiz = q.replace(/[%,_()]/g, " ").trim();
  if (temiz) sorgu = sorgu.ilike("model", `%${temiz}%`);

  const [{ data, error }, { data: secenekler }] = await Promise.all([
    sorgu,
    supabase.from("ilanlar").select("marka, sehir").eq("aktif", true),
  ]);

  const ilanlar = (data ?? []) as Ilan[];
  const markalar = [...new Set((secenekler ?? []).map((s) => s.marka))].sort();
  const sehirler = [...new Set((secenekler ?? []).map((s) => s.sehir))].sort();

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="ust-serit">
        <span>Türkiye&apos;nin otomobil pazaryeri</span>
        <span>
          <a href="#guven">Güvenli alışveriş</a>
          <a href="#yardim">Yardım</a>
        </span>
      </div>

      <header className="nav">
        <a href="#" className="logo">
          <b>Motomototo</b>
          <small>ARAÇ PAZARYERİ</small>
        </a>
        <nav>
          <a href="#ara">Araç bul</a>
          <a href="#ilanlar">Vitrin ilanları</a>
          <a href="#kurumsal">Kurumsal</a>
          <a href="#guven">Nasıl çalışır?</a>
        </nav>
        <div className="nav-sag">
          <a href="#ilanver" className="btn-ince">Giriş yap</a>
          <a href="#ilanver" className="btn">Ücretsiz ilan ver</a>
        </div>
      </header>

      <main>
        <section className="hero" id="ara">
          <p className="etiket">YENİ NESİL ARAÇ PAZARYERİ</p>
          <h1>
            Doğru araç, <em>doğru yerde.</em>
          </h1>
          <p className="alt">
            Aradığınız otomobili kolayca bulun. İlanları keşfedin, karşılaştırın
            ve satıcılarla güvenle iletişime geçin.
          </p>

          <form className="arama" method="get" action="#ilanlar">
            <label>
              Marka
              <select name="marka" defaultValue={marka}>
                <option value="">Tüm markalar</option>
                {markalar.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
            <label>
              Model / anahtar kelime
              <input name="q" defaultValue={q} placeholder="Örn. Corolla" />
            </label>
            <label>
              Şehir
              <select name="sehir" defaultValue={sehir}>
                <option value="">Tüm şehirler</option>
                {sehirler.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn">Araçları bul</button>
          </form>
        </section>

        <section className="ozellikler" id="guven">
          <div><b>Güven odaklı</b><span>Şeffaf ilan deneyimi</span></div>
          <div><b>Kolay keşif</b><span>Aradığınız araca hızlı ulaşın</span></div>
          <div><b>Kurumsal vitrin</b><span>Profesyonel satıcı alanı</span></div>
          <div><b>Favorileriniz</b><span>Beğendiklerinizi kaydedin</span></div>
        </section>

        <section className="bolum" id="ilanlar">
          <div className="baslik">
            <div>
              <p className="etiket">SİZİN İÇİN SEÇTİKLERİMİZ</p>
              <h2>
                Öne çıkan <em>ilanlar</em>
              </h2>
            </div>
            <span className="sayac">{ilanlar.length} ilan listeleniyor</span>
          </div>

          {error && (
            <p className="bos">
              İlanlar şu anda yüklenemedi. Lütfen biraz sonra tekrar deneyin.
            </p>
          )}

          {!error && ilanlar.length === 0 && (
            <p className="bos">
              Aramanıza uygun ilan bulunamadı.{" "}
              <a href="/#ilanlar">Tüm ilanları göster</a>
            </p>
          )}

          <div className="grid">
            {ilanlar.map((i) => (
              <article key={i.id} className="kart">
                <div className="foto">
                  {i.gorsel_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={i.gorsel_url}
                      alt={`${i.marka} ${i.model}`}
                      loading="lazy"
                    />
                  )}
                  {i.etiket && <span className="rozet">{i.etiket}</span>}
                </div>
                <div className="kart-ic">
                  <small>{i.marka}</small>
                  <h3>{i.model}</h3>
                  <p className="ozet">
                    {i.yil} · {sayi(i.km)} km
                  </p>
                  <p className="ozet">
                    {i.yakit} · {i.vites} · {i.sehir}
                  </p>
                  <p className="fiyat">{sayi(i.fiyat)} ₺</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="kurumsal" id="kurumsal">
          <div>
            <p className="etiket">MOTOMOTOTO KURUMSAL</p>
            <h2>
              İşinizi büyüten <em>dijital vitrin.</em>
            </h2>
            <p>
              Otomotiv profesyonelleri için markanızı öne çıkaran, ilanlarınızı
              daha görünür kılan kurumsal çözümler.
            </p>
            <a className="btn" href="mailto:kurumsal@motomototo.com.tr">
              Kurumsal çözümleri keşfedin
            </a>
          </div>
        </section>

        <section className="yakinda" id="ilanver">
          <h2>İlan verme çok yakında açılıyor</h2>
          <p>
            Haberdar olmak için bize yazın:{" "}
            <a href="mailto:info@motomototo.com.tr">info@motomototo.com.tr</a>
          </p>
        </section>
      </main>

      <footer id="yardim">
        <div className="foot-grid">
          <div>
            <b>Motomototo</b>
            <p>Türkiye&apos;nin yeni nesil otomobil pazaryeri.</p>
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
            <a href="mailto:info@motomototo.com.tr">İletişim</a>
          </div>
          <div>
            <b>Satıcılar</b>
            <a href="#ilanver">Ücretsiz ilan ver</a>
            <a href="#kurumsal">Kurumsal üyelik</a>
            <a href="mailto:info@motomototo.com.tr">Yardım merkezi</a>
          </div>
        </div>
        <p className="telif">© 2026 Motomototo. Tüm hakları saklıdır. · Türkiye</p>
      </footer>
    </>
  );
}

