"use client";

import { CheckCircle2, Clock3, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryCard } from "@/components/CategoryCard";
import { Reveal } from "@/components/Reveal";
import { SearchBar } from "@/components/SearchBar";
import { SpecialistCard } from "@/components/SpecialistCard";
import { Button } from "@/components/Button";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { Specialist } from "@/lib/types";

const BENEFITS = [
  { icon: ShieldCheck, title: "Проверенные профили", text: "Рейтинг, отзывы и отметка проверки помогают выбрать спокойно." },
  { icon: Clock3, title: "Быстрый заказ", text: "Опишите задачу, выберите мастера и получите отклик без лишних звонков." },
  { icon: Sparkles, title: "Прозрачные цены", text: "Стартовая стоимость видна сразу, до начала работы." },
];

const STEPS = [
  { n: "01", title: "Найдите услугу", text: "Укажите город и категорию — каталог покажет подходящих мастеров." },
  { n: "02", title: "Сравните профили", text: "Смотрите опыт, отзывы и стоимость, сохраняйте понравившихся в избранное." },
  { n: "03", title: "Оформите заказ", text: "Отправьте заявку и следите за статусом в личном кабинете." },
];

const TESTIMONIALS = [
  { name: "Мадина Каримова", city: "Душанбе", text: "Нашла сантехника за десять минут. Мастер приехал вечером и всё сделал аккуратно." },
  { name: "Шерзод Алиев", city: "Худжанд", text: "Удобно сравнивать отзывы. Электрик объяснил работы заранее, без сюрпризов в цене." },
  { name: "Лола Рахимова", city: "Бохтар", text: "Заказывала уборку после ремонта. Сервис спокойный, без давления и лишних звонков." },
];

export default function HomePage() {
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<Specialist[]>("/api/specialists")
      .then((data) => setSpecialists(data.slice(0, 6)))
      .catch(() => setError("Каталог временно недоступен. Запустите backend на порту 8000."));
  }, []);

  useEffect(() => {
    if (!specialists.length && !error) return;
    if (window.location.hash !== "#how") return;
    document.getElementById("how")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [specialists, error]);

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.22),transparent_42%)]" />
        <div className="relative mx-auto max-w-site px-4 pb-16 pt-14 sm:px-6 lg:pb-20 lg:pt-20">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-skyglow">Платформа услуг Таджикистана</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Найдите мастера, которому можно доверить дом и работу
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
              UstaTJ собирает проверенных специалистов по городам: ремонт, уборка, обучение и сервис. Сравните рейтинги и оформите заказ без хаоса в мессенджерах.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="mt-8">
            <SearchBar />
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 py-16 sm:px-6">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-navy">Популярные категории</h2>
              <p className="mt-2 text-mute">Выберите направление и сразу перейдите к специалистам.</p>
            </div>
            <Link href="/catalog" className="hidden text-sm font-bold text-skybrand sm:inline">
              Весь каталог
            </Link>
          </div>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((item, index) => (
            <Reveal key={item.name} delay={index * 0.04}>
              <CategoryCard name={item.name} hint={item.hint} icon={item.icon} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-site px-4 sm:px-6">
          <Reveal>
            <h2 className="text-3xl font-extrabold text-navy">Лучшие специалисты</h2>
            <p className="mt-2 text-mute">Высокий рейтинг, живые отзывы и понятная стоимость.</p>
          </Reveal>
          {error && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {specialists.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.05}>
                <SpecialistCard specialist={item} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-site px-4 py-16 sm:px-6">
        <Reveal>
          <h2 className="text-3xl font-extrabold text-navy">Как это работает</h2>
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <Reveal key={step.n} delay={index * 0.06}>
              <article className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <p className="text-sm font-bold text-skybrand">{step.n}</p>
                <h3 className="mt-3 text-xl font-bold text-navy">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-mute">{step.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-site px-4 sm:px-6">
          <Reveal>
            <h2 className="text-3xl font-extrabold text-navy">Почему UstaTJ</h2>
          </Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {BENEFITS.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <article className="rounded-2xl bg-canvas p-6">
                  <item.icon className="h-6 w-6 text-skybrand" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-mute">{item.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 py-16 sm:px-6">
        <Reveal>
          <h2 className="text-3xl font-extrabold text-navy">Отзывы клиентов</h2>
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((item, index) => (
            <Reveal key={item.name} delay={index * 0.05}>
              <blockquote className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <p className="text-sm leading-7 text-ink">“{item.text}”</p>
                <footer className="mt-4 text-sm font-semibold text-navy">
                  {item.name} · {item.city}
                </footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 pb-8 sm:px-6">
        <Reveal>
          <div className="overflow-hidden rounded-3xl bg-navy px-6 py-10 text-white sm:px-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-3xl font-extrabold">Создайте аккаунт за минуту</h2>
                <p className="mt-3 max-w-xl text-white/80">Сохраняйте мастеров, оформляйте заказы и следите за статусом в одном кабинете.</p>
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-skyglow">
                  <CheckCircle2 className="h-4 w-4" /> Без скрытых комиссий на старте
                </p>
              </div>
              <Link href="/register">
                <Button variant="sky">Зарегистрироваться</Button>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
