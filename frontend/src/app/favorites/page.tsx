"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { CabinetNav } from "@/components/CabinetNav";
import { useFavorites } from "@/components/FavoritesProvider";
import { Reveal } from "@/components/Reveal";
import { SpecialistCard } from "@/components/SpecialistCard";
import { api } from "@/lib/api";
import { Specialist } from "@/lib/types";

export default function FavoritesPage() {
  const { user, loading } = useAuth();
  const { ids, ready } = useFavorites();
  const router = useRouter();
  const [items, setItems] = useState<Specialist[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api
      .get<Specialist[]>("/api/favorites")
      .then(setItems)
      .catch((err) => {
        setItems([]);
        setError(err instanceof Error ? err.message : "Не удалось загрузить избранное");
      });
  }, [user]);

  const visible = ready ? items.filter((item) => ids.has(item.id)) : items;

  if (!user) return <div className="mx-auto max-w-site px-4 py-16 text-mute">Проверяем сессию…</div>;

  return (
    <div className="mx-auto max-w-site px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-navy">Избранное</h1>
      <div className="mt-6">
        <CabinetNav />
      </div>
      {error && <p className="mt-8 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {!error && visible.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-line bg-white p-8 text-center text-mute">Вы ещё не сохранили специалистов.</p>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.04}>
              <SpecialistCard specialist={item} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
