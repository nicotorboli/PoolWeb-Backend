"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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

  return <p className="text-slate-500">Iniciando sesión…</p>;
}

export default function AuthCallbackPage() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <Suspense fallback={<p className="text-slate-500">Cargando…</p>}>
        <AuthHandler />
      </Suspense>
    </main>
  );
}
