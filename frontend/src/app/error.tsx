"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mensajeAmigable } from "@/lib/errors";

// Captura cualquier error no manejado en client components.
// Si el error pasa el filtro de "amigable", lo mostramos; si no, mensaje genérico.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // En prod podríamos mandarlo a Sentry desde el cliente también.
    console.error("[error.tsx]", error);
  }, [error]);

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-12">
      <div className="max-w-md text-center space-y-6">
        <div className="inline-flex w-16 h-16 rounded-full bg-destructive/10 border border-destructive/30 items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Algo salió mal</h1>
          <p className="text-muted-foreground">{mensajeAmigable(error)}</p>
          {error.digest && (
            <p className="text-xs text-muted-foreground/60 font-mono pt-1">
              Código: {error.digest}
            </p>
          )}
        </div>

        <div className="flex gap-2 justify-center pt-2">
          <Button onClick={reset} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Reintentar
          </Button>
          <Link href="/">
            <Button variant="outline" className="gap-2">
              <Home className="w-4 h-4" />
              Inicio
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
