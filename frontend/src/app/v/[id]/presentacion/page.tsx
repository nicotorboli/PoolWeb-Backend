"use client";

import { use, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Medal, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { mensajeAmigable } from "@/lib/errors";
import type { EventoPublic, OptionItem, Slide } from "@/lib/types";
import { Button } from "@/components/ui/button";

async function resolverEvento(idOrCode: string): Promise<{ id: number; logo: string | null }> {
  if (/^\d+$/.test(idOrCode)) return { id: Number(idOrCode), logo: null };
  const ev: EventoPublic = await api.getEventoPorCodigo(idOrCode);
  return { id: ev.id, logo: ev.imagenUrl };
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
  const [logo, setLogo] = useState<string | null>(null);

  useEffect(() => {
    resolverEvento(id)
      .then(({ id: eventoId, logo: eventoLogo }) => {
        setLogo(eventoLogo);
        return api.presentacion(eventoId);
      })
      .then(setSlides)
      .catch((e) => setError(mensajeAmigable(e)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => setRevelado(false), [actual]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        if (!revelado) setRevelado(true);
        else if (actual < slides.length - 1) setActual(actual + 1);
      }
      if (e.key === "ArrowLeft" && actual > 0) setActual(actual - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actual, revelado, slides.length]);

  if (loading)
    return (
      <main className="flex-1 flex items-center justify-center">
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
  const ganadores = slide.ganadores ?? [];
  const hayEmpate = ganadores.length > 1
    && ganadores[0].votosTotales === ganadores[1]?.votosTotales;

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 relative overflow-hidden">
      <div className="absolute top-6 right-8 text-sm font-mono text-gold/60 tabular-nums">
        {String(actual + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
      </div>
      <div className="absolute top-6 left-8 flex items-center gap-2 text-sm text-gold/60">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="w-8 h-8 rounded-md object-cover border border-gold/20" />
        ) : (
          <Trophy className="w-4 h-4" />
        )}
        <span className="uppercase tracking-widest text-xs">Awards</span>
      </div>

      <div className="text-center max-w-5xl w-full space-y-10 relative">
        <div className="space-y-2 animate-in fade-in slide-in-from-top-4 duration-700" key={`cat-${actual}`}>
          <p className="text-sm uppercase tracking-[0.4em] text-gold/80">
            Categoría
          </p>
          <h2 className="text-2xl sm:text-3xl font-light italic text-foreground/80">
            {slide.titulo}
          </h2>
        </div>

        {!revelado ? (
          <Tease />
        ) : ganadores.length === 0 ? (
          <SinVotos />
        ) : ganadores.length === 1 ? (
          <GanadorUnico ganador={ganadores[0]} />
        ) : (
          <Podio ganadores={ganadores} empate={hayEmpate} />
        )}
      </div>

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

function Tease() {
  return (
    <div className="py-16 space-y-8">
      <div className="relative inline-block">
        <Trophy className="w-24 h-24 text-gold mx-auto gold-glow" strokeWidth={1} />
        <div className="absolute inset-0 rounded-full bg-gold/20 blur-3xl animate-pulse" />
      </div>
      <p className="text-3xl font-light italic text-muted-foreground">
        Y el ganador es…
      </p>
      <p className="text-sm text-muted-foreground/60">
        Presioná <kbd className="px-2 py-0.5 rounded bg-muted border border-border font-mono text-xs">espacio</kbd> para revelar
      </p>
    </div>
  );
}

function SinVotos() {
  return (
    <div className="py-16">
      <p className="text-3xl text-muted-foreground italic">
        Sin votos en esta categoría
      </p>
    </div>
  );
}

function GanadorUnico({ ganador }: { ganador: OptionItem }) {
  return (
    <div className="py-8 space-y-8 animate-in fade-in zoom-in-95 duration-1000">
      <h1 className="text-7xl sm:text-8xl font-bold leading-none">
        <span className="gold-shimmer">{ganador.cuerpo}</span>
      </h1>
      {ganador.accionGanadora && (
        <p className="text-xl sm:text-2xl text-foreground/80 italic max-w-2xl mx-auto leading-relaxed">
          &ldquo;{ganador.accionGanadora}&rdquo;
        </p>
      )}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/30 bg-gold/5 text-gold text-sm">
        <Trophy className="w-3.5 h-3.5" />
        {ganador.votosTotales ?? 0} {ganador.votosTotales === 1 ? "voto" : "votos"}
      </div>
    </div>
  );
}

function Podio({ ganadores, empate }: { ganadores: OptionItem[]; empate: boolean }) {
  // Asignar puesto considerando empates (dense ranking)
  let puestoActual = 1;
  const items = ganadores.map((g, i) => {
    if (i > 0 && g.votosTotales !== ganadores[i - 1].votosTotales) {
      puestoActual = i + 1;
    }
    return { ...g, puesto: puestoActual };
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      {empate && (
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gold/40 bg-gold/10 text-gold text-xs uppercase tracking-widest">
          ¡Empate!
        </div>
      )}
      <ol className="space-y-3 max-w-3xl mx-auto">
        {items.map((g, idx) => (
          <li
            key={g.id}
            className="flex items-center gap-5 p-5 rounded-2xl bg-card/60 border border-border backdrop-blur-sm animate-in fade-in slide-in-from-right-4"
            style={{ animationDelay: `${idx * 200}ms`, animationFillMode: "backwards" }}
          >
            <PuestoBadge puesto={g.puesto} />
            <div className="flex-1 text-left min-w-0">
              <p className={`font-bold leading-tight ${g.puesto === 1 ? "text-3xl sm:text-4xl gold-shimmer" : "text-xl sm:text-2xl text-foreground"}`}>
                {g.cuerpo}
              </p>
              {g.accionGanadora && (
                <p className="text-sm text-muted-foreground italic mt-1 truncate">
                  &ldquo;{g.accionGanadora}&rdquo;
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="font-mono text-2xl text-gold tabular-nums">
                {g.votosTotales ?? 0}
              </p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                {g.votosTotales === 1 ? "voto" : "votos"}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PuestoBadge({ puesto }: { puesto: number }) {
  if (puesto === 1) {
    return (
      <div className="w-14 h-14 rounded-full bg-gold/20 border-2 border-gold flex items-center justify-center gold-glow shrink-0">
        <Trophy className="w-7 h-7 text-gold" />
      </div>
    );
  }
  const color =
    puesto === 2 ? "text-slate-300 border-slate-400/40"
    : puesto === 3 ? "text-amber-700 border-amber-700/40"
    : "text-muted-foreground border-border";
  return (
    <div className={`w-14 h-14 rounded-full bg-muted/40 border-2 ${color} flex items-center justify-center shrink-0`}>
      <Medal className="w-6 h-6" />
    </div>
  );
}
