"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/Button";
import { api } from "@/lib/api";
import { Order, Specialist, User } from "@/lib/types";

type Stats = { users: number; specialists: number; orders: number; pending_specialists: number };

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [pending, setPending] = useState<Specialist[]>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "admin") {
      router.push("/cabinet");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    Promise.all([
      api.get<Stats>("/api/admin/stats"),
      api.get<User[]>("/api/admin/users"),
      api.get<Order[]>("/api/admin/orders"),
      api.get<Specialist[]>("/api/admin/specialists?verified=false"),
    ])
      .then(([nextStats, nextUsers, nextOrders, nextPending]) => {
        setStats(nextStats);
        setUsers(nextUsers);
        setOrders(nextOrders);
        setPending(nextPending);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Нет доступа"));
  }, [user]);

  async function verifySpecialist(id: number) {
    setBusyId(id);
    try {
      await api.patch(`/api/admin/specialists/${id}/verify`);
      setPending((prev) => prev.filter((item) => item.id !== id));
      setStats((prev) =>
        prev
          ? { ...prev, pending_specialists: Math.max(0, prev.pending_specialists - 1) }
          : prev,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось подтвердить специалиста");
    } finally {
      setBusyId(null);
    }
  }

  if (!user || user.role !== "admin") {
    return <div className="mx-auto max-w-site px-4 py-16 text-mute">Проверяем права доступа…</div>;
  }

  return (
    <div className="mx-auto max-w-site px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-navy">Панель администратора</h1>
      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Пользователи", stats?.users],
          ["Специалисты", stats?.specialists],
          ["Заказы", stats?.orders],
          ["На проверке", stats?.pending_specialists],
        ].map(([label, value]) => (
          <article key={String(label)} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <p className="text-sm text-mute">{label}</p>
            <p className="mt-2 text-3xl font-extrabold text-navy">{value ?? "—"}</p>
          </article>
        ))}
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-bold text-navy">Специалисты на проверке</h2>
        <div className="mt-4 space-y-3">
          {pending.length === 0 && <p className="rounded-2xl border border-line bg-white p-4 text-sm text-mute">Новых заявок нет.</p>}
          {pending.map((item) => (
            <article key={item.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-navy">{item.full_name}</p>
                <p className="text-sm text-mute">{item.title} · {item.city}</p>
              </div>
              <Button loading={busyId === item.id} onClick={() => verifySpecialist(item.id)}>
                Подтвердить
              </Button>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-bold text-navy">Пользователи</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-canvas text-mute">
              <tr>
                <th className="px-4 py-3 font-semibold">Имя</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Роль</th>
                <th className="px-4 py-3 font-semibold">Город</th>
              </tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id} className="border-t border-line">
                  <td className="px-4 py-3">{item.full_name}</td>
                  <td className="px-4 py-3">{item.email}</td>
                  <td className="px-4 py-3">{item.role}</td>
                  <td className="px-4 py-3">{item.city}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-bold text-navy">Заказы</h2>
        <div className="mt-4 space-y-3">
          {orders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-line bg-white p-4">
              <p className="font-semibold text-navy">{order.service}</p>
              <p className="text-sm text-mute">{order.specialist_name} · {order.status}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
