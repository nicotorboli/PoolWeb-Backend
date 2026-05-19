"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { auth, googleLoginUrl } from "@/lib/auth";
import type { Admin, Evento } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.isLoggedIn()) {
      router.replace("/");
      return;
    }
    Promise.all([api.me(), api.misEventos()])
      .then(([a, evs]) => {
        setAdmin(a);
        setEventos(evs);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [router]);

  function logout() {
    auth.clear();
    router.replace("/");
  }

  if (loading) {
    return <p className="p-8 text-slate-500">Cargando…</p>;
  }

  if (error) {
    return (
      <div className="p-8 space-y-4">
        <p className="text-red-600">Error: {error}</p>
        <a href={googleLoginUrl()}>
          <Button>Iniciar sesión de nuevo</Button>
        </a>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Mis eventos</h1>
            <p className="text-slate-600">
              {admin?.nombre} · {admin?.email} ·{" "}
              <span className="font-semibold">{admin?.plan}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/eventos/nuevo">
              <Button>Nuevo evento</Button>
            </Link>
            <Button variant="outline" onClick={logout}>
              Cerrar sesión
            </Button>
          </div>
        </header>

        {eventos.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-slate-500">
              No tenés eventos todavía. Creá el primero!
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {eventos.map((ev) => (
              <Link key={ev.id} href={`/eventos/${ev.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader>
                    <CardTitle>{ev.nombre}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600">
                      {ev.activo ? (
                        <span className="text-green-600 font-medium">● Activo</span>
                      ) : (
                        <span className="text-slate-400">● Cerrado</span>
                      )}
                    </p>
                    {ev.fechaCierre && (
                      <p className="text-sm text-slate-500 mt-1">
                        Cierra: {new Date(ev.fechaCierre).toLocaleString()}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
