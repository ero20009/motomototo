export default function HomePage() {
  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", textAlign: "center" }}>
      <h1>Motomototo Hoş Geldiniz</h1>
      <p>Ana sayfa yapım aşamasındadır. Diğer sayfalara aşağıdaki bağlantılardan ulaşabilirsiniz:</p>
      <div style={{ display: "flex", gap: "15px", justifyContent: "center", marginTop: "20px" }}>
        <a href="/giris">Giriş Yap</a>
        <a href="/ilan-ver">İlan Ver</a>
        <a href="/guvenli-alisveris">Güvenli Alışveriş</a>
        <a href="/kurumsal-basvuru">Kurumsal Başvuru</a>
      </div>
    </main>
  );
}
