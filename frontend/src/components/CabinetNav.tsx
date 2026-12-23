"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/cabinet", label: "Профиль" },
  { href: "/favorites", label: "Избранное" },
  { href: "/orders", label: "Заказы" },
];

export function CabinetNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Разделы кабинета">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${pathname === item.href ? "bg-navy text-white" : "bg-white text-navy border border-line"}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
