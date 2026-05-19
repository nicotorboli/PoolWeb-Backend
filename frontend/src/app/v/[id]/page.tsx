"use client";

import { use, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Poll } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function VotarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const eventoId = Number(id);

  const [identificador, setIdentificador] = useState("");
  const [categorias, setCategorias] = useState<Poll[]>([]);
  const [seleccion, setSeleccion] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    api
      .listarCategorias(eventoId)
      .then(setCategorias)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [eventoId]);

  function seleccionar(pollId: number, opcionId: number) {
    setSeleccion((prev) => ({ ...prev, [pollId]: opcionId }));
  }

  async function enviarVotos() {
    if (!identificador.trim()) {
      alert("Ingresá tu mail o documento para identificarte.");
      return;
    }
    const opcionIds = Object.values(seleccion);
    if (opcionIds.length === 0) {
      alert("Tenés que votar al menos una categoría.");
      return;
    }
    try {
      await api.votar(eventoId, { identificador, opcionIds });
      setEnviado(true);
    } catch (e) {
      alert((e as Error).message);
    }
  }

  if (loading) return <p className="p-8 text-slate-500">Cargando…</p>;
  if (error)
    return (
      <p className="p-8 text-red-600">No se pudo cargar el evento: {error}</p>
    );

  if (enviado) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center space-y-3">
            <p className="text-5xl">✅</p>
            <h2 className="text-2xl font-bold">¡Listo!</h2>
            <p className="text-slate-600">
              Tu voto fue registrado. Nos vemos en la ceremonia 🏆
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  const todasVotadas = categorias.every((c) => seleccion[c.id]);

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Awards 🏆</h1>
          <p className="text-slate-600">
            Votá tu nominado favorito en cada categoría.
          </p>
        </header>

        <Card>
          <CardContent className="p-4 space-y-2">
            <Label htmlFor="ident">Tu mail o documento</Label>
            <Input
              id="ident"
              type="text"
              placeholder="tu@email.com"
              value={identificador}
              onChange={(e) => setIdentificador(e.target.value)}
            />
            <p className="text-xs text-slate-500">
              Lo usamos para evitar votos duplicados. Solo vos sabés lo que votaste.
            </p>
          </CardContent>
        </Card>

        {categorias.map((cat) => (
          <Card key={cat.id}>
            <CardHeader>
              <CardTitle>{cat.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {cat.options.map((op) => {
                const seleccionado = seleccion[cat.id] === op.id;
                return (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => seleccionar(cat.id, op.id)}
                    className={`w-full text-left px-4 py-3 rounded-md border transition ${
                      seleccionado
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white hover:border-slate-400"
                    }`}
                  >
                    {op.cuerpo}
                  </button>
                );
              })}
            </CardContent>
          </Card>
        ))}

        <div className="sticky bottom-4">
          <Button
            size="lg"
            className="w-full"
            onClick={enviarVotos}
            disabled={!todasVotadas}
          >
            {todasVotadas
              ? "Enviar votos"
              : `Faltan ${categorias.length - Object.keys(seleccion).length} categorías`}
          </Button>
        </div>
      </div>
    </main>
  );
}
