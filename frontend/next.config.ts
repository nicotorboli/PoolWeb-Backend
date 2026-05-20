import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8080";

const nextConfig: NextConfig = {
  // Proxea todo el tráfico API a través de Vercel para ocultar la URL del backend.
  // El cliente solo ve pool-web-backend.vercel.app/api/* en lugar de pollbackend-mz8g.onrender.com/*
  async rewrites() {
    return [
      // Rutas de la API → backend
      { source: "/api/:path*", destination: `${BACKEND_URL}/:path*` },
      // OAuth de Spring (paths fijos del framework)
      { source: "/oauth2/:path*", destination: `${BACKEND_URL}/oauth2/:path*` },
      { source: "/login/:path*", destination: `${BACKEND_URL}/login/:path*` },
    ];
  },
};

export default nextConfig;
