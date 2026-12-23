"use client";

import { MapPin, Star } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { api } from "@/lib/api";
import { Specialist } from "@/lib/types";

function pluralReviews(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "отзыв";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "отзыва";
  return "отзывов";
}

export default function SpecialistPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();
  const [item, setItem] = useState<Specialist | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!/^\d+$/.test(params.id)) {
      setError("Специалист не найден");
      return;
    }
    api
      .get<Specialist>(`/api/specialists/${params.id}`)
      .then(setItem)
      .catch(() => setError("Специалист не найден"));
  }, [params.id]);

  async function submitOrder(event: FormEvent) {
    event.preventDefault();
    if (!item) return;
    if (!user) {
      router.push("/login");
      return;
    }
    setLoading(true);
    try {
      await api.post("/api/orders", {
        specialist_id: item.id,
        service: item.title,
        city: item.city,
        message,
      });
      setOpen(false);
      toast("Заявка отправлена");
      router.push("/orders");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Не удалось создать заказ");
    } finally {
      setLoading(false);
    }
  }

  if (error) {
    return <div className="mx-auto max-w-site px-4 py-16 text-red-700">{error}</div>;
  }
  if (!item) {
    return <div className="mx-auto max-w-site px-4 py-16 text-mute">Загружаем профиль…</div>;
  }

  return (
    <div className="mx-auto grid max-w-site gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <div className="relative aspect-[16/10]">
          <Image src={item.photo_url} alt={`Фото специалиста ${item.full_name}`} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
        </div>
        <div className="p-6">
          <h1 className="text-3xl font-extrabold text-navy">{item.full_name}</h1>
          <p className="mt-2 text-mute">{item.title}</p>
          <p className="mt-4 text-base leading-7 text-ink">{item.bio}</p>
        </div>
      </div>
      <aside className="h-fit rounded-3xl border border-line bg-white p-6 shadow-card">
        <p className="flex items-center gap-1 text-sm font-semibold text-navy">
          <Star className="h-4 w-4 fill-skybrand text-skybrand" /> {item.rating.toFixed(1)} · {item.reviews_count} {pluralReviews(item.reviews_count)}
        </p>
        <p className="mt-3 flex items-center gap-1 text-sm text-mute">
          <MapPin className="h-4 w-4" /> {item.city}
        </p>
        <p className="mt-4 text-2xl font-extrabold text-navy">от {item.price_from} сомони</p>
        <p className="mt-1 text-sm text-mute">Опыт {item.experience_years} лет · {item.category}</p>
        <Button className="mt-6 w-full" onClick={() => (user ? setOpen(true) : router.push("/login"))}>
          Заказать услугу
        </Button>
        <div className="mt-8">
          <h2 className="text-lg font-bold text-navy">Отзывы</h2>
          <div className="mt-4 space-y-4">
            {(item.reviews || []).length === 0 && <p className="text-sm text-mute">Пока нет отзывов.</p>}
            {(item.reviews || []).slice(0, 4).map((review) => (
              <article key={review.id} className="rounded-xl bg-canvas p-4">
                <p className="text-sm font-semibold text-navy">
                  {review.author_name} · {review.rating}/5
                </p>
                <p className="mt-1 text-sm leading-6 text-mute">{review.text}</p>
              </article>
            ))}
            {(item.reviews || []).length > 4 && (
              <p className="text-sm text-mute">
                Показаны последние 4 отзыва из {item.reviews_count}.
              </p>
            )}
          </div>
        </div>
      </aside>
      <Modal open={open} title="Новая заявка" onClose={() => setOpen(false)}>
        <form onSubmit={submitOrder} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-navy">Комментарий к заказу</span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="min-h-28 w-full rounded-xl border border-line px-3 py-2 text-base outline-none focus:border-skybrand focus:ring-2 focus:ring-skybrand/20"
              placeholder="Опишите задачу, удобное время и адрес района"
            />
          </label>
          <Button type="submit" loading={loading} className="w-full">
            Отправить заявку
          </Button>
        </form>
      </Modal>
    </div>
  );
}
