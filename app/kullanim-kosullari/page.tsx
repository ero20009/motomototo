import type { Metadata } from "next";
import LegalShell from "../components/LegalShell";

export const metadata: Metadata = {
  title: "Kullanım Koşulları",
  description:
    "Motomototo kullanım koşulları: platformun kullanımı, yasaklı davranışlar, ilan içeriklerinin sorumluluğu, hizmet değişiklikleri ve iletişim hakkında bilgiler.",
  alternates: { canonical: "/kullanim-kosullari" },
  openGraph: {
    title: "Kullanım Koşulları | Motomototo",
    description: "Motomototo platformunun kullanımına ilişkin koşullar.",
    url: "/kullanim-kosullari",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kullanım Koşulları | Motomototo",
    description: "Motomototo platformunun kullanımına ilişkin koşullar.",
    images: ["/og-banner.jpg"],
  },
};

export default function TermsPage() {
  return (
    <LegalShell
      eyebrow="YASAL"
      title="Kullanım Koşulları"
      intro="Motomototo platformunu kullanan herkes bu koşulları kabul etmiş sayılır. Platformu kullanmadan önce lütfen okuyun."
    >
      <section className="lp-card">
        <h2>1. Koşulların kabulü</h2>
        <p>
          Platforma erişen, üye olan veya ilanları inceleyen herkes bu kullanım
          koşullarına uymayı kabul eder. Koşulların tamamına katılmıyorsanız
          platformu kullanmayınız.
        </p>
      </section>

      <section className="lp-card">
        <h2>2. Hizmetin kapsamı</h2>
        <p>
          Motomototo, araç ilanlarının yayınlanmasını ve aranmasını sağlayan bir
          platformdur. İlan sahipleri satıcıdır; platform satış işlemine taraf
          değildir. Hizmetin kesintisiz veya hatasız olacağı taahhüt edilmez;
          bakım ve güncelleme nedeniyle erişim geçici olarak kısıtlanabilir.
        </p>
      </section>

      <section className="lp-card">
        <h2>3. Yasaklı davranışlar</h2>
        <ul>
          <li>Yanıltıcı, yanlış veya başkasına ait bilgi ve fotoğraf paylaşmak</li>
          <li>Yürürlükteki hukuka aykırı araç veya ilan yayınlamak</li>
          <li>Platformun altyapısına zarar vermek, veri kazımak veya güvenlik önlemlerini aşmaya çalışmak</li>
          <li>Diğer kullanıcılara istenmeyen mesaj veya reklam göndermek</li>
          <li>İlan başlığı, açıklaması veya fotoğraflarında iletişim bilgisi veya bağlantı yayınlamak</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>4. İlan içeriklerinin sorumluluğu</h2>
        <p>
          İlan içeriklerinin doğruluğu satıcının sorumluluğundadır. Platform,
          kurallara aykırı içerikleri önceden bildirim yapmaksızın kaldırabilir ve
          ilgili hesabı sınırlandırabilir.
        </p>
      </section>

      <section className="lp-card">
        <h2>5. Fikri mülkiyet</h2>
        <p>
          Motomototo adı, logosu, tasarımı ve yazılımı platforma aittir. İzinsiz
          kopyalanamaz veya ticari amaçla kullanılamaz. Üyelerin yüklediği
          içeriklerin hakları ilgili üyede kalır.
        </p>
      </section>

      <section className="lp-card">
        <h2>6. Değişiklikler ve iletişim</h2>
        <p>
          Platform bu koşulları gerekli gördüğünde güncelleyebilir. Güncel metin
          bu sayfada yayımlanır. Sorularınız için{" "}
          <a href="mailto:destek@motomototo.com.tr">destek@motomototo.com.tr</a>{" "}
          adresine yazabilirsiniz.
        </p>
      </section>
    </LegalShell>
  );
}
