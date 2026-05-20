"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { mensajeAmigable } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function toLocalInputValue(d: Date): string {
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}

const PRESETS_FECHA: { label: string; calcular: () => string }[] = [
  {
    label: "En 1 hora",
    calcular: () => toLocalInputValue(new Date(Date.now() + 60 * 60 * 1000)),
  },
  {
    label: "Hoy 23:59",
    calcular: () => {
      const d = new Date();
      d.setHours(23, 59, 0, 0);
      return toLocalInputValue(d);
    },
  },
  {
    label: "En 1 día",
    calcular: () => toLocalInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
  },
  {
    label: "En 1 semana",
    calcular: () => toLocalInputValue(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
  },
];

export default function NuevoEventoPage() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [fechaCierre, setFechaCierre] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const ev = await api.crearEvento({
        nombre,
        fechaCierre: fechaCierre ? new Date(fechaCierre).toISOString() : null,
      });
      router.push(`/eventos/${ev.id}`);
    } catch (e) {
      setError(mensajeAmigable(e));
      setSaving(false);
    }
  }

  return (
    <main className="flex-1 px-6 py-10">
      <div className="max-w-xl mx-auto space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al dashboard
        </Link>

        <div className="space-y-3 text-center pt-4">
          <Trophy className="w-10 h-10 text-gold mx-auto" />
          <h1 className="text-3xl font-bold">Nuevo evento</h1>
          <p className="text-muted-foreground">
            Después podrás agregar categorías y nominados.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6 rounded-2xl bg-card border border-border">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del evento</Label>
            <Input
              id="nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Awards 2026"
              maxLength={100}
              required
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fecha">
              Fecha de cierre <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS_FECHA.map((p) => {
                const valor = p.calcular();
                const activo = fechaCierre === valor;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setFechaCierre(valor)}
                    className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                      activo
                        ? "border-gold/60 bg-gold/10 text-gold"
                        : "border-border hover:border-gold/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
              {fechaCierre && (
                <button
                  type="button"
                  onClick={() => setFechaCierre("")}
                  className="px-3 py-1 text-xs rounded-full border border-border text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
                >
                  Limpiar
                </button>
              )}
            </div>
            <Input
              id="fecha"
              type="datetime-local"
              value={fechaCierre}
              onChange={(e) => setFechaCierre(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Si no la ponés, la cerrás manualmente cuando quieras.
            </p>
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
              {error}
            </div>
          )}

          <div className="flex gap-2 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving} className="gold-glow">
              {saving ? "Creando…" : "Crear evento"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
