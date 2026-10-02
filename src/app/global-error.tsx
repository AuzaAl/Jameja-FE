"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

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

  // This replaces the root layout, so it must render its own <html>/<body>.
  return (
    <html lang="id">
      <body
        style={{
          display: "flex",
          minHeight: "100dvh",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: "28rem" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "8px" }}>
            Aplikasi gagal dimuat
          </h1>
          <p style={{ color: "#666", fontSize: "0.875rem", marginBottom: "16px" }}>
            Kesalahan fatal terjadi sebelum antarmuka siap.
          </p>
          <button
            onClick={reset}
            style={{
              padding: "10px 18px",
              borderRadius: "9999px",
              border: "1px solid #ddd",
              background: "#111",
              color: "#fff",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Coba lagi
          </button>
        </div>
      </body>
    </html>
  );
}
