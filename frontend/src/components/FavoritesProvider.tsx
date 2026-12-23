"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";
import { Specialist } from "@/lib/types";

type FavoritesContextValue = {
  ids: Set<number>;
  ready: boolean;
  isSaved: (id: number) => boolean;
  toggle: (id: number) => Promise<boolean>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<Set<number>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) {
      setIds(new Set());
      setReady(true);
      return;
    }
    let cancelled = false;
    setReady(false);
    api
      .get<Specialist[]>("/api/favorites")
      .then((items) => {
        if (!cancelled) setIds(new Set(items.map((item) => item.id)));
      })
      .catch(() => {
        if (!cancelled) setIds(new Set());
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const toggle = useCallback(
    async (id: number) => {
      const saved = ids.has(id);
      if (saved) {
        await api.delete(`/api/favorites/${id}`);
        setIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        return false;
      }
      await api.post(`/api/favorites/${id}`);
      setIds((prev) => new Set(prev).add(id));
      return true;
    },
    [ids],
  );

  const value = useMemo(
    () => ({
      ids,
      ready,
      isSaved: (id: number) => ids.has(id),
      toggle,
    }),
    [ids, ready, toggle],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
}
