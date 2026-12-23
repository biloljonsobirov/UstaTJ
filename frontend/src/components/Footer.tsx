import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="mx-auto grid max-w-site gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-mute">
            UstaTJ помогает найти проверенных мастеров в Таджикистане: от срочного ремонта до обучения и дизайна.
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-navy">Платформа</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-mute">
            <Link href="/catalog">Каталог</Link>
            <Link href="/register">Регистрация</Link>
            <Link href="/login">Вход</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-bold text-navy">Кабинет</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-mute">
            <Link href="/orders">Мои заказы</Link>
            <Link href="/favorites">Избранное</Link>
            <Link href="/cabinet">Профиль</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-mute">© {new Date().getFullYear()} UstaTJ. Все права защищены.</div>
    </footer>
  );
}
