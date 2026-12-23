"use client";

import { Heart, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useFavorites } from "@/components/FavoritesProvider";
import { useToast } from "@/components/Toast";
import { Specialist } from "@/lib/types";

function pluralReviews(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "отзыв";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "отзыва";
  return "отзывов";
}

export function SpecialistCard({ specialist }: { specialist: Specialist }) {
  const { user } = useAuth();
  const { isSaved, toggle } = useFavorites();
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const saved = isSaved(specialist.id);

  async function toggleFavorite() {
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(true);
    try {
      const nextSaved = await toggle(specialist.id);
      toast(nextSaved ? "Добавлено в избранное" : "Удалено из избранного");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Не удалось обновить избранное");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card-motion overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-canvas">
        <Image
          src={specialist.photo_url}
          alt={`Фото специалиста ${specialist.full_name}`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="card-photo object-cover"
        />
        <button
          type="button"
          onClick={toggleFavorite}
          disabled={busy}
          aria-pressed={saved}
          aria-label={saved ? "Убрать из избранного" : "Добавить в избранное"}
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-navy shadow-card"
        >
          <Heart className={`h-5 w-5 transition ${saved ? "fill-skybrand text-skybrand" : ""}`} />
        </button>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-navy">{specialist.full_name}</h3>
            <p className="mt-1 text-sm text-mute">{specialist.title}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2 py-1 text-xs font-semibold text-navy">
            <Star className="h-3.5 w-3.5 fill-skybrand text-skybrand" aria-hidden="true" />
            {specialist.rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-3 inline-flex items-center gap-1 text-sm text-mute">
          <MapPin className="h-4 w-4" aria-hidden="true" />
          {specialist.city} · {specialist.reviews_count} {pluralReviews(specialist.reviews_count)}
        </p>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-navy">от {specialist.price_from} сомони</p>
          <Link href={`/specialists/${specialist.id}`} className="text-sm font-bold text-skybrand hover:text-navy">
            Профиль
          </Link>
        </div>
      </div>
    </article>
  );
}
