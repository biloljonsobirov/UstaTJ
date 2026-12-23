"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/Button";
import { CabinetNav } from "@/components/CabinetNav";
import { useToast } from "@/components/Toast";
import { api } from "@/lib/api";
import { Order } from "@/lib/types";

const STATUS: Record<string, string> = {
  new: "Новая",
  accepted: "Принята",
  done: "Завершена",
};

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const isSpecialist = user?.role === "specialist";

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api
      .get<Order[]>("/api/orders")
      .then(setItems)
      .catch((err) => {
        setItems([]);
        setError(err instanceof Error ? err.message : "Не удалось загрузить заказы");
      });
  }, [user]);

  async function updateStatus(orderId: number, status: "accepted" | "done") {
    setBusyId(orderId);
    try {
      const updated = await api.patch<Order>(`/api/orders/${orderId}`, { status });
      setItems((prev) => prev.map((item) => (item.id === orderId ? updated : item)));
      toast(status === "accepted" ? "Заявка принята" : "Заявка завершена");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Не удалось обновить статус");
    } finally {
      setBusyId(null);
    }
  }

  if (!user) return <div className="mx-auto max-w-site px-4 py-16 text-mute">Проверяем сессию…</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-navy">{isSpecialist ? "Входящие заказы" : "Мои заказы"}</h1>
      <div className="mt-6">
        <CabinetNav />
      </div>
      <div className="mt-6 space-y-3">
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {!error && items.length === 0 && <p className="rounded-2xl border border-line bg-white p-8 text-center text-mute">Заказов пока нет.</p>}
        {items.map((order) => (
          <article key={order.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-navy">{order.service}</h2>
                <p className="mt-1 text-sm text-mute">
                  {isSpecialist ? order.client_name || "Клиент" : order.specialist_name} · {order.city}
                </p>
              </div>
              <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-navy">{STATUS[order.status] || order.status}</span>
            </div>
            {order.message && <p className="mt-3 text-sm leading-6 text-mute">{order.message}</p>}
            {isSpecialist && order.status !== "done" && (
              <div className="mt-4 flex flex-wrap gap-2">
                {order.status === "new" && (
                  <Button loading={busyId === order.id} onClick={() => updateStatus(order.id, "accepted")}>
                    Принять
                  </Button>
                )}
                <Button variant="secondary" loading={busyId === order.id} onClick={() => updateStatus(order.id, "done")}>
                  Завершить
                </Button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
