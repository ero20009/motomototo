import type { Metadata } from "next";
import Link from "next/link";
import LegalShell from "../components/LegalShell";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "Motomototo; bireysel satıcıların ve kurumsal galerilerin araç ilanlarını tek platformda buluşturan araç pazaryeridir. Nasıl çalıştığımızı öğrenin.",
  alternates: { canonical: "/hakkimizda" },
  openGraph: {
    title: "Hakkımızda | Motomototo",
    description:
      "Motomototo araç pazaryerinin amacı, ilkeleri ve hizmetleri: bireysel satıcılar ve belgeli galeriler tek vitrinde.",
    url: "/hakkimizda",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hakkımızda | Motomototo",
    description:
      "Motomototo'nun amacı ve ilkeleri: doğru araç bilgisi, belgeleri incelenen galerilere verilen onaylı rozet ve güvenli alım satım.",
    images: ["/og-banner.jpg"],
  },
};

export default function AboutPage() {
  return (
    <LegalShell
      eyebrow="HAKKIMIZDA"
      title="Hakkımızda"
      intro="Motomototo, araç almak ve satmak isteyenleri tek bir vitrinde buluşturan araç ilan platformudur."
    >
      <section className="lp-card">
        <h2>Kimiz?</h2>
        <p>
          Motomototo, bireysel satıcıların ve kurumsal galerilerin araç ilanlarını
          tek bir platformda toplar. Amacımız, araç arayanların doğru bilgiye
          hızlıca ulaşmasını ve satıcıların ilanlarını kolayca yayınlamasını
          sağlamaktır.
        </p>
        <p>
          Platform üzerinden yayınlanan ilanlar satıcıların kendi sorumluluğundadır.
          Motomototo aracı satmaz; alıcı ile satıcı arasında iletişim kurulmasına
          aracılık eder.
        </p>
      </section>

      <section className="lp-card">
        <h2>Neler sunuyoruz?</h2>
        <ul>
          <li>Bol fotoğraflı araç ilanları ve tek kartta net araç bilgileri</li>
          <li>Marka, model, fiyat, yıl, kilometre, il ve ilçeye göre gelişmiş arama</li>
          <li>Bireysel hesapla ücretsiz ilan hakkı</li>
          <li>Galeriler için kurumsal mağaza ve belge doğrulamasına dayalı rozet</li>
          <li>Favoriler ve kayıtlı aramalarla kolay takip</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>İlkelerimiz</h2>
        <ul>
          <li><strong>Şeffaflık:</strong> İlanlarda fiyat, kilometre ve araç bilgileri açıkça görünür.</li>
          <li><strong>Doğru bilgi:</strong> Kurallara uymayan ilanlar yayından kaldırılır.</li>
          <li><strong>Veri güvenliği:</strong> Kişisel veriler KVKK ve GDPR kapsamında korunur.</li>
          <li><strong>Kurumsal satıcı doğrulaması:</strong> Onaylı kurumsal rozet, yalnızca belgeleri incelenen galerilere verilir.</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>İletişim</h2>
        <p>
          Sorularınız, önerileriniz ve bildirimleriniz için{" "}
          <Link href="/iletisim">İletişim</Link> sayfamızı kullanabilir veya{" "}
          <a href="mailto:destek@motomototo.com.tr">destek@motomototo.com.tr</a>{" "}
          adresine yazabilirsiniz.
        </p>
      </section>

      <section className="lp-card">
        <h2>Yasal bilgiler</h2>
        <p>
          Platformu kullanırken geçerli kurallar{" "}
          <Link href="/kullanim-kosullari">Kullanım Koşulları</Link>,{" "}
          <Link href="/uyelik-sozlesmesi">Üyelik Sözleşmesi</Link> ve{" "}
          <Link href="/ilan-yayin-kurallari">İlan Yayın Kuralları</Link>{" "}
          sayfalarında yer alır.
        </p>
      </section>
    </LegalShell>
  );
}
