"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SearchBar } from "@/components/SearchBar";
import { SpecialistCard } from "@/components/SpecialistCard";
import { api } from "@/lib/api";
import { Specialist } from "@/lib/types";

function CatalogInner() {
  const params = useSearchParams();
  const q = params.get("q") || "";
  const city = params.get("city") || "";
  const category = params.get("category") || "";
  const [items, setItems] = useState<Specialist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = useMemo(() => {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (city) search.set("city", city);
    if (category) search.set("category", category);
    const suffix = search.toString();
    return suffix ? `/api/specialists?${suffix}` : "/api/specialists";
  }, [q, city, category]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .get<Specialist[]>(query)
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Ошибка загрузки");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  return (
    <div className="mx-auto max-w-site px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-navy">Каталог специалистов</h1>
      <p className="mt-2 text-mute">Фильтруйте по городу, категории и имени мастера.</p>
      <div className="mt-6">
        <SearchBar initialQuery={q} initialCity={city} initialCategory={category} />
      </div>
      {loading && <p className="mt-8 text-sm text-mute">Загружаем специалистов…</p>}
      {error && <p className="mt-8 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="mt-8 rounded-2xl border border-line bg-white p-8 text-center text-mute">По этим фильтрам специалистов пока нет.</p>
      )}
      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item, index) => (
          <Reveal key={item.id} delay={Math.min(index, 8) * 0.04}>
            <SpecialistCard specialist={item} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-site px-4 py-10 text-mute">Загрузка каталога…</div>}>
      <CatalogInner />
    </Suspense>
  );
}
