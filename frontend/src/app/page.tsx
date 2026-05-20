import Link from "next/link";
import { Sparkles, Trophy, Users, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { googleLoginUrl } from "@/lib/auth";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 relative overflow-hidden">
      {/* Sutil grano dorado de fondo */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-overlay"
           style={{
             backgroundImage:
               "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
           }} />

      <div className="max-w-3xl text-center space-y-10 relative">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/30 bg-gold/5 text-gold text-sm">
          <Sparkles className="w-3.5 h-3.5" />
          Votación con revelación en vivo
        </div>

        <div className="space-y-5">
          <h1 className="text-6xl sm:text-7xl font-bold leading-none">
            <span className="gold-shimmer">Awards</span>
            <br />
            <span className="text-foreground/90 italic font-normal text-5xl sm:text-6xl">
              entre amigos
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto">
            Creá categorías, juntá votos durante días y revelá a los ganadores
            uno por uno el día de la ceremonia.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <a href={googleLoginUrl()}>
            <Button size="lg" className="w-full sm:w-auto gold-glow gap-2">
              <Trophy className="w-4 h-4" />
              Iniciar con Google
            </Button>
          </a>
          <Link href="/dashboard">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Ya tengo cuenta
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 pt-12 max-w-2xl mx-auto">
          <Feature
            icon={<Sparkles className="w-5 h-5" />}
            title="Creás"
            text="Definí categorías y nominados en minutos."
          />
          <Feature
            icon={<Vote className="w-5 h-5" />}
            title="Votan"
            text="Tus amigos votan con su mail. Un voto por categoría."
          />
          <Feature
            icon={<Trophy className="w-5 h-5" />}
            title="Revelás"
            text="El día de la ceremonia, slideshow dramático."
          />
        </div>

        <p className="text-xs text-muted-foreground/70 pt-6 flex items-center justify-center gap-2">
          <Users className="w-3 h-3" /> FREE: 1 evento activo · PRO: ilimitados + co-admins
        </p>
      </div>
    </main>
  );
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="text-left p-5 rounded-xl bg-card/40 border border-border backdrop-blur-sm">
      <div className="text-gold mb-3">{icon}</div>
      <p className="font-semibold mb-1">{title}</p>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
