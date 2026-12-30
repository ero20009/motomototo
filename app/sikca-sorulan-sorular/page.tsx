import type { Metadata } from "next";
import LegalShell from "../components/LegalShell";

export const metadata: Metadata = {
  title: "Sık Sorulan Sorular",
  description:
    "Motomototo sık sorulan sorular: ücretsiz ilan hakkı, ilan yayınlama adımları, kurumsal galeri hesabı, onaylı kurumsal satıcı rozeti ve iletişim hakkında yanıtlar.",
  alternates: { canonical: "/sikca-sorulan-sorular" },
  openGraph: {
    title: "Sık Sorulan Sorular | Motomototo",
    description: "Motomototo hakkında sık sorulan sorular ve yanıtları.",
    url: "/sikca-sorulan-sorular",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sık Sorulan Sorular | Motomototo",
    description: "Motomototo hakkında sık sorulan sorular ve yanıtları.",
    images: ["/og-banner.jpg"],
  },
};

export default function FaqPage() {
  return (
    <LegalShell
      eyebrow="YARDIM"
      title="Sık Sorulan Sorular"
      intro="Motomototo ile ilgili en sık sorulan sorular ve yanıtları aşağıda yer alır."
    >
      <section className="lp-card">
        <div className="lp-faq">
          <h3>İlan vermek ücretli mi?</h3>
          <p>Hayır. Bireysel hesaplarla ücretsiz ilan hakkı tanınır.</p>
        </div>
        <div className="lp-faq">
          <h3>Kaç ilan yayınlayabilirim?</h3>
          <p>Bireysel hesapla 1 ücretsiz ilan yayınlayabilirsiniz. Daha fazla ilan için kurumsal hesap başvurusu yapabilirsiniz.</p>
        </div>
        <div className="lp-faq">
          <h3>Nasıl ilan veririm?</h3>
          <p>&ldquo;İlan Ver&rdquo; düğmesine basın. Giriş yapmadıysanız giriş sayfasına yönlendirilirsiniz. Girişten sonra araç bilgilerini ve fotoğrafları ekleyerek ilanı yayınlayabilirsiniz.</p>
        </div>
        <div className="lp-faq">
          <h3>İlanım ne zaman yayınlanır?</h3>
          <p>Hesabınız yönetici onayıyla aktifleşir. Form eksiksiz doldurulduğunda ilanınız anında vitrine eklenir. Kurallara aykırı ilanlar inceleme sonrası yayından kaldırılabilir.</p>
        </div>
        <div className="lp-faq">
          <h3>Onaylı kurumsal satıcı ne demek?</h3>
          <p>Başvuruda vergi levhası ve Ticaret Bakanlığı yetki belgesi bilgilerini sunan, belgeleri incelenip uygun bulunan galerilere kurumsal onay rozeti verilir.</p>
        </div>
        <div className="lp-faq">
          <h3>Kurumsal galeri hesabı nasıl açılır?</h3>
          <p>&ldquo;Kurumsal Başvuru&rdquo; sayfasındaki formu doldurup belgelerinizi yükleyin. İnceleme sonrası hesabınız aktif edilir.</p>
        </div>
        <div className="lp-faq">
          <h3>Satıcının telefon numarasını nasıl görürüm?</h3>
          <p>Telefon numarası yalnızca giriş yapmış kullanıcılara gösterilir. İlan sayfasında giriş yaptıktan sonra numarayı görüntüleyebilirsiniz.</p>
        </div>
        <div className="lp-faq">
          <h3>Favorilerim nerede saklanır?</h3>
          <p>Beğendiğiniz ilanları kalp simgesiyle kaydedebilirsiniz. Favori listesi tarayıcınızda saklanır.</p>
        </div>
        <div className="lp-faq">
          <h3>İlanımı nasıl kaldırırım?</h3>
          <p>Hesabınızdaki panelden ilanınızı yayından kaldırabilir (pasife alabilir) veya kalıcı olarak silebilirsiniz. Sorun yaşarsanız destek ekibine yazabilirsiniz.</p>
        </div>
        <div className="lp-faq">
          <h3>Kurala aykırı bir ilanı nasıl bildiririm?</h3>
          <p>İlan numarasıyla birlikte <a href="mailto:destek@motomototo.com.tr">destek@motomototo.com.tr</a> adresine yazmanız yeterlidir.</p>
        </div>
      </section>
    </LegalShell>
  );
}
