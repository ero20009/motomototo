import Link from "next/link";
export default function NotFound() {
  return (
    <main
      className="wrap"
      style={{ padding: "80px 0", textAlign: "center", color: "var(--ink)" }}
    >
      <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--navy)", marginBottom: 8 }}>
        İlan bulunamadı
      </h1>
      <p style={{ color: "var(--muted)", fontSize: 15, marginBottom: 24 }}>
        Bu ilan yayından kaldırılmış veya satılmış olabilir.
      </p>
      <Link
        href="/"
        style={{
          padding: "12px 20px",
          background: "var(--red)",
          color: "#fff",
          borderRadius: 8,
          fontWeight: 700,
        }}
      >
        Ana sayfaya dön
      </Link>
    </main>
  );
}
