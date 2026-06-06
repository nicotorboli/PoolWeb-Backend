"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, LogOut, Plus, Sparkles, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { guardarCache, leerCache, useCachedFetch } from "@/lib/cache";
import { auth, googleLoginUrl } from "@/lib/auth";
import { mensajeAmigable } from "@/lib/errors";
import type { Evento } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton, SkeletonEventoCard } from "@/components/skeleton";

export default function DashboardPage() {
  const router = useRouter();
  const [logueado, setLogueado] = useState(false);

  useEffect(() => {
    if (!auth.isLoggedIn()) {
      router.replace("/");
    } else {
      setLogueado(true);
    }
  }, [router]);

  const { data: admin, loading: loadingAdmin, error: errAdmin } = useCachedFetch(
    logueado ? "admin:me" : "",
    () => api.me(),
  );
  const { data: eventosData, loading: loadingEv, error: errEv } = useCachedFetch(
    logueado ? "eventos:mis" : "",
    () => api.misEventos(),
  );

  const eventos: Evento[] = eventosData ?? [];
  const loading = !logueado || (loadingAdmin && !admin) || (loadingEv && !eventosData);
  const errorObj = errAdmin ?? errEv;
  const error = errorObj ? mensajeAmigable(errorObj) : null;

  function logout() {
    auth.clear();
    router.replace("/");
  }

  if (loading) {
    return (
      <main className="flex-1 px-6 py-10">
        <div className="max-w-5xl mx-auto space-y-10">
          <header className="space-y-2">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-64" />
          </header>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonEventoCard />
            <SkeletonEventoCard />
            <SkeletonEventoCard />
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-4">
          <p className="text-destructive">No se pudo cargar tu sesión.</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <a href={googleLoginUrl()}>
            <Button>Iniciar sesión de nuevo</Button>
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Hola,</p>
            <h1 className="text-4xl font-bold">{admin?.nombre ?? "Admin"}</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              {admin?.email}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border border-gold/30 text-gold">
                <Sparkles className="w-3 h-3" />
                {admin?.plan}
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/eventos/nuevo">
              <Button className="gap-2 gold-glow">
                <Plus className="w-4 h-4" />
                Nuevo evento
              </Button>
            </Link>
            <Button variant="ghost" onClick={logout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Salir
            </Button>
          </div>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-muted-foreground">
            Tus eventos
          </h2>

          {eventos.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {eventos.map((ev) => (
                <EventoCard key={ev.id} evento={ev} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function EventoCard({ evento }: { evento: Evento }) {
  function prefetch() {
    const keyEv = `evento:${evento.id}`;
    if (!leerCache(keyEv)) {
      api.getEvento(evento.id).then((ev) => guardarCache(keyEv, ev)).catch(() => {});
    }
    const keyCats = `evento:${evento.id}:cats:false`;
    if (!leerCache(keyCats)) {
      api.listarCategoriasAdmin(evento.id, false)
        .then((cats) => guardarCache(keyCats, cats))
        .catch(() => {});
    }
  }
  return (
    <Link
      href={`/eventos/${evento.id}`}
      onMouseEnter={prefetch}
      onFocus={prefetch}
      className="group block p-6 rounded-2xl bg-card border border-border hover:border-gold/40 transition-all hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between gap-2 mb-4">
        {evento.imagenUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={evento.imagenUrl}
            alt=""
            className="w-10 h-10 rounded-lg object-cover border border-border"
          />
        ) : (
          <Trophy className="w-5 h-5 text-gold/60 group-hover:text-gold transition-colors" />
        )}
        {evento.activo && !evento.votacionCerrada ? (
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
            Votación abierta
          </span>
        ) : (
          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
            Cerrado
          </span>
        )}
      </div>
      <h3 className="font-semibold text-lg mb-2 group-hover:text-gold transition-colors">
        {evento.nombre}
      </h3>
      {evento.fechaCierre && (
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Calendar className="w-3 h-3" />
          {evento.votacionCerrada ? "Cerró" : "Cierra"}{" "}
          {new Date(evento.fechaCierre).toLocaleDateString("es-AR", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      )}
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-20 rounded-2xl border border-dashed border-border bg-card/20">
      <Trophy className="w-12 h-12 text-gold/30 mx-auto mb-4" />
      <p className="text-muted-foreground mb-1">Sin eventos todavía</p>
      <p className="text-sm text-muted-foreground/70">
        Creá el primero para arrancar.
      </p>
    </div>
  );
}
