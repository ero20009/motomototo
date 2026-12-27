import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "KVKK ve Gizlilik Aydınlatma Metni",
  description:
    "Motomototo KVKK ve GDPR aydınlatma metni: işlenen kişisel veriler, saklama ve güvenlik önlemleri ile başvuru haklarınız hakkında ayrıntılı bilgi.",
  alternates: { canonical: "/kvkk" },
  openGraph: {
    title: "KVKK ve Gizlilik Aydınlatma Metni | Motomototo",
    description:
      "Kişisel verilerin işlenmesi, saklanması ve haklarınız hakkında bilgilendirme.",
    url: "/kvkk",
  },
  twitter: {
    card: "summary_large_image",
    title: "KVKK ve Gizlilik Aydınlatma Metni | Motomototo",
    description:
      "Kişisel verilerin işlenmesi, saklanması ve haklarınız hakkında bilgilendirme.",
    images: ["/og-banner.jpg"],
  },
};

const s = {
  h2: {
    fontSize: 17,
    fontWeight: 800,
    color: "#101828",
    margin: "0 0 8px",
  } as const,
  p: {
    fontSize: 14,
    color: "#455468",
    lineHeight: 1.8,
    margin: 0,
  } as const,
  card: {
    background: "#fff",
    border: "1px solid #e6eaf0",
    borderRadius: 14,
    padding: "24px 26px",
  } as const,
};

export default function KvkkPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#f6f8fb", color: "#1d2938", fontFamily: "var(--font-body, system-ui, sans-serif)" }}>
      <header style={{ background: "#fff", borderBottom: "1px solid #e6eaf0" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", padding: "0 24px", height: 72, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/" aria-label="Motomototo ana sayfa" style={{ display: "flex", alignItems: "center", gap: 10, color: "#101828", fontSize: 18, fontWeight: 800, letterSpacing: "-0.5px", textDecoration: "none" }}>
            <span style={{ width: 36, height: 36, borderRadius: 9, background: "#DB3000", color: "#fff", display: "grid", placeItems: "center", fontSize: 18, fontWeight: 800, fontStyle: "italic" }}>M</span>
            <span>
              MOTOMOT<span style={{ color: "#DB3000" }}>OTO</span>
              <small style={{ display: "block", fontSize: 8, letterSpacing: 2, color: "#8793a2", fontWeight: 700, marginTop: 1 }}>ARAÇ PAZARYERİ</small>
            </span>
          </Link>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "8px 16px", background: "#f1f5f9", border: "1px solid #e2e8f0", color: "#455468", borderRadius: 8, fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
            ← Ana Sayfa
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "44px 24px 64px" }}>
        <p style={{ fontSize: 11, letterSpacing: 2.5, fontWeight: 800, color: "#DB3000", margin: "0 0 8px" }}>
          YASAL BİLGİLENDİRME
        </p>
        <h1 style={{ fontSize: 34, fontWeight: 800, color: "#101828", letterSpacing: "-1px", margin: "0 0 10px" }}>
          KVKK ve GDPR Aydınlatma Metni
        </h1>
        <p style={{ fontSize: 14, color: "#5f6d7e", margin: "0 0 28px", lineHeight: 1.7 }}>
          Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu ve Avrupa Birliği Genel Veri Koruma Tüzüğü kapsamında hazırlanmıştır.
        </p>

        <div style={{ display: "grid", gap: 16 }}>
          <section style={s.card}>
            <h2 style={s.h2}>1. Veri Sorumlusu</h2>
            <p style={s.p}>
              <strong>Motomototo Araç Pazaryeri</strong> (&ldquo;Platform&rdquo;) olarak, 6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;) ve Avrupa Birliği Genel Veri Koruma Tüzüğü (&ldquo;GDPR&rdquo;) kapsamında kişisel verilerinizin güvenliğine önem veriyoruz.
            </p>
          </section>

          <section style={s.card}>
            <h2 style={s.h2}>2. İşlenen Kişisel Veriler ve Amaçları</h2>
            <ul style={{ margin: 0, paddingLeft: 20, color: "#455468", fontSize: 14, lineHeight: 1.9 }}>
              <li><strong>Kimlik ve iletişim bilgileri:</strong> Ad, soyad, telefon numarası ve e-posta adresi; üyelik doğrulaması ve alıcı-satıcı iletişiminin sağlanması amacıyla işlenir.</li>
              <li><strong>Kurumsal doğrulama belgeleri:</strong> Galeri ve yetkili satıcı başvurularında yüklenen vergi levhası ve Ticaret Bakanlığı yetki belgesi; yalnızca kurumsal hesap onayı için şifreli ve dış erişime kapalı depolama alanlarında saklanır.</li>
              <li><strong>İlan ve görsel verileri:</strong> Yüklenen araç fotoğrafları, konum ve teknik bilgiler; ilan yayını ve CDN üzerinden hızlı gösterim amacıyla işlenir.</li>
            </ul>
          </section>

          <section style={s.card}>
            <h2 style={s.h2}>3. Verilerin Saklanması ve Güvenliği</h2>
            <p style={s.p}>
              Tüm kullanıcı verileri satır bazlı erişim kontrolü (RLS) ve şifreli iletişim protokolleri (SSL/TLS) ile korunmaktadır. Kurumsal doğrulama evrakları üçüncü kişilerle paylaşılmaz ve herkese açık alanlarda yayınlanmaz.
            </p>
          </section>

          <section style={s.card}>
            <h2 style={s.h2}>4. Mesaj Denetimi ve Veri Erişimi</h2>
            <p style={s.p}>
              Platformdaki alıcı-satıcı mesajları yalnızca bir şikâyet incelemesi kapsamında ve yalnızca gerekli ölçüde yöneticiler tarafından okunabilir. Genel mesaj görüntüleme yapılmaz; tüm erişim kayıtlara işlenir.
            </p>
          </section>

          <section style={s.card}>
            <h2 style={s.h2}>5. Haklarınız ve Başvuru</h2>
            <p style={s.p}>
              KVKK&rsquo;nın 11. maddesi uyarınca verilerinizin silinmesini, düzeltilmesini veya bilgi talep etmeyi istediğiniz her an hesap ayarlarınızdan veya{" "}
              <a href="mailto:destek@motomototo.com.tr" style={{ color: "#DB3000", fontWeight: 700 }}>destek@motomototo.com.tr</a>{" "}
              adresi üzerinden gerçekleştirebilirsiniz.
            </p>
          </section>
        </div>

        <div style={{ marginTop: 28, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/guvenli-alisveris" style={{ padding: "11px 18px", background: "#fff", border: "1px solid #e2e8f0", color: "#455468", borderRadius: 8, fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
            Güvenli alım satım kılavuzu
          </Link>
          <Link href="/" style={{ padding: "11px 18px", background: "#101828", color: "#fff", borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: "none" }}>
            İlanlara dön
          </Link>
        </div>
      </main>

      <footer style={{ background: "#fff", borderTop: "1px solid #e6eaf0" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, fontSize: 12, color: "#8793a2" }}>
          <span>© 2026 Motomototo · KVKK</span>
          <span>Türkiye · TL</span>
        </div>
      </footer>
    </div>
  );
}
