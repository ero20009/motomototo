"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Sayfa hatası:", error);
  }, [error]);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f6f8fb",
        padding: "40px 16px",
        color: "var(--ink, #1d2938)",
        fontFamily: "var(--font-body, system-ui, sans-serif)",
      }}
    >
      <div
        style={{
          maxWidth: 520,
          width: "100%",
          background: "#fff",
          border: "1px solid #e6eaf0",
          borderRadius: 16,
          padding: "44px 32px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: "#DB3000",
            color: "#fff",
            display: "inline-grid",
            placeItems: "center",
            fontSize: 28,
            fontWeight: 800,
            fontStyle: "italic",
            marginBottom: 18,
          }}
        >
          M
        </div>
        <p style={{ fontSize: 12, letterSpacing: 2, fontWeight: 800, color: "#DB3000", margin: "0 0 10px" }}>
          BİR SORUN OLUŞTU
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#101828", margin: "0 0 10px", letterSpacing: "-0.5px" }}>
          Sayfa yüklenemedi
        </h1>
        <p style={{ fontSize: 15, color: "#5f6d7e", lineHeight: 1.7, margin: "0 0 26px" }}>
          Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin. Sorun sürerse ana
          sayfadan devam edebilirsiniz.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={reset}
            style={{
              padding: "12px 22px",
              background: "#DB3000",
              color: "#fff",
              border: "none",
              borderRadius: 9,
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Tekrar dene
          </button>
          <Link
            href="/"
            style={{
              padding: "12px 22px",
              background: "#f1f5f9",
              border: "1px solid #e2e8f0",
              color: "#455468",
              borderRadius: 9,
              fontWeight: 600,
              fontSize: 14,
              textDecoration: "none",
            }}
          >
            Ana sayfaya dön
          </Link>
        </div>
      </div>
    </main>
  );
}
