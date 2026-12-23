"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { CATEGORIES, CITIES } from "@/lib/constants";

export function SearchBar({
  initialQuery = "",
  initialCity = "",
  initialCategory = "",
}: {
  initialQuery?: string;
  initialCity?: string;
  initialCategory?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);
  const [category, setCategory] = useState(initialCategory);

  useEffect(() => {
    setQuery(initialQuery);
    setCity(initialCity);
    setCategory(initialCategory);
  }, [initialQuery, initialCity, initialCategory]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city) params.set("city", city);
    if (category) params.set("category", category);
    router.push(`/catalog?${params.toString()}`);
  }

  return (
    <form onSubmit={onSubmit} className="search-shell grid gap-3 rounded-2xl bg-white p-3 shadow-lift md:grid-cols-[1.4fr_1fr_1fr_auto]">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-mute">Услуга или специалист</span>
        <span className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-12 w-full rounded-xl border border-line bg-canvas pl-10 pr-3 text-base text-ink outline-none transition focus:border-skybrand focus:ring-2 focus:ring-skybrand/20"
            placeholder="Например, сантехник"
          />
        </span>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-mute">Город</span>
        <select
          value={city}
          onChange={(event) => setCity(event.target.value)}
          className="h-12 w-full rounded-xl border border-line bg-canvas px-3 text-base text-ink outline-none transition focus:border-skybrand focus:ring-2 focus:ring-skybrand/20"
        >
          <option value="">Все города</option>
          {CITIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-mute">Категория</span>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="h-12 w-full rounded-xl border border-line bg-canvas px-3 text-base text-ink outline-none transition focus:border-skybrand focus:ring-2 focus:ring-skybrand/20"
        >
          <option value="">Все категории</option>
          {CATEGORIES.map((item) => (
            <option key={item.name}>{item.name}</option>
          ))}
        </select>
      </label>
      <div className="flex items-end">
        <Button type="submit" className="h-12 w-full md:w-auto">
          Найти
        </Button>
      </div>
    </form>
  );
}
