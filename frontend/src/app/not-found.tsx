import Link from "next/link";
import { Button } from "@/components/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-site px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-skybrand">Ошибка 404</p>
      <h1 className="mt-3 text-3xl font-extrabold text-navy">Страница не найдена</h1>
      <p className="mt-3 text-mute">Такой страницы нет. Вернитесь на главную или откройте каталог мастеров.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/">
          <Button>На главную</Button>
        </Link>
        <Link href="/catalog">
          <Button variant="secondary">Каталог</Button>
        </Link>
      </div>
    </div>
  );
}
