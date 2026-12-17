import Link from "next/link";

export default function KvkkPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 text-slate-200 leading-relaxed">
      <div className="mb-8 border-b border-slate-800 pb-5 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">Yasal Bilgilendirme</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">KVKK ve GDPR Aydınlatma Metni</h1>
        </div>
        <Link href="/" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold">
          ← Ana Sayfa
        </Link>
      </div>

      <div className="space-y-6 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 text-sm text-slate-300">
        <section>
          <h2 className="text-lg font-bold text-white mb-2">1. Veri Sorumlusu</h2>
          <p>
            <strong>Motomototo Araç Pazaryeri</strong> (&ldquo;Platform&rdquo;) olarak, 6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;) ve Avrupa Birliği Genel Veri Koruma Tüzüğü (&ldquo;GDPR&rdquo;) kapsamında kişisel verilerinizin güvenliğine önem veriyoruz.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white mb-2">2. İşlenen Kişisel Veriler ve Amaçları</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Kimlik ve İletişim Bilgileri:</strong> Ad, soyad, telefon numarası ve e-posta adresi; üyelik doğrulaması ve alıcı-satıcı iletişiminin sağlanması amacıyla işlenir.</li>
            <li><strong>Kurumsal Doğrulama Belgeleri:</strong> Galeri ve yetkili satıcı başvurularında yüklenen Vergi Levhası ve Ticaret Bakanlığı Yetki Belgesi; yalnızca kurumsal hesap onayı için şifreli ve dış erişime kapalı depolama alanlarında saklanır.</li>
            <li><strong>İlan ve Görsel Verileri:</strong> Yüklenen araç fotoğrafları, konum ve teknik bilgiler; ilan yayını ve CDN üzerinden hızlı gösterim amacıyla işlenir.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white mb-2">3. Verilerin Saklanması ve Güvenliği</h2>
          <p>
            Tüm kullanıcı verileri satır bazlı erişim kontrolü (RLS) ve şifreli iletişim protokolleri (SSL/TLS) ile korunmaktadır. Kurumsal doğrulama evrakları üçüncü kişilerle kesinlikle paylaşılmaz ve herkese açık ağlarda yayınlanmaz.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white mb-2">4. Haklarınız ve Başvuru</h2>
          <p>
            KVKK&rsquo;nın 11. maddesi uyarınca verilerinizin silinmesini, düzeltilmesini veya bilgi talep etmeyi istediğiniz her an hesap ayarlarınızdan veya <strong>destek@motomototo.com.tr</strong> adresi üzerinden gerçekleştirebilirsiniz.
          </p>
        </section>
      </div>
    </div>
  );
}
