import {
  Car,
  Droplets,
  GraduationCap,
  Hammer,
  PenTool,
  Sparkles,
  Wind,
  Zap,
} from "lucide-react";
import Link from "next/link";

const ICONS = {
  droplets: Droplets,
  zap: Zap,
  hammer: Hammer,
  sparkles: Sparkles,
  graduation: GraduationCap,
  wind: Wind,
  pen: PenTool,
  car: Car,
};

export function CategoryCard({
  name,
  hint,
  icon,
}: {
  name: string;
  hint: string;
  icon: keyof typeof ICONS;
}) {
  const Icon = ICONS[icon];
  return (
    <Link
      href={`/catalog?category=${encodeURIComponent(name)}`}
      className="card-motion block rounded-2xl border border-line bg-white p-5 shadow-card"
    >
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-canvas text-skybrand">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-bold text-navy">{name}</h3>
      <p className="mt-1 text-sm leading-6 text-mute">{hint}</p>
    </Link>
  );
}
