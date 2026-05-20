import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center px-6 py-12">
      <div className="max-w-md text-center space-y-6">
        <div className="inline-flex w-16 h-16 rounded-full bg-gold/10 border border-gold/30 items-center justify-center">
          <Compass className="w-8 h-8 text-gold" />
        </div>

        <div className="space-y-2">
          <h1 className="text-5xl font-bold gold-shimmer">404</h1>
          <p className="text-xl">Esta página no existe</p>
          <p className="text-muted-foreground">
            Verificá el link o volvé al inicio.
          </p>
        </div>

        <Link href="/">
          <Button className="gap-2">
            <Home className="w-4 h-4" />
            Ir al inicio
          </Button>
        </Link>
      </div>
    </main>
  );
}
