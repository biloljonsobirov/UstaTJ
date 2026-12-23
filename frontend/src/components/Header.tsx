"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/Button";
import { Logo } from "@/components/Logo";
import { easeOut } from "@/lib/motion";

const LINKS = [
  { href: "/catalog", label: "Каталог" },
  { href: "/#how", label: "Как это работает" },
  { href: "/register", label: "Стать мастером" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-site items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex" aria-label="Основная навигация">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              data-active={pathname === link.href}
              className="nav-link text-sm font-semibold text-mute hover:text-navy"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/favorites" className="grid h-11 w-11 place-items-center rounded-xl text-navy hover:bg-canvas" aria-label="Избранное">
            <Heart className="h-5 w-5" />
          </Link>
          {user ? (
            <>
              <Button variant="secondary" onClick={() => router.push(user.role === "admin" ? "/admin" : "/cabinet")}>
                <UserRound className="h-4 w-4" />
                Кабинет
              </Button>
              <Button
                variant="ghost"
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
              >
                Выйти
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => router.push("/login")}>
                Войти
              </Button>
              <Button onClick={() => router.push("/register")}>Регистрация</Button>
            </>
          )}
        </div>
        <button
          className="grid h-11 w-11 place-items-center rounded-xl text-navy md:hidden"
          aria-expanded={open}
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: easeOut }}
            className="border-t border-line bg-white px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-2">
              {LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="rounded-xl px-3 py-3 text-sm font-semibold text-navy hover:bg-canvas" onClick={() => setOpen(false)}>
                  {link.label}
                </Link>
              ))}
              <Link href="/favorites" className="rounded-xl px-3 py-3 text-sm font-semibold text-navy hover:bg-canvas" onClick={() => setOpen(false)}>
                Избранное
              </Link>
              {user ? (
                <>
                  <Link href={user.role === "admin" ? "/admin" : "/cabinet"} className="rounded-xl px-3 py-3 text-sm font-semibold text-navy hover:bg-canvas" onClick={() => setOpen(false)}>
                    Кабинет
                  </Link>
                  <button
                    type="button"
                    className="rounded-xl px-3 py-3 text-left text-sm font-semibold text-navy hover:bg-canvas"
                    onClick={async () => {
                      setOpen(false);
                      await logout();
                      router.push("/");
                    }}
                  >
                    Выйти
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="rounded-xl px-3 py-3 text-sm font-semibold text-navy hover:bg-canvas" onClick={() => setOpen(false)}>
                    Войти
                  </Link>
                  <Link href="/register" className="rounded-xl bg-navy px-3 py-3 text-center text-sm font-semibold text-white" onClick={() => setOpen(false)}>
                    Регистрация
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
