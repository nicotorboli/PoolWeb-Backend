import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { googleLoginUrl } from "@/lib/auth";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center p-6">
      <div className="max-w-2xl text-center space-y-8">
        <div className="space-y-3">
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
            Awards entre amigos 🏆
          </h1>
          <p className="text-xl text-slate-300">
            Creá categorías, juntá votos y revelá los ganadores en vivo. Sin spoilers.
          </p>
        </div>

        <Card className="bg-slate-800/50 border-slate-700 text-left">
          <CardContent className="p-8 space-y-4">
            <p className="text-slate-200">
              Como admin, creás el evento y las categorías. Compartís el link con tus
              amigos para que voten con su mail. El día de la ceremonia, abrís la
              vista de presentación y los ganadores se revelan uno por uno.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <a href={googleLoginUrl()}>
                <Button size="lg" className="w-full sm:w-auto">
                  Iniciar sesión con Google
                </Button>
              </a>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Ir al dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-sm text-slate-400">
          Plan FREE: 1 evento activo · Plan PRO: eventos ilimitados y co-admins
        </p>
      </div>
    </main>
  );
}
