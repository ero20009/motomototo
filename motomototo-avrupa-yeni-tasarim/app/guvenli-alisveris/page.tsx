import Link from "next/link";

export default function SafeShoppingPage() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#060913", color: "#e2e8f0", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      {/* Kurumsal Üst Çubuk (Ana Sayfa ile Birebir Uyumlu) */}
      <header style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", backgroundColor: "#090d1a" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "#fff" }}>
            <span style={{ width: "28px", height: "28px", borderRadius: "7px", backgroundColor: "#2563eb", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "15px" }}>
              M
            </span>
            <span style={{ fontWeight: 800, fontSize: "16px", letterSpacing: "0.02em" }}>
              MOTOMOT<span style={{ color: "#3b82f6" }}>OTO</span>
            </span>
          </Link>

          <Link href="/" style={{ padding: "7px 14px", backgroundColor: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#cbd5e1", borderRadius: "8px", fontSize: "12px", fontWeight: 500, textDecoration: "none" }}>
            ← İlanlara Dön
          </Link>
        </div>
      </header>

      {/* Kompakt İçerik Alanı */}
      <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 20px" }}>
        <div style={{ marginBottom: "24px" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            GÜVENLİK PROTOKOLÜ
          </span>
          <h1 style={{ fontSize: "22px", fontWeight: 700, color: "#ffffff", margin: "4px 0 6px 0" }}>
            Güvenli Alışveriş Kuralları
          </h1>
          <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>
            Motomototo üzerinde alıcı ve satıcı güvenliğini korumak için belirlenen temel işlem standartları.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "14px", marginBottom: "20px" }}>
          <div style={{ backgroundColor: "#0c1222", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "18px 20px" }}>
            <h2 style={{ fontSize: "14px", fontWeight: 600, color: "#34d399", margin: "0 0 6px 0" }}>
              01. Ön Ödeme ve Kapora Göndermeyin
            </h2>
            <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
              Aracı fiziken görmeden, ruhsat ve şasi numarasını doğrulamadan hiçbir satıcıya kapora veya ayırtma bedeli altında ön ödeme yapmayın.
            </p>
          </div>

          <div style={{ backgroundColor: "#0c1222", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "18px 20px" }}>
            <h2 style={{ fontSize: "14px", fontWeight: 600, color: "#60a5fa", margin: "0 0 6px 0" }}>
              02. Onaylı Kurumsal Galeri Rozeti
            </h2>
            <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
              Ticaret Bakanlığı Yetki Belgesi ve vergi levhası doğrulanmış <strong>&ldquo;✓ Onaylı Galeri&rdquo;</strong> rozetli kurumsal mağazaları tercih edin.
            </p>
          </div>

          <div style={{ backgroundColor: "#0c1222", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "18px 20px" }}>
            <h2 style={{ fontSize: "14px", fontWeight: 600, color: "#fbbf24", margin: "0 0 6px 0" }}>
              03. TSE Belgeli Ekspertiz Kontrolü
            </h2>
            <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
              Satın alma öncesinde bağımsız ve TSE hizmet yeterlilik belgesine sahip merkezlerde ekspertiz yaptırarak TRAMER ve kilometre kayıtlarını doğrulayın.
            </p>
          </div>

          <div style={{ backgroundColor: "#0c1222", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "18px 20px" }}>
            <h2 style={{ fontSize: "14px", fontWeight: 600, color: "#a78bfa", margin: "0 0 6px 0" }}>
              04. Noter ve Güvenli Ödeme Sistemi
            </h2>
            <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>
              Araç bedelini elden nakit veya şahıs dışı hesaplara değil; noter devri ile eş zamanlı çalışan banka Güvenli Ödeme Sistemi üzerinden ödeyin.
            </p>
          </div>
        </div>

        <div style={{ backgroundColor: "#0c1222", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", fontSize: "12px", color: "#94a3b8" }}>
          <span>Şüpheli ilan veya güvenlik bildirimi için destek ekibimize ulaşabilirsiniz.</span>
          <strong style={{ color: "#e2e8f0" }}>destek@motomototo.com.tr</strong>
        </div>
      </main>
    </div>
  );
}

