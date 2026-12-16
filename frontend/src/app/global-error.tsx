"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          fontFamily: "system-ui, sans-serif",
          background: "#F9F9FE",
          color: "#002A54",
          textAlign: "center",
          padding: 16,
        }}
      >
        <h1 style={{ margin: 0 }}>Terjadi kesalahan</h1>
        <p style={{ margin: 0, color: "#43474F" }}>Aplikasi gagal dimuat. Silakan coba lagi.</p>
        <button
          onClick={() => reset()}
          style={{
            background: "#002A54",
            color: "#fff",
            border: 0,
            borderRadius: 999,
            padding: "12px 24px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Coba Lagi
        </button>
      </body>
    </html>
  );
}
