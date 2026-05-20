"use client";

import { useEffect, useState } from "react";

type Entry<T> = { data: T; timestamp: number };

const store = new Map<string, Entry<unknown>>();
const TTL_MS = 30_000;

export function leerCache<T>(key: string): T | null {
  const entry = store.get(key) as Entry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.timestamp > TTL_MS) return null;
  return entry.data;
}

export function guardarCache<T>(key: string, data: T) {
  store.set(key, { data, timestamp: Date.now() });
}

export function invalidarCache(prefijo?: string) {
  if (!prefijo) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefijo)) store.delete(key);
  }
}

/**
 * stale-while-revalidate: si hay data cacheada, la devuelve al toque y refetchea
 * en background. Si no, espera el fetch.
 */
export function useCachedFetch<T>(key: string, fetcher: () => Promise<T>) {
  const cached = store.get(key) as Entry<T> | undefined;
  const [data, setData] = useState<T | null>(cached?.data ?? null);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!key) {
      setLoading(false);
      return;
    }
    const ahora = Date.now();
    const entry = store.get(key) as Entry<T> | undefined;
    const fresco = entry && ahora - entry.timestamp < TTL_MS;
    if (fresco) {
      setData(entry.data);
      setLoading(false);
      return;
    }

    let cancelado = false;
    if (!entry) setLoading(true);
    fetcher()
      .then((d) => {
        if (cancelado) return;
        store.set(key, { data: d, timestamp: Date.now() });
        setData(d);
        setError(null);
      })
      .catch((e) => {
        if (!cancelado) setError(e);
      })
      .finally(() => {
        if (!cancelado) setLoading(false);
      });

    return () => {
      cancelado = true;
    };
  }, [key]);

  return { data, loading, error, setData };
}
