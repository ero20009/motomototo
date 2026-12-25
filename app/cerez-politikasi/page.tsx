import type { Metadata } from "next";
import LegalShell from "../components/LegalShell";

export const metadata: Metadata = {
  title: "Çerez Politikası",
  description:
    "Motomototo çerez politikası: sitede kullanılan çerez türleri, oturum ve güvenlik çerezleri, tarayıcıda saklanan veriler ve çerez tercihlerinizi yönetme yolları.",
  alternates: { canonical: "/cerez-politikasi" },
  openGraph: {
    title: "Çerez Politikası | Motomototo",
    description: "Motomototo sitesinde kullanılan çerezler ve tercihlerinizi yönetme yolları.",
    url: "/cerez-politikasi",
  },
  twitter: {
    card: "summary_large_image",
    title: "Çerez Politikası | Motomototo",
    description: "Motomototo sitesinde kullanılan çerezler ve tercihlerinizi yönetme yolları.",
    images: ["/og-banner.jpg"],
  },
};

export default function CookiePolicyPage() {
  return (
    <LegalShell
      eyebrow="YASAL"
      title="Çerez Politikası"
      intro="Bu politika, Motomototo sitesinde çerezlerin ve tarayıcıda saklanan yerel verilerin nasıl kullanıldığını açıklar."
    >
      <section className="lp-card">
        <h2>1. Çerez nedir?</h2>
        <p>
          Çerezler, ziyaret ettiğiniz web sitesi tarafından tarayıcınıza
          kaydedilen küçük veri dosyalarıdır. Çerezler; oturumun sürmesi, güvenlik
          ve tercihlerin hatırlanması için kullanılır.
        </p>
      </section>

      <section className="lp-card">
        <h2>2. Kullandığımız çerezler</h2>
        <ul>
          <li>
            <strong>Zorunlu oturum çerezleri:</strong> Üye girişi ve hesap
            güvenliği için gereklidir. Bu çerezler olmadan giriş ve ilan verme
            işlemleri çalışmaz.
          </li>
          <li>
            <strong>Güvenlik çerezleri:</strong> Oturum doğrulama ve kötüye
            kullanımı önleme amacıyla kullanılır.
          </li>
          <li>
            <strong>Tercih verileri:</strong> Favori ilanlar ve kayıtlı aramalar
            gibi tercihleriniz, çerez yerine tarayıcınızın yerel depolama alanında
            saklanır ve sunucuya gönderilmez.
          </li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>3. Analitik ve reklam çerezleri</h2>
        <p>
          Motomototo kendi reklam veya izleme çerezi kullanmaz. İleride analitik
          hizmeti eklenirse bu politika güncellenir ve gerekli durumlarda onayınız
          alınır.
        </p>
      </section>

      <section className="lp-card">
        <h2>4. Çerez tercihlerinizi yönetme</h2>
        <p>
          Tarayıcı ayarlarınızdan çerezleri silebilir veya engelleyebilirsiniz.
          Zorunlu çerezlerin engellenmesi halinde giriş, ilan verme ve mesajlaşma
          gibi işlevler çalışmayabilir. Tarayıcınızdaki yerel depolama verilerini
          de aynı menülerden temizleyebilirsiniz.
        </p>
      </section>

      <section className="lp-card">
        <h2>5. İletişim</h2>
        <p>
          Çerezler ve kişisel veriler hakkında ayrıntılı bilgi için{" "}
          <a href="/kvkk">KVKK ve Gizlilik</a> sayfasına bakabilir veya{" "}
          <a href="mailto:destek@motomototo.com.tr">destek@motomototo.com.tr</a>{" "}
          adresine yazabilirsiniz.
        </p>
      </section>
    </LegalShell>
  );
}
