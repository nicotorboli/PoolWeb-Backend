import type { NextConfig } from "next";

// URL del backend. Hardcodeada para que las rewrites de Next siempre apunten al lugar correcto,
// sin depender de env vars de Vercel que se evalúan en build time.
// Si en algún momento cambia la URL del backend, actualizar acá y hacer push.
const BACKEND_URL = "https://pollbackend-mz8g.onrender.com";

const nextConfig: NextConfig = {
  // Proxea todo el tráfico API a través de Vercel para ocultar la URL del backend.
  // El cliente solo ve pool-web-backend.vercel.app/api/* en lugar de ir directo a Render.
  async rewrites() {
    return [
      // Rutas de la API → backend (sin el prefijo /api)
      { source: "/api/:path*", destination: `${BACKEND_URL}/:path*` },
      // OAuth de Spring (paths fijos del framework)
      { source: "/oauth2/:path*", destination: `${BACKEND_URL}/oauth2/:path*` },
      { source: "/login/:path*", destination: `${BACKEND_URL}/login/:path*` },
    ];
  },
};

export default nextConfig;
