"use client";

import { use, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { EventoPublic, Slide } from "@/lib/types";
import { Button } from "@/components/ui/button";

async function resolverEventoId(idOrCode: string): Promise<number> {
  if (/^\d+$/.test(idOrCode)) return Number(idOrCode);
  const ev: EventoPublic = await api.getEventoPorCodigo(idOrCode);
  return ev.id;
}

export default function PresentacionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actual, setActual] = useState(0);
  const [revelado, setRevelado] = useState(false);

  useEffect(() => {
    resolverEventoId(id)
      .then((eventoId) => api.presentacion(eventoId))
      .then(setSlides)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setRevelado(false);
  }, [actual]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") {
        if (!revelado) setRevelado(true);
        else if (actual < slides.length - 1) setActual(actual + 1);
      }
      if (e.key === "ArrowLeft") {
        if (actual > 0) setActual(actual - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actual, revelado, slides.length]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <p>Cargando presentación…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-900 flex items-center justify-center text-white p-6">
        <div className="text-center max-w-md space-y-3">
          <p className="text-xl">No se puede mostrar la presentación.</p>
          <p className="text-slate-400">{error}</p>
        </div>
      </main>
    );
  }

  if (slides.length === 0) {
    return (
      <main className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <p>No hay categorías en este evento.</p>
      </main>
    );
  }

  const slide = slides[actual];

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-900 via-slate-900 to-black text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-4 right-6 text-sm text-amber-300/60">
        {actual + 1} / {slides.length}
      </div>

      <div className="text-center max-w-3xl space-y-8">
        <p className="text-xl uppercase tracking-[0.3em] text-amber-300/80">
          {slide.titulo}
        </p>

        {!revelado ? (
          <div className="py-20 space-y-6">
            <p className="text-6xl">🏆</p>
            <p className="text-2xl text-slate-300">
              Y el ganador es…
            </p>
            <Button size="lg" onClick={() => setRevelado(true)}>
              Revelar ganador
            </Button>
          </div>
        ) : slide.ganador ? (
          <div className="py-12 space-y-6 animate-in fade-in zoom-in duration-700">
            <h2 className="text-7xl font-bold tracking-tight">
              {slide.ganador.cuerpo}
            </h2>
            {slide.ganador.accionGanadora && (
              <p className="text-2xl text-amber-200 italic">
                &ldquo;{slide.ganador.accionGanadora}&rdquo;
              </p>
            )}
            <p className="text-slate-400">
              {slide.ganador.votosTotales} votos
            </p>
          </div>
        ) : (
          <div className="py-20">
            <p className="text-2xl text-slate-400">Sin votos en esta categoría</p>
          </div>
        )}
      </div>

      <div className="absolute bottom-6 flex gap-3">
        <Button
          variant="outline"
          onClick={() => setActual(Math.max(0, actual - 1))}
          disabled={actual === 0}
          className="bg-white/10 border-white/20 text-white hover:bg-white/20"
        >
          ← Anterior
        </Button>
        <Button
          onClick={() => {
            if (!revelado) setRevelado(true);
            else if (actual < slides.length - 1) setActual(actual + 1);
          }}
          disabled={revelado && actual === slides.length - 1}
        >
          {!revelado ? "Revelar" : "Siguiente →"}
        </Button>
      </div>

      <p className="absolute bottom-2 right-6 text-xs text-slate-500">
        ← → o espacio para navegar
      </p>
    </main>
  );
}
