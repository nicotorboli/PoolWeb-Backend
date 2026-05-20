"use client";

// Última red de seguridad: captura errores que ocurren incluso en el layout root.
// Tiene que renderizar su propio <html> y <body>.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          background: "oklch(0.13 0.01 60)",
          color: "oklch(0.96 0.02 80)",
          margin: 0,
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 400 }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
            Algo salió mal
          </h1>
          <p style={{ opacity: 0.7, marginBottom: "1.5rem" }}>
            Tuvimos un problema inesperado. Probá refrescar la página.
          </p>
          <button
            onClick={reset}
            style={{
              padding: "0.6rem 1.2rem",
              background: "oklch(0.78 0.14 80)",
              color: "oklch(0.15 0.02 60)",
              border: "none",
              borderRadius: "0.5rem",
              cursor: "pointer",
              fontSize: "1rem",
            }}
          >
            Reintentar
          </button>
          {error.digest && (
            <p
              style={{
                marginTop: "1rem",
                fontSize: "0.75rem",
                opacity: 0.4,
                fontFamily: "monospace",
              }}
            >
              {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
