"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { invalidarCache } from "@/lib/cache";
import { mensajeAmigable } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DateTimePicker } from "@/components/date-time-picker";

const PRESETS_FECHA: { label: string; calcular: () => Date }[] = [
  {
    label: "En 1 hora",
    calcular: () => new Date(Date.now() + 60 * 60 * 1000),
  },
  {
    label: "Hoy 23:59",
    calcular: () => {
      const d = new Date();
      d.setHours(23, 59, 0, 0);
      return d;
    },
  },
  {
    label: "En 1 día",
    calcular: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  {
    label: "En 1 semana",
    calcular: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  },
];

export default function NuevoEventoPage() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [fechaCierre, setFechaCierre] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const ev = await api.crearEvento({
        nombre,
        fechaCierre: fechaCierre ? fechaCierre.toISOString() : null,
      });
      invalidarCache("eventos:mis");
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
            <Label>
              Fecha de cierre <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS_FECHA.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setFechaCierre(p.calcular())}
                  className="px-3 py-1 text-xs rounded-full border border-border hover:border-gold/40 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <DateTimePicker valor={fechaCierre} onChange={setFechaCierre} />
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
