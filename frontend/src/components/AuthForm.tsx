"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/Button";
import { api } from "@/lib/api";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { User } from "@/lib/types";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const { refresh } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [role, setRole] = useState("client");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      if (mode === "login") {
        await api.post<User>("/api/auth/login", {
          email: String(form.get("email") || ""),
          password: String(form.get("password") || ""),
        });
      } else {
        await api.post<User>("/api/auth/register", {
          email: String(form.get("email") || ""),
          password: String(form.get("password") || ""),
          full_name: String(form.get("full_name") || ""),
          phone: String(form.get("phone") || ""),
          city: String(form.get("city") || "Душанбе"),
          role,
          category: String(form.get("category") || ""),
          title: String(form.get("title") || ""),
        });
      }
      await refresh();
      const me = await api.get<User>("/api/auth/me");
      router.push(me.role === "admin" ? "/admin" : "/cabinet");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось выполнить вход");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-3xl font-extrabold text-navy">{mode === "login" ? "Вход" : "Регистрация"}</h1>
        <p className="mt-2 text-sm text-mute">
          {mode === "login" ? "Войдите, чтобы сохранять мастеров и оформлять заказы." : "Создайте аккаунт клиента или специалиста."}
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-navy">Имя</span>
                <input name="full_name" required minLength={2} className="h-12 w-full rounded-xl border border-line px-3 outline-none focus:border-skybrand focus:ring-2 focus:ring-skybrand/20" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-navy">Телефон</span>
                <input name="phone" className="h-12 w-full rounded-xl border border-line px-3 outline-none focus:border-skybrand focus:ring-2 focus:ring-skybrand/20" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-navy">Город</span>
                <select name="city" className="h-12 w-full rounded-xl border border-line px-3 outline-none focus:border-skybrand focus:ring-2 focus:ring-skybrand/20">
                  {CITIES.map((city) => (
                    <option key={city}>{city}</option>
                  ))}
                </select>
              </label>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-navy">Роль</legend>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setRole("client")} className={`h-11 rounded-xl border text-sm font-semibold ${role === "client" ? "border-navy bg-navy text-white" : "border-line"}`}>
                    Клиент
                  </button>
                  <button type="button" onClick={() => setRole("specialist")} className={`h-11 rounded-xl border text-sm font-semibold ${role === "specialist" ? "border-navy bg-navy text-white" : "border-line"}`}>
                    Специалист
                  </button>
                </div>
              </fieldset>
              {role === "specialist" && (
                <>
                  <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-navy">Категория</span>
                    <select name="category" className="h-12 w-full rounded-xl border border-line px-3">
                      {CATEGORIES.map((item) => (
                        <option key={item.name}>{item.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-navy">Специализация</span>
                    <input name="title" className="h-12 w-full rounded-xl border border-line px-3" placeholder="Например, сантехник" />
                  </label>
                </>
              )}
            </>
          )}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-navy">Email</span>
            <input name="email" type="email" required autoComplete="email" className="h-12 w-full rounded-xl border border-line px-3 outline-none focus:border-skybrand focus:ring-2 focus:ring-skybrand/20" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-navy">Пароль</span>
            <input name="password" type="password" required minLength={mode === "register" ? 8 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} className="h-12 w-full rounded-xl border border-line px-3 outline-none focus:border-skybrand focus:ring-2 focus:ring-skybrand/20" />
          </label>
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <Button type="submit" loading={loading} className="w-full">
            {mode === "login" ? "Войти" : "Создать аккаунт"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-mute">
          {mode === "login" ? (
            <>
              Нет аккаунта? <Link href="/register" className="font-semibold text-skybrand">Зарегистрироваться</Link>
            </>
          ) : (
            <>
              Уже есть аккаунт? <Link href="/login" className="font-semibold text-skybrand">Войти</Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
