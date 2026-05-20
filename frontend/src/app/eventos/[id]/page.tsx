"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Poll } from "@/lib/types";
import type { Evento } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const [opciones, setOpciones] = useState<NuevaOpcion[]>([
    { cuerpo: "", materialAdicional: "", accionGanadora: "" },
    { cuerpo: "", materialAdicional: "", accionGanadora: "" },
  ]);

  function recargar() {
    setLoading(true);
    Promise.all([api.getEvento(eventoId), api.listarCategoriasAdmin(eventoId)])
      .then(([ev, cats]) => {
        setEvento(ev);
        setCategorias(cats);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(recargar, [eventoId]);

  async function agregarCategoria() {
    try {
      await api.agregarCategoria(eventoId, {
        titulo,
        opciones: opciones.filter((o) => o.cuerpo.trim() !== ""),
      });
      setDialogOpen(false);
      setTitulo("");
      setOpciones([
        { cuerpo: "", materialAdicional: "", accionGanadora: "" },
        { cuerpo: "", materialAdicional: "", accionGanadora: "" },
      ]);
      recargar();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  async function cerrarVotacion() {
    if (!confirm("¿Cerrar la votación? No se podrá deshacer.")) return;
    try {
      await api.cerrarEvento(eventoId);
      alert("Votación cerrada. Ya podés abrir la presentación.");
      router.refresh();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function actualizarOpcion(idx: number, field: keyof NuevaOpcion, value: string) {
    setOpciones((prev) =>
      prev.map((o, i) => (i === idx ? { ...o, [field]: value } : o)),
    );
  }

  function agregarFila() {
    setOpciones((prev) => [
      ...prev,
      { cuerpo: "", materialAdicional: "", accionGanadora: "" },
    ]);
  }

  const linkVotacion =
    typeof window !== "undefined" && evento
      ? `${window.location.origin}/v/${evento.shortCode}`
      : "";
  const linkPresentacion =
    typeof window !== "undefined" && evento
      ? `${window.location.origin}/v/${evento.shortCode}/presentacion`
      : "";

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => router.push("/dashboard")}>
              ← Volver
            </Button>
            <h1 className="text-3xl font-bold mt-2">
              {evento?.nombre ?? `Evento #${eventoId}`}
            </h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={cerrarVotacion}>
              Cerrar votación
            </Button>
          </div>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Compartir</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <Label className="text-slate-600">Link para votantes:</Label>
              <Input readOnly value={linkVotacion} onFocus={(e) => e.target.select()} />
            </div>
            <div>
              <Label className="text-slate-600">
                Link de presentación (después de cerrar la votación):
              </Label>
              <Input
                readOnly
                value={linkPresentacion}
                onFocus={(e) => e.target.select()}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Categorías</h2>
          <Button onClick={() => setDialogOpen(true)}>Agregar categoría</Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nueva categoría</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label>Título de la categoría</Label>
                  <Input
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Mejor jugador"
                  />
                </div>

                <div className="space-y-3">
                  <Label>Nominados</Label>
                  {opciones.map((op, idx) => (
                    <div
                      key={idx}
                      className="border rounded-md p-3 space-y-2 bg-slate-50"
                    >
                      <Input
                        placeholder="Nombre del nominado"
                        value={op.cuerpo}
                        onChange={(e) =>
                          actualizarOpcion(idx, "cuerpo", e.target.value)
                        }
                      />
                      <Input
                        placeholder="URL de imagen (opcional)"
                        value={op.materialAdicional}
                        onChange={(e) =>
                          actualizarOpcion(idx, "materialAdicional", e.target.value)
                        }
                      />
                      <Input
                        placeholder="Mensaje si gana (opcional)"
                        value={op.accionGanadora}
                        onChange={(e) =>
                          actualizarOpcion(idx, "accionGanadora", e.target.value)
                        }
                      />
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={agregarFila}>
                    + Agregar otro nominado
                  </Button>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={agregarCategoria} disabled={!titulo.trim()}>
                  Guardar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <p className="text-slate-500">Cargando categorías…</p>
        ) : error ? (
          <p className="text-red-600">Error: {error}</p>
        ) : categorias.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-slate-500">
              No hay categorías todavía. Agregá la primera!
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {categorias.map((cat) => (
              <Card key={cat.id}>
                <CardHeader>
                  <CardTitle>{cat.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-1">
                    {cat.options.map((o) => (
                      <li
                        key={o.id}
                        className="flex justify-between border-b last:border-b-0 py-1"
                      >
                        <span>{o.cuerpo}</span>
                        <span className="text-slate-500">
                          {o.votosTotales} votos
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
