"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
      setError((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Nuevo evento</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre del evento</Label>
                <Input
                  id="nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Awards 2026"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha de cierre (opcional)</Label>
                <Input
                  id="fecha"
                  type="datetime-local"
                  value={fechaCierre}
                  onChange={(e) => setFechaCierre(e.target.value)}
                />
                <p className="text-xs text-slate-500">
                  Si no la ponés, la cerrás manualmente cuando quieras.
                </p>
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex gap-2 justify-end pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Creando…" : "Crear evento"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
