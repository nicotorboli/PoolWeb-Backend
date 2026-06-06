"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { mensajeAmigable } from "@/lib/errors";

// Componente reusable de subida de imagen: muestra la imagen actual (o un
// placeholder) y al clickear abre el selector de archivos, sube vía onUpload
// y maneja su propio estado de carga + toasts.
export function ImageUpload({
  imagenUrl,
  onUpload,
  label = "Subir imagen",
  className = "",
  shape = "rounded-2xl",
  aspect = "aspect-square",
}: {
  imagenUrl: string | null | undefined;
  onUpload: (file: File) => Promise<void>;
  label?: string;
  className?: string;
  shape?: string;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // permite re-subir el mismo archivo
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("El archivo debe ser una imagen.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("La imagen supera el tamaño máximo de 5MB.");
      return;
    }
    setSubiendo(true);
    try {
      await onUpload(file);
      toast.success("Imagen actualizada");
    } catch (err) {
      toast.error(mensajeAmigable(err));
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      disabled={subiendo}
      className={`group relative overflow-hidden border border-border bg-card transition-all hover:border-gold/40 disabled:cursor-wait ${shape} ${aspect} ${className}`}
    >
      {imagenUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imagenUrl} alt={label} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-muted-foreground">
          <ImagePlus className="w-6 h-6 text-gold/60" />
          <span className="text-xs">{label}</span>
        </div>
      )}

      <div className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity">
        {subiendo ? (
          <Loader2 className="w-5 h-5 text-gold animate-spin" />
        ) : imagenUrl ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-foreground">
            <Pencil className="w-3.5 h-3.5" />
            Cambiar
          </span>
        ) : null}
      </div>

      {subiendo && !imagenUrl && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/60">
          <Loader2 className="w-5 h-5 text-gold animate-spin" />
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFile} />
    </button>
  );
}
