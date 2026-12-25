import type { Metadata } from "next";
import Link from "next/link";
import LegalShell from "../components/LegalShell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "Motomototo ile iletişime geçin: destek e-posta adresi, kurumsal bilgiler ve ilan, üyelik, kurumsal başvuru konularında destek. Sorularınızı iletin.",
  alternates: { canonical: "/iletisim" },
  openGraph: {
    title: "İletişim | Motomototo",
    description: "Motomototo iletişim: destek e-postası, kurumsal bilgiler ve başvuru konuları.",
    url: "/iletisim",
  },
  twitter: {
    card: "summary_large_image",
    title: "İletişim | Motomototo",
    description:
      "Motomototo ile iletişime geçin: ilan, üyelik, kurumsal başvuru ve güvenlik bildirimleriniz için destek@motomototo.com.tr adresine yazın.",
    images: ["/og-banner.jpg"],
  },
};

export default function ContactPage() {
  return (
    <LegalShell
      eyebrow="İLETİŞİM"
      title="İletişim"
      intro="İlan, üyelik, kurumsal başvuru ve güvenlik bildirimleriniz için bize ulaşabilirsiniz."
    >
      <section className="lp-card">
        <h2>Destek</h2>
        <p>
          Sorularınızı{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a> adresine
          gönderebilirsiniz. E-postanıza ilgili ilan numarasını ve hesabınızın
          kayıtlı e-posta adresini eklemeniz yanıt süresini kısaltır.
        </p>
      </section>

      <section className="lp-card">
        <h2>Kurumsal bilgiler</h2>
        <ul>
          {SITE.company && <li><strong>Unvan:</strong> {SITE.company}</li>}
          {SITE.address && <li><strong>Adres:</strong> {SITE.address}</li>}
          {SITE.phone && (
            <li>
              <strong>Telefon:</strong>{" "}
              <a href={`tel:${SITE.phone.replace(/\s+/g, "")}`}>{SITE.phone}</a>
            </li>
          )}
          <li><strong>E-posta:</strong> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
          <li><strong>Web:</strong> motomototo.com.tr</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>Hangi konuda yazabilirsiniz?</h2>
        <ul>
          <li>İlan yayınlama ve ilan kaldırma talepleri</li>
          <li>Kurumsal galeri hesabı ve onaylı rozet başvuruları</li>
          <li>Hatalı veya kurala aykırı ilan bildirimleri</li>
          <li>KVKK kapsamındaki başvurular ve veri talepleri</li>
          <li>Teknik sorunlar ve öneriler</li>
        </ul>
      </section>

      <section className="lp-card">
        <h2>Faydalı sayfalar</h2>
        <p>
          <Link href="/sikca-sorulan-sorular">Sık Sorulan Sorular</Link> ·{" "}
          <Link href="/ilan-yayin-kurallari">İlan Yayın Kuralları</Link> ·{" "}
          <Link href="/guvenli-alisveris">Güvenli Alım Satım</Link> ·{" "}
          <Link href="/kvkk">KVKK ve Gizlilik</Link>
        </p>
      </section>
    </LegalShell>
  );
}
