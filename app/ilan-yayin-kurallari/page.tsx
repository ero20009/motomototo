import type { Metadata } from "next";
import LegalShell from "../components/LegalShell";

export const metadata: Metadata = {
  title: "İlan Yayın Kuralları",
  description:
    "Motomototo ilan yayın kuralları: doğru araç bilgisi, fotoğraf standartları, yasaklı içerikler, kurumsal belge doğrulaması ve ihlallerde uygulanan yaptırımlar.",
  alternates: { canonical: "/ilan-yayin-kurallari" },
  openGraph: {
    title: "İlan Yayın Kuralları | Motomototo",
    description: "Motomototo'da ilan yayınlarken uyulması gereken kurallar.",
    url: "/ilan-yayin-kurallari",
  },
  twitter: {
    card: "summary_large_image",
    title: "İlan Yayın Kuralları | Motomototo",
    description: "Motomototo'da ilan yayınlarken uyulması gereken kurallar.",
    images: ["/og-banner.jpg"],
  },
};

export default function ListingRulesPage() {
  return (
    <LegalShell
      eyebrow="KURALLAR"
      title="İlan Yayın Kuralları"
      intro="Bu kurallar, ilanların güvenilir ve anlaşılır olması için hazırlanmıştır. Kurallara uymayan ilanlar yayından kaldırılabilir."
    >
      <section className="lp-card">
        <h2>1. Doğru bilgiler</h2>
        <ul>
          <li>Marka, model, yıl, kilometre, yakıt, vites ve fiyat bilgileri aracın gerçek durumunu yansıtmalıdır.</li>
          <li>Hasar, değişen veya boyanan parça bilgileri varsa doğru şekilde belirtilmelidir.</li>
          <li>Aynı araç için birden fazla ilan yayınlanmamalıdır.</li>
          <li>Satılan aracın ilanı en kısa sürede yayından kaldırılmalıdır.</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>2. Fotoğraf standartları</h2>
        <ul>
          <li>Fotoğraflar aracın kendisine ait ve güncel olmalıdır.</li>
          <li>Başka ilanlardan veya internetten alınan fotoğraflar kullanılmamalıdır.</li>
          <li>Araç net görünmeli; fotoğraflar aracı yanıltıcı şekilde göstermemelidir.</li>
          <li>İlan formunda istenen en az fotoğraf sayısına uyulmalıdır.</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>3. Yasaklı ilanlar</h2>
        <ul>
          <li>Yürürlükteki hukuka aykırı araç veya hizmet ilanları</li>
          <li>Çalıntı, kaçak veya devri mümkün olmayan araçlara ilişkin ilanlar</li>
          <li>Yanıltıcı fiyat, sahte kampanya veya cazip teklif vaadi içeren ilanlar</li>
          <li>Kredi, sigorta, ekspertiz gibi hizmetlerin reklamını içeren ilanlar</li>
          <li>Başlık, açıklama veya fotoğraflarda telefon, e-posta, sosyal medya hesabı veya dış bağlantı paylaşımı</li>
          <li>Küfür, hakaret veya kişilik haklarını ihlal eden ifadeler</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>4. Kurumsal satıcılar ve belge doğrulaması</h2>
        <ul>
          <li>Galeri hesapları başvuru sırasında vergi levhası ve Ticaret Bakanlığı yetki belgesi bilgilerini sunar.</li>
          <li>Belgeleri incelenen ve uygun bulunan galerilere ilanlarında kurumsal onay rozeti gösterilir.</li>
          <li>Belgeleri güncel olmayan veya doğrulanamayan hesapların rozeti kaldırılır.</li>
          <li>Kurumsal hesap üzerinden yalnızca galeriye ait araçlar yayınlanır.</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>5. Denetim ve yaptırımlar</h2>
        <p>
          Kurallara aykırı ilanlar, bildirim üzerine veya denetim sırasında
          incelenir. İhlalin durumuna göre ilan düzenletilir, yayından kaldırılır
          veya hesap geçici olarak sınırlandırılır. Tekrarlanan ihlallerde hesap
          kapatılabilir.
        </p>
        <p>
          Kurala aykırı ilanları{" "}
          <a href="mailto:destek@motomototo.com.tr">destek@motomototo.com.tr</a>{" "}
          adresine ilan numarasıyla birlikte bildirebilirsiniz.
        </p>
      </section>
    </LegalShell>
  );
}
