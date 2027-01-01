"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <html lang="tr">
      <body
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          padding: 24,
          textAlign: "center",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h2 style={{ margin: 0 }}>Beklenmeyen bir hata oluştu</h2>
        <p style={{ color: "#5a6b7d", maxWidth: 480 }}>
          Uygulama yüklenemedi. Lütfen sayfayı yenileyin.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            padding: "10px 18px",
            background: "#c1272d",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Yenile
        </button>
      </body>
    </html>
  );
}
