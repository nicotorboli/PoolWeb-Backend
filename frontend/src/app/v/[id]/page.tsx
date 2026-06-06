"use client";

import { use, useEffect, useState } from "react";
import { Check, Trophy } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { mensajeAmigable } from "@/lib/errors";
import type { EventoPublic, Evento, PollPublic } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

async function resolverEvento(idOrCode: string): Promise<EventoPublic> {
  if (/^\d+$/.test(idOrCode)) {
    const ev: Evento = await api.getEvento(Number(idOrCode));
    return {
      id: ev.id,
      nombre: ev.nombre,
      shortCode: ev.shortCode,
      fechaCierre: ev.fechaCierre,
      votacionCerrada: ev.votacionCerrada,
      imagenUrl: ev.imagenUrl,
    };
  }
  return api.getEventoPorCodigo(idOrCode);
}

export default function VotarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [evento, setEvento] = useState<EventoPublic | null>(null);
  const [identificador, setIdentificador] = useState("");
  const [categorias, setCategorias] = useState<PollPublic[]>([]);
  const [seleccion, setSeleccion] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    resolverEvento(id)
      .then(async (ev) => {
        setEvento(ev);
        const cats = await api.listarCategorias(ev.id);
        setCategorias(cats);
      })
      .catch((e) => setError(mensajeAmigable(e)))
      .finally(() => setLoading(false));
  }, [id]);

  function seleccionar(pollId: number, opcionId: number) {
    setSeleccion((prev) => ({ ...prev, [pollId]: opcionId }));
  }

  async function enviarVotos() {
    if (!evento) return;
    if (!identificador.trim()) {
      toast.warning("Ingresá tu mail o documento para identificarte.");
      return;
    }
    const opcionIds = Object.values(seleccion);
    if (opcionIds.length === 0) return;
    setEnviando(true);
    try {
      await api.votar(evento.id, { identificador: identificador.trim(), opcionIds });
      setEnviado(true);
    } catch (e) {
      toast.error(mensajeAmigable(e));
    } finally {
      setEnviando(false);
    }
  }

  if (loading)
    return (
      <main className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground animate-pulse">Cargando…</p>
      </main>
    );

  if (error)
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md space-y-2">
          <p className="text-destructive">No se pudo cargar el evento.</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </main>
    );

  if (evento?.votacionCerrada)
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md space-y-3">
          {evento.imagenUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={evento.imagenUrl}
              alt={evento.nombre}
              className="w-20 h-20 rounded-2xl object-cover mx-auto border border-border"
            />
          ) : (
            <Trophy className="w-12 h-12 text-gold mx-auto" />
          )}
          <h2 className="text-2xl font-bold">{evento.nombre}</h2>
          <p className="text-muted-foreground">
            La votación cerró. Esperá a la ceremonia 🎬
          </p>
        </div>
      </main>
    );

  if (enviado)
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md space-y-4 animate-in fade-in zoom-in duration-500">
          <div className="w-16 h-16 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-gold" />
          </div>
          <h2 className="text-3xl font-bold">¡Listo!</h2>
          <p className="text-muted-foreground">
            Tu voto fue registrado. Nos vemos en la ceremonia.
          </p>
        </div>
      </main>
    );

  const votadas = Object.keys(seleccion).length;
  const todasVotadas = votadas === categorias.length;

  return (
    <main className="flex-1 px-6 py-10">
      <div className="max-w-2xl mx-auto space-y-8 pb-32">
        <header className="text-center space-y-3">
          {evento?.imagenUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={evento.imagenUrl}
              alt={evento.nombre}
              className="w-24 h-24 rounded-2xl object-cover mx-auto border border-border"
            />
          ) : (
            <Trophy className="w-10 h-10 text-gold mx-auto" />
          )}
          <h1 className="text-4xl font-bold">{evento?.nombre}</h1>
          <p className="text-muted-foreground">
            Votá tu favorito en cada categoría.
          </p>
        </header>

        <div className="p-5 rounded-2xl bg-card border border-border space-y-2">
          <Label htmlFor="ident">Tu mail o documento</Label>
          <Input
            id="ident"
            placeholder="tu@email.com"
            value={identificador}
            onChange={(e) => setIdentificador(e.target.value)}
            maxLength={120}
          />
          <p className="text-xs text-muted-foreground">
            Lo usamos para que no votes dos veces. Nada se publica.
          </p>
        </div>

        <div className="space-y-5">
          {categorias.map((cat, i) => (
            <div key={cat.id} className="p-5 rounded-2xl bg-card border border-border space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">{cat.title}</h3>
                <span className="text-xs text-muted-foreground">
                  {i + 1}/{categorias.length}
                </span>
              </div>
              <div className="space-y-2">
                {cat.options.map((op) => {
                  const sel = seleccion[cat.id] === op.id;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => seleccionar(cat.id, op.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        sel
                          ? "border-gold bg-gold/10 text-foreground"
                          : "border-border bg-background/30 hover:border-gold/40 hover:bg-card"
                      }`}
                    >
                      <span>{op.cuerpo}</span>
                      {sel && (
                        <Check className="w-4 h-4 text-gold flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 p-4 bg-gradient-to-t from-background via-background/90 to-transparent backdrop-blur-sm">
        <div className="max-w-2xl mx-auto">
          <Button
            size="lg"
            className="w-full gap-2"
            onClick={enviarVotos}
            disabled={!todasVotadas || enviando || !identificador.trim()}
          >
            {enviando
              ? "Enviando…"
              : todasVotadas
              ? `Enviar mi voto (${votadas}/${categorias.length})`
              : `Faltan ${categorias.length - votadas} categorías`}
          </Button>
        </div>
      </div>
    </main>
  );
}
