import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skybrand focus-visible:ring-offset-2">
      <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-navy text-white shadow-card" aria-hidden="true">
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
          <path d="M8 22.5V12.2L16 7.5l8 4.7v10.3" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12.2 22.5v-6.2h7.6v6.2" stroke="#38BDF8" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="16" cy="13.2" r="1.4" fill="#38BDF8" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block text-[17px] font-extrabold tracking-tight text-navy">UstaTJ</span>
          <span className="mt-1 block text-[11px] font-medium text-mute">Мастера рядом</span>
        </span>
      )}
      <span className="sr-only">UstaTJ — на главную</span>
    </Link>
  );
}
