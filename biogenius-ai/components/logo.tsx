import Link from "next/link";

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#20C997" />
          <stop offset="1" stopColor="#35C6E8" />
        </linearGradient>
      </defs>
      <path d="M32 6c14 6 22 18 20 32-2 12-12 20-20 20S14 50 12 38C10 24 18 12 32 6Z" fill="url(#lg1)" opacity=".18" />
      <path d="M24 12c0 13 16 15 16 28s-16 1-16 13M40 12c0 13-16 15-16 28" stroke="url(#lg1)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M27 22h10M25.5 31h13M27 41h10" stroke="#8B7CFF" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ compact = false, href = "/" }: { compact?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="BIOGENIUS AI басты бет">
      <LogoMark />
      {!compact && (
        <div className="leading-tight">
          <p className="font-display text-lg font-bold tracking-tight text-ink">
            BIOGENIUS <span className="text-brand">AI</span>
          </p>
          <p className="text-[10px] text-ink-3">Біл. Зертте. Тәжірибе жаса. Дәлелде.</p>
        </div>
      )}
    </Link>
  );
}
