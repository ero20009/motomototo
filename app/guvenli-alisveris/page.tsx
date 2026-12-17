import Link from "next/link";

export default function SafeShoppingPage() {
  const cardStyle: React.CSSProperties = {
    backgroundColor: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "16px",
    padding: "24px",
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#050811", color: "#f8fafc", padding: "48px 16px", fontFamily: "system-ui, -apple-system, sans-serif", lineHeight: 1.6 }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #1e293b", paddingBottom: "20px", marginBottom: "28px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Alıcı ve Satıcı Rehberi
            </span>
            <h1 style={{ fontSize: "28px", fontWeight: 800, margin: "4px 0 0 0" }}>Güvenli Alışveriş Kuralları</h1>
          </div>
          <Link href="/" style={{ padding: "10px 16px", backgroundColor: "#1e293b", color: "#f8fafc", borderRadius: "10px", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}>
            ← Ana Sayfa
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "28px" }}>
          <div style={cardStyle}>
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#34d399", marginBottom: "8px" }}>1. Kapora Göndermeyin</h2>
            <p style={{ fontSize: "14px", color: "#cbd5e1", margin: 0 }}>
              Aracı fiziken görmeden, ruhsat ve şasi numarasını doğrulamadan hiçbir satıcıya &ldquo;kapora&rdquo;, &ldquo;yol parası&rdquo; veya &ldquo;ilan ayırtma bedeli&rdquo; adı altında ön ödeme yapmayın.
            </p>
          </div>

          <div style={cardStyle}>
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#60a5fa", marginBottom: "8px" }}>2. Onaylı Kurumsal Rozetine Dikkat Edin</h2>
            <p style={{ fontSize: "14px", color: "#cbd5e1", margin: 0 }}>
              Kurumsal mağazalarda <strong>&ldquo;✓ Onaylı Galeri&rdquo;</strong> rozeti ve Ticaret Bakanlığı Yetki Belgesi numarası bulunan satıcıları tercih edin.
            </p>
          </div>

          <div style={cardStyle}>
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#fbbf24", marginBottom: "8px" }}>3. TSE Belgeli Ekspertiz Yaptırın</h2>
            <p style={{ fontSize: "14px", color: "#cbd5e1", margin: 0 }}>
              Satın alma öncesinde aracı bağımsız ve TSE hizmet yeterlilik belgesine sahip bir oto ekspertiz merkezinde kontrol ettirin; TRAMER ve kilometre kayıtlarını sorgulayın.
            </p>
          </div>

          <div style={cardStyle}>
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#c084fc", marginBottom: "8px" }}>4. Noter ve Güvenli Ödeme Sistemi</h2>
            <p style={{ fontSize: "14px", color: "#cbd5e1", margin: 0 }}>
              Araç bedelini elden nakit veya şahıs dışı hesaplara değil; noter satışı ile eş zamanlı çalışan banka <strong>Güvenli Ödeme Sistemi</strong> üzerinden gerçekleştirin.
            </p>
          </div>
        </div>

        <div style={{ ...cardStyle, textAlign: "center", fontSize: "14px", color: "#94a3b8" }}>
          Şüpheli bir ilan veya satıcı fark ettiğinizde <strong>destek@motomototo.com.tr</strong> adresinden bize anında bildirebilirsiniz.
        </div>
      </div>
    </div>
  );
}
