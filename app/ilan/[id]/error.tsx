"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ListingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("İlan sayfası hatası:", error.message);
  }, [error]);

  return (
    <main className="vd-page">
      <div className="msj-state">
        <span className="msj-state-icon">!</span>
        <h1>İlan şu an yüklenemedi</h1>
        <p>Sunucuya ulaşılamadı veya geçici bir hata oluştu. Lütfen tekrar deneyin.</p>
        <div className="msj-state-actions">
          <button type="button" className="vd-btn primary" onClick={reset}>
            Tekrar dene
          </button>
          <Link href="/" className="vd-btn secondary">
            Ana sayfa
          </Link>
        </div>
      </div>
    </main>
  );
}
