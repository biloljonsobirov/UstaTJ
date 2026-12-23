"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/Button";
import { CabinetNav } from "@/components/CabinetNav";
import { useToast } from "@/components/Toast";
import { api } from "@/lib/api";
import { CITIES } from "@/lib/constants";

export default function CabinetPage() {
  const { user, loading, refresh } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await api.patch("/api/auth/me", {
        full_name: String(form.get("full_name") || ""),
        phone: String(form.get("phone") || ""),
        city: String(form.get("city") || ""),
      });
      await refresh();
      toast("Профиль сохранён");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Не удалось сохранить");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return <div className="mx-auto max-w-site px-4 py-16 text-mute">Проверяем сессию…</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-navy">Личный кабинет</h1>
      <p className="mt-2 text-mute">{user.email} · {user.role === "admin" ? "администратор" : user.role === "specialist" ? "специалист" : "клиент"}</p>
      <div className="mt-6">
        <CabinetNav />
      </div>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-3xl border border-line bg-white p-6 shadow-card">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-navy">Имя</span>
          <input name="full_name" defaultValue={user.full_name} className="h-12 w-full rounded-xl border border-line px-3" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-navy">Телефон</span>
          <input name="phone" defaultValue={user.phone} className="h-12 w-full rounded-xl border border-line px-3" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-navy">Город</span>
          <select name="city" defaultValue={user.city} className="h-12 w-full rounded-xl border border-line px-3">
            {!(CITIES as readonly string[]).includes(user.city) && <option>{user.city}</option>}
            {CITIES.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>
        <Button type="submit" loading={saving}>Сохранить</Button>
      </form>
    </div>
  );
}
