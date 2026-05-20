"use client";

import { use, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { mensajeAmigable } from "@/lib/errors";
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
      .catch((e) => setError(mensajeAmigable(e)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setRevelado(false);
  }, [actual]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        if (!revelado) setRevelado(true);
        else if (actual < slides.length - 1) setActual(actual + 1);
      }
      if (e.key === "ArrowLeft" && actual > 0) {
        setActual(actual - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actual, revelado, slides.length]);

  if (loading)
    return (
      <main className="flex-1 flex items-center justify-center text-center">
        <Trophy className="w-10 h-10 text-gold animate-pulse" />
      </main>
    );

  if (error)
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md space-y-2">
          <p className="text-xl">No se puede mostrar la presentación.</p>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </main>
    );

  if (slides.length === 0)
    return (
      <main className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">No hay categorías en este evento.</p>
      </main>
    );

  const slide = slides[actual];

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 relative overflow-hidden">
      {/* Counter top-right */}
      <div className="absolute top-6 right-8 text-sm font-mono text-gold/60 tabular-nums">
        {String(actual + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
      </div>

      {/* Brand top-left */}
      <div className="absolute top-6 left-8 flex items-center gap-2 text-sm text-gold/60">
        <Trophy className="w-4 h-4" />
        <span className="uppercase tracking-widest text-xs">Awards</span>
      </div>

      <div className="text-center max-w-4xl space-y-12 relative">
        {/* Categoría */}
        <div className="space-y-2 animate-in fade-in slide-in-from-top-4 duration-700" key={`cat-${actual}`}>
          <p className="text-sm uppercase tracking-[0.4em] text-gold/80">
            Categoría
          </p>
          <h2 className="text-2xl sm:text-3xl font-light italic text-foreground/80">
            {slide.titulo}
          </h2>
        </div>

        {!revelado ? (
          <div className="py-16 space-y-8" key={`unrev-${actual}`}>
            <div className="relative inline-block">
              <Trophy className="w-24 h-24 text-gold mx-auto gold-glow" strokeWidth={1} />
              <div className="absolute inset-0 rounded-full bg-gold/20 blur-3xl animate-pulse" />
            </div>
            <p className="text-3xl font-light italic text-muted-foreground">
              Y el ganador es…
            </p>
            <p className="text-sm text-muted-foreground/60">
              Presioná <kbd className="px-2 py-0.5 rounded bg-muted border border-border font-mono text-xs">espacio</kbd> o
              el botón de abajo para revelar
            </p>
          </div>
        ) : slide.ganador ? (
          <div className="py-8 space-y-8 animate-in fade-in zoom-in-95 duration-1000">
            {slide.ganador.cuerpo && (
              <h1 className="text-7xl sm:text-8xl font-bold leading-none">
                <span className="gold-shimmer">{slide.ganador.cuerpo}</span>
              </h1>
            )}
            {slide.ganador.accionGanadora && (
              <p className="text-xl sm:text-2xl text-foreground/80 italic max-w-2xl mx-auto leading-relaxed">
                &ldquo;{slide.ganador.accionGanadora}&rdquo;
              </p>
            )}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/30 bg-gold/5 text-gold text-sm">
              <Trophy className="w-3.5 h-3.5" />
              {slide.ganador.votosTotales}{" "}
              {slide.ganador.votosTotales === 1 ? "voto" : "votos"}
            </div>
          </div>
        ) : (
          <div className="py-16 space-y-4">
            <p className="text-3xl text-muted-foreground italic">
              Sin votos en esta categoría
            </p>
          </div>
        )}
      </div>

      {/* Controles */}
      <div className="absolute bottom-8 inset-x-0 flex justify-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setActual(Math.max(0, actual - 1))}
          disabled={actual === 0}
          className="h-12 w-12"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <Button
          onClick={() => {
            if (!revelado) setRevelado(true);
            else if (actual < slides.length - 1) setActual(actual + 1);
          }}
          disabled={revelado && actual === slides.length - 1}
          className="h-12 gap-2 px-6 gold-glow"
        >
          {!revelado ? "Revelar" : "Siguiente"}
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <p className="absolute bottom-2 right-4 text-[10px] uppercase tracking-widest text-muted-foreground/40">
        ← → · espacio
      </p>
    </main>
  );
}
