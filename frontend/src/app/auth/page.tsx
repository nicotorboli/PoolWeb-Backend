"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Trophy } from "lucide-react";
import { auth } from "@/lib/auth";

function AuthHandler() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get("token");
    if (token) {
      auth.setToken(token);
      router.replace("/dashboard");
    } else {
      router.replace("/?error=auth");
    }
  }, [params, router]);

  return (
    <div className="text-center space-y-4 animate-pulse">
      <Trophy className="w-10 h-10 text-gold mx-auto" />
      <p className="text-muted-foreground">Iniciando sesión…</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <main className="flex-1 flex items-center justify-center">
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <AuthHandler />
      </Suspense>
    </main>
  );
}
