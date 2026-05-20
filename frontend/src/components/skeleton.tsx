import { cn } from "@/lib/utils";

// Skeleton genérico con shimmer dorado sutil — coherente con la estética awards.
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-muted/40",
        "before:absolute before:inset-0 before:-translate-x-full before:animate-[skeleton-shimmer_2s_infinite]",
        "before:bg-gradient-to-r before:from-transparent before:via-gold/10 before:to-transparent",
        className,
      )}
    />
  );
}

export function SkeletonEventoCard() {
  return (
    <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
      <div className="flex items-start justify-between gap-2">
        <Skeleton className="w-5 h-5 rounded-full" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-3 w-1/3" />
    </div>
  );
}

export function SkeletonCategoria() {
  return (
    <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-9 w-full rounded-lg" />
      <Skeleton className="h-9 w-full rounded-lg" />
      <Skeleton className="h-9 w-4/5 rounded-lg" />
    </div>
  );
}
