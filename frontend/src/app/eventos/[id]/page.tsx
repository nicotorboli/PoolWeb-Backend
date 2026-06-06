"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Lock,
  Medal,
  Plus,
  Presentation,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { guardarCache, invalidarCache, leerCache } from "@/lib/cache";
import { mensajeAmigable } from "@/lib/errors";
import { exportarPresentacionAPpt } from "@/lib/pptx";
import type { Evento, Poll } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SkeletonCategoria } from "@/components/skeleton";
import { ImageUpload } from "@/components/image-upload";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface NuevaOpcion {
  cuerpo: string;
  materialAdicional: string;
  accionGanadora: string;
}

const OPCION_VACIA: NuevaOpcion = { cuerpo: "", materialAdicional: "", accionGanadora: "" };

export default function EventoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const eventoId = Number(id);
  const router = useRouter();

  const [evento, setEvento] = useState<Evento | null>(null);
  const [categorias, setCategorias] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [topResultados, setTopResultados] = useState(1);
  const [opciones, setOpciones] = useState<NuevaOpcion[]>([
    { ...OPCION_VACIA },
    { ...OPCION_VACIA },
  ]);
  const [savingCat, setSavingCat] = useState(false);

  // Anti-spoiler: cuando la votación está cerrada, los votos quedan ocultos
  // por default. El admin los muestra explícitamente con "Ver resultados".
  const [verResultados, setVerResultados] = useState(false);

  function recargar(showVotos = verResultados, forzar = false) {
    if (forzar) {
      invalidarCache(`evento:${eventoId}`);
      invalidarCache(`eventos:mis`);
    }
    const cacheKeyEv = `evento:${eventoId}`;
    const cacheKeyCats = `evento:${eventoId}:cats:${showVotos}`;
    const evCached = leerCache<Evento>(cacheKeyEv);
    const catsCached = leerCache<Poll[]>(cacheKeyCats);

    if (evCached) setEvento(evCached);
    if (catsCached) setCategorias(catsCached);
    setLoading(!evCached || !catsCached);

    Promise.all([api.getEvento(eventoId), api.listarCategoriasAdmin(eventoId, showVotos)])
      .then(([ev, cats]) => {
        guardarCache(cacheKeyEv, ev);
        guardarCache(cacheKeyCats, cats);
        setEvento(ev);
        setCategorias(cats);
      })
      .catch((e) => setError(mensajeAmigable(e)))
      .finally(() => setLoading(false));
  }

  useEffect(() => recargar(verResultados), [eventoId, verResultados]);

  async function agregarCategoria() {
    setSavingCat(true);
    try {
      const cat = await api.agregarCategoria(eventoId, {
        titulo,
        opciones: opciones.filter((o) => o.cuerpo.trim() !== ""),
      });
      if (topResultados !== 1) {
        await api.actualizarTopResultados(eventoId, cat.id, topResultados);
      }
      toast.success("Categoría agregada");
      setDialogOpen(false);
      setTitulo("");
      setTopResultados(1);
      setOpciones([{ ...OPCION_VACIA }, { ...OPCION_VACIA }]);
      recargar();
    } catch (e) {
      toast.error(mensajeAmigable(e));
    } finally {
      setSavingCat(false);
    }
  }

  async function cambiarTop(pollId: number, nuevoTop: number) {
    // Optimistic update: actualizamos local primero, después confirmamos con el backend.
    // Si falla, revertimos al valor anterior.
    const anterior = categorias.find((c) => c.id === pollId)?.topResultados ?? 1;
    setCategorias((prev) =>
      prev.map((c) => (c.id === pollId ? { ...c, topResultados: nuevoTop } : c)),
    );
    try {
      await api.actualizarTopResultados(eventoId, pollId, nuevoTop);
    } catch (e) {
      setCategorias((prev) =>
        prev.map((c) => (c.id === pollId ? { ...c, topResultados: anterior } : c)),
      );
      toast.error(mensajeAmigable(e));
    }
  }

  async function subirLogo(file: File) {
    const { imagenUrl } = await api.subirLogoEvento(eventoId, file);
    setEvento((prev) => (prev ? { ...prev, imagenUrl } : prev));
    invalidarCache(`evento:${eventoId}`);
    invalidarCache(`eventos:mis`);
  }

  async function cerrarVotacion() {
    if (!confirm("¿Cerrar la votación? No se podrá deshacer.")) return;
    try {
      await api.cerrarEvento(eventoId);
      toast.success("Votación cerrada");
      recargar();
    } catch (e) {
      toast.error(mensajeAmigable(e));
    }
  }

  async function descargarPpt() {
    if (!evento) return;
    try {
      toast.info("Generando presentación…");
      const slides = await api.presentacion(eventoId);
      await exportarPresentacionAPpt(evento.nombre, slides);
      toast.success("Listo, revisá tus descargas");
    } catch (e) {
      toast.error(mensajeAmigable(e));
    }
  }

  function actualizarOpcion(idx: number, field: keyof NuevaOpcion, value: string) {
    setOpciones((prev) => prev.map((o, i) => (i === idx ? { ...o, [field]: value } : o)));
  }

  function quitarOpcion(idx: number) {
    setOpciones((prev) => prev.filter((_, i) => i !== idx));
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const linkVotacion = evento ? `${origin}/v/${evento.shortCode}` : "";
  const linkPresentacion = evento ? `${origin}/v/${evento.shortCode}/presentacion` : "";

  return (
    <main className="flex-1 px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <button
          onClick={() => router.push("/dashboard")}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al dashboard
        </button>

        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <ImageUpload
              imagenUrl={evento?.imagenUrl}
              onUpload={subirLogo}
              label="Logo"
              className="w-20 h-20 shrink-0"
              aspect=""
            />
            <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Trophy className="w-4 h-4 text-gold" />
              {evento?.votacionCerrada ? (
                <span className="text-muted-foreground">Cerrado</span>
              ) : (
                <span className="text-green-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Votación abierta
                </span>
              )}
              {evento?.fechaCierre && (
                <span className="flex items-center gap-1 text-muted-foreground">
                  · <Calendar className="w-3 h-3" />
                  {new Date(evento.fechaCierre).toLocaleString()}
                </span>
              )}
            </div>
            <h1 className="text-4xl font-bold">{evento?.nombre ?? "Evento"}</h1>
            </div>
          </div>
          <div className="flex gap-2">
            {!evento?.votacionCerrada && (
              <Button variant="outline" onClick={cerrarVotacion} className="gap-2">
                <Lock className="w-4 h-4" />
                Cerrar votación
              </Button>
            )}
            {evento?.votacionCerrada && (
              <>
                <Button variant="outline" onClick={descargarPpt} className="gap-2">
                  <Download className="w-4 h-4" />
                  Descargar PPT
                </Button>
                <a href={linkPresentacion} target="_blank" rel="noreferrer">
                  <Button className="gap-2 gold-glow">
                    <Presentation className="w-4 h-4" />
                    Abrir presentación
                  </Button>
                </a>
              </>
            )}
          </div>
        </header>

        <section className="grid sm:grid-cols-2 gap-4">
          <ShareCard
            label="Link para votantes"
            url={linkVotacion}
            icon={<Sparkles className="w-4 h-4" />}
          />
          <ShareCard
            label="Link de presentación"
            url={linkPresentacion}
            icon={<Presentation className="w-4 h-4" />}
            disabled={!evento?.votacionCerrada}
            hint={!evento?.votacionCerrada ? "Disponible al cerrar la votación" : undefined}
          />
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-xl font-semibold text-muted-foreground">
              Categorías {categorias.length > 0 && <span className="text-gold">· {categorias.length}</span>}
            </h2>
            <div className="flex gap-2">
              {evento?.votacionCerrada && (
                <Button
                  variant="outline"
                  onClick={() => setVerResultados((v) => !v)}
                  className="gap-2"
                >
                  {verResultados ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {verResultados ? "Ocultar resultados" : "Ver resultados"}
                </Button>
              )}
              <Button onClick={() => setDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Agregar
              </Button>
            </div>
          </div>
          {evento?.votacionCerrada && !verResultados && (
            <p className="text-xs text-muted-foreground italic">
              🤫 Los resultados están ocultos para preservar la sorpresa de la ceremonia.
            </p>
          )}

          {loading ? (
            <div className="space-y-3">
              <SkeletonCategoria />
              <SkeletonCategoria />
            </div>
          ) : error ? (
            <div className="text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              {error}
            </div>
          ) : categorias.length === 0 ? (
            <EmptyCategorias onClick={() => setDialogOpen(true)} />
          ) : (
            <div className="space-y-3">
              {categorias.map((cat) => (
                <CategoriaRow
                  key={cat.id}
                  categoria={cat}
                  onCambiarTop={(n) => cambiarTop(cat.id, n)}
                />
              ))}
            </div>
          )}
        </section>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nueva categoría</DialogTitle>
            </DialogHeader>
            <div className="space-y-5 py-2">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Mejor jugador del año"
                  maxLength={100}
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <Label>¿Cuántos puestos mostrar?</Label>
                <TopSelector value={topResultados} onChange={setTopResultados} />
                <p className="text-xs text-muted-foreground">
                  En la ceremonia se revelan los top N nominados. Si hay empate en el último puesto, se muestran todos los empatados.
                </p>
              </div>

              <div className="space-y-3">
                <Label>Nominados</Label>
                {opciones.map((op, idx) => (
                  <div key={idx} className="rounded-xl bg-muted/40 border border-border p-4 space-y-2 relative">
                    {opciones.length > 2 && (
                      <button
                        type="button"
                        onClick={() => quitarOpcion(idx)}
                        className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <Input
                      placeholder="Nombre del nominado"
                      value={op.cuerpo}
                      onChange={(e) => actualizarOpcion(idx, "cuerpo", e.target.value)}
                      maxLength={200}
                    />
                    <Input
                      placeholder="URL de imagen (opcional)"
                      value={op.materialAdicional}
                      onChange={(e) => actualizarOpcion(idx, "materialAdicional", e.target.value)}
                      maxLength={500}
                    />
                    <Input
                      placeholder="Mensaje si gana (opcional)"
                      value={op.accionGanadora}
                      onChange={(e) => actualizarOpcion(idx, "accionGanadora", e.target.value)}
                      maxLength={1000}
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpciones((prev) => [...prev, { ...OPCION_VACIA }])}
                  className="gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Otro nominado
                </Button>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={agregarCategoria} disabled={!titulo.trim() || savingCat}>
                {savingCat ? "Guardando…" : "Guardar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}

function ShareCard({
  label,
  url,
  icon,
  disabled,
  hint,
}: {
  label: string;
  url: string;
  icon: React.ReactNode;
  disabled?: boolean;
  hint?: string;
}) {
  const [copied, setCopied] = useState(false);
  function copiar() {
    if (disabled || !url) return;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Link copiado");
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button
      type="button"
      onClick={copiar}
      disabled={disabled}
      className={`group p-5 rounded-2xl bg-card border border-border text-left transition-all w-full
        ${disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:border-gold/40 hover:-translate-y-0.5 cursor-pointer"
        }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="text-gold">{icon}</span>
          {label}
        </div>
        {copied ? (
          <Check className="w-5 h-5 text-green-400" />
        ) : (
          <Copy className="w-5 h-5 text-muted-foreground group-hover:text-gold transition-colors" />
        )}
      </div>
      <p className="text-xs font-mono text-muted-foreground/70 truncate">{url || "—"}</p>
      {hint && <p className="text-xs text-muted-foreground mt-2">{hint}</p>}
    </button>
  );
}

function CategoriaRow({
  categoria,
  onCambiarTop,
}: {
  categoria: Poll;
  onCambiarTop: (n: number) => void;
}) {
  // votos pueden ser null cuando el backend está ocultando por anti-spoiler
  const votosOcultos = categoria.options.some((o) => o.votosTotales === null);
  const totalVotos = votosOcultos
    ? null
    : categoria.options.reduce((acc, o) => acc + (o.votosTotales ?? 0), 0);
  const maxVotos = Math.max(...categoria.options.map((o) => o.votosTotales ?? 0), 1);

  return (
    <div className="p-5 rounded-2xl bg-card border border-border">
      <div className="flex items-start justify-between gap-2 mb-4 flex-wrap">
        <h3 className="font-semibold text-lg">{categoria.title}</h3>
        <div className="flex items-center gap-3">
          <TopInlineSelector value={categoria.topResultados ?? 1} onChange={onCambiarTop} />
          {totalVotos !== null && (
            <span className="text-xs text-muted-foreground">
              {totalVotos} {totalVotos === 1 ? "voto" : "votos"}
            </span>
          )}
        </div>
      </div>
      <ul className="space-y-2">
        {categoria.options.map((o) => {
          const votos = o.votosTotales;
          const pct = votos !== null && votos !== undefined ? (votos / maxVotos) * 100 : 0;
          const liderando = votos !== null && votos !== undefined && votos === maxVotos && votos > 0;
          return (
            <li key={o.id} className="relative">
              <div className="flex items-center justify-between text-sm py-2 px-3 rounded-lg relative overflow-hidden">
                {votos !== null && (
                  <div
                    className={`absolute inset-y-0 left-0 transition-all ${liderando ? "bg-gold/20" : "bg-muted"}`}
                    style={{ width: `${pct}%` }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {liderando && <Trophy className="w-3.5 h-3.5 text-gold" />}
                  {o.cuerpo}
                </span>
                <span className="relative z-10 text-muted-foreground tabular-nums">
                  {votos === null || votos === undefined ? "—" : votos}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Botones grandes para elegir top X al crear categoría
function TopSelector({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const opciones: { n: number; label: string; sub: string }[] = [
    { n: 1, label: "Solo ganador", sub: "1 nominado" },
    { n: 3, label: "Podio", sub: "Top 3" },
    { n: 5, label: "Extendido", sub: "Top 5" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {opciones.map((opt) => (
        <button
          key={opt.n}
          type="button"
          onClick={() => onChange(opt.n)}
          className={`p-3 rounded-xl border text-center transition-all ${
            value === opt.n
              ? "border-gold bg-gold/10 text-foreground"
              : "border-border bg-background/30 hover:border-gold/40 text-muted-foreground"
          }`}
        >
          <div className="flex justify-center mb-1">
            {opt.n === 1 ? <Trophy className="w-4 h-4" /> : <Medal className="w-4 h-4" />}
          </div>
          <p className="text-sm font-medium">{opt.label}</p>
          <p className="text-xs opacity-70">{opt.sub}</p>
        </button>
      ))}
    </div>
  );
}

// Selector compacto para cambiar top después de creada (inline en la row)
function TopInlineSelector({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="text-xs px-2 py-1 rounded-md bg-muted border border-border text-muted-foreground hover:text-foreground cursor-pointer"
      title="Cuántos puestos mostrar"
    >
      <option value={1}>Top 1</option>
      <option value={3}>Top 3</option>
      <option value={5}>Top 5</option>
      <option value={10}>Top 10</option>
    </select>
  );
}

function EmptyCategorias({ onClick }: { onClick: () => void }) {
  return (
    <div className="text-center py-16 rounded-2xl border border-dashed border-border bg-card/20">
      <Plus className="w-10 h-10 text-gold/30 mx-auto mb-3" />
      <p className="text-muted-foreground mb-4">Sin categorías. Agregá la primera.</p>
      <Button onClick={onClick} size="sm">Crear categoría</Button>
    </div>
  );
}
