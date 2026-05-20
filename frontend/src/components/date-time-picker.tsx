"use client";

import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, X } from "lucide-react";
import "react-day-picker/dist/style.css";

import { cn } from "@/lib/utils";

type Props = {
  valor: Date | null;
  onChange: (d: Date | null) => void;
  placeholder?: string;
};

/**
 * Picker visual con calendario + selectores de hora/minuto.
 * Mantiene la fecha como Date (zona horaria local).
 */
export function DateTimePicker({ valor, onChange, placeholder = "Elegir fecha y hora" }: Props) {
  const [abierto, setAbierto] = useState(false);

  const hora = valor ? valor.getHours() : 23;
  const minuto = valor ? valor.getMinutes() : 59;

  function seleccionarDia(dia: Date | undefined) {
    if (!dia) {
      onChange(null);
      return;
    }
    const nuevo = new Date(dia);
    nuevo.setHours(hora, minuto, 0, 0);
    onChange(nuevo);
  }

  function actualizarHora(h: number) {
    const base = valor ? new Date(valor) : new Date();
    base.setHours(h, minuto, 0, 0);
    onChange(base);
  }

  function actualizarMinuto(m: number) {
    const base = valor ? new Date(valor) : new Date();
    base.setHours(hora, m, 0, 0);
    onChange(base);
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="flex items-center justify-between w-full h-10 px-3 rounded-md border border-input bg-background text-sm hover:border-gold/40 transition-colors"
      >
        <span className={cn("flex items-center gap-2", !valor && "text-muted-foreground")}>
          <CalendarIcon className="w-4 h-4" />
          {valor
            ? valor.toLocaleDateString("es-AR", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : placeholder}
        </span>
        {valor && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
                onChange(null);
              }
            }}
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-destructive cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {abierto && (
        <div className="rounded-md border border-border bg-card p-3 space-y-3">
          <DayPicker
            mode="single"
            selected={valor ?? undefined}
            onSelect={seleccionarDia}
            locale={es}
            disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
            classNames={{
              today: "text-gold font-semibold",
              selected: "bg-gold/20 text-gold rounded-md",
              chevron: "fill-gold",
              day: "p-2 hover:bg-muted rounded-md text-sm cursor-pointer",
              day_button: "w-full h-full",
              caption_label: "text-sm font-semibold",
              month_caption: "flex items-center justify-center py-2",
              weekdays: "text-xs text-muted-foreground",
              weekday: "p-2 font-normal",
            }}
          />
          <div className="flex items-center justify-center gap-2 border-t border-border pt-3">
            <span className="text-xs text-muted-foreground">Hora:</span>
            <select
              value={hora}
              onChange={(e) => actualizarHora(Number(e.target.value))}
              className="h-8 px-2 rounded-md border border-input bg-background text-sm"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>
                  {i.toString().padStart(2, "0")}
                </option>
              ))}
            </select>
            <span>:</span>
            <select
              value={minuto}
              onChange={(e) => actualizarMinuto(Number(e.target.value))}
              className="h-8 px-2 rounded-md border border-input bg-background text-sm"
            >
              {Array.from({ length: 60 }, (_, i) => (
                <option key={i} value={i}>
                  {i.toString().padStart(2, "0")}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              className="ml-auto text-xs px-3 py-1 rounded-md bg-gold/10 text-gold border border-gold/30 hover:bg-gold/20"
            >
              Listo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
