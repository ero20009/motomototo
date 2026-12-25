import type { Metadata } from "next";
import LegalShell from "../components/LegalShell";

export const metadata: Metadata = {
  title: "Üyelik Sözleşmesi",
  description:
    "Motomototo üyelik sözleşmesi: üyelik koşulları, hesap güvenliği, ilan kuralları, ücretlendirme, sorumluluk ve fesih hakkında tarafların hak ve yükümlülükleri.",
  alternates: { canonical: "/uyelik-sozlesmesi" },
  openGraph: {
    title: "Üyelik Sözleşmesi | Motomototo",
    description: "Motomototo üyelik sözleşmesinin koşulları ve tarafların yükümlülükleri.",
    url: "/uyelik-sozlesmesi",
  },
  twitter: {
    card: "summary_large_image",
    title: "Üyelik Sözleşmesi | Motomototo",
    description: "Motomototo üyelik sözleşmesinin koşulları ve tarafların yükümlülükleri.",
    images: ["/og-banner.jpg"],
  },
};

export default function MembershipAgreementPage() {
  return (
    <LegalShell
      eyebrow="YASAL"
      title="Üyelik Sözleşmesi"
      intro="Bu sözleşme, Motomototo platformuna üye olan kişiler ile platform arasındaki hak ve yükümlülükleri düzenler."
    >
      <section className="lp-card">
        <h2>1. Taraflar</h2>
        <p>
          Bu sözleşme, Motomototo platformunu işleten taraf ile platforma üye olan
          gerçek veya tüzel kişi (&ldquo;Üye&rdquo;) arasında elektronik ortamda
          kurulmuştur. Üyelik işlemini tamamlayan kişi bu sözleşmeyi okuduğunu ve
          kabul ettiğini beyan eder.
        </p>
      </section>

      <section className="lp-card">
        <h2>2. Üyelik ve hesap güvenliği</h2>
        <ul>
          <li>Üyelik için verilen bilgilerin doğru ve güncel olması zorunludur.</li>
          <li>Hesap şifresi kişiye özeldir; üçüncü kişilerle paylaşılmamalıdır.</li>
          <li>Hesapta gerçekleşen işlemlerden üye sorumludur.</li>
          <li>Yetkisiz kullanım şüphesinde durum derhal platforma bildirilmelidir.</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>3. Hizmetler ve ücretler</h2>
        <p>
          Motomototo araç ilanlarının yayınlandığı bir platformdur. Bireysel
          hesaplara 1 ücretsiz ilan hakkı tanınır. Kurumsal hesaplar ve ileride
          sunulabilecek ek hizmetlerin kapsamı ile ücretleri ilgili sayfalarda
          duyurulur.
        </p>
        <p>
          Platform, alıcı ile satıcı arasındaki satış sözleşmesinin tarafı değildir;
          ödeme ve teslimden sorumlu tutulamaz.
        </p>
      </section>

      <section className="lp-card">
        <h2>4. Üyenin yükümlülükleri</h2>
        <ul>
          <li>İlanlarda gerçek ve güncel araç bilgileri paylaşmak</li>
          <li>Yalnızca yayınlama hakkına sahip olduğu fotoğraf ve içerikleri kullanmak</li>
          <li><a href="/ilan-yayin-kurallari">İlan Yayın Kuralları</a>na ve yürürlükteki mevzuata uymak</li>
          <li>Üçüncü kişilerin haklarını ihlal eden paylaşımlarda bulunmamak</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>5. İçerik ve lisans</h2>
        <p>
          Üye tarafından yüklenen ilan metni, fotoğraf ve bilgilerin platform
          üzerinde yayınlanması için ücretsiz, süresiz ve devredilebilir bir
          kullanım hakkı verilir. İçeriğin hak sahibi olmayan kişilerce
          yüklenmesinden üye sorumludur.
        </p>
      </section>

      <section className="lp-card">
        <h2>6. Sorumluluğun sınırlandırılması</h2>
        <p>
          Platform, ilanlardaki bilgilerin doğruluğunu garanti etmez. Alıcı ve
          satıcı, işlem öncesi aracı ve belgeleri bizzat kontrol etmekle yükümlüdür.
          Platformun, hizmet kesintisi veya veri kaybından doğabilecek dolaylı
          zararlardaki sorumluluğu yürürlükteki hukukun izin verdiği ölçüde
          sınırlıdır.
        </p>
      </section>

      <section className="lp-card">
        <h2>7. Askıya alma ve fesih</h2>
        <p>
          Platform, kurallara aykırı üyeliklerin hesabını geçici olarak askıya
          alabilir veya kapatabilir. Üye, hesabının kapatılmasını platform
          üzerinden veya destek e-posta adresi üzerinden talep edebilir.
        </p>
      </section>

      <section className="lp-card">
        <h2>8. Uygulanacak hukuk</h2>
        <p>
          Bu sözleşmeden doğan uyuşmazlıklarda Türkiye Cumhuriyeti hukuku
          uygulanır. Sözleşmede yapılacak değişiklikler platformda yayımlandığı
          tarihte yürürlüğe girer.
        </p>
      </section>
    </LegalShell>
  );
}
