/** Қазақы «қошқар мүйіз» өрнегіне негізделген алтын әшекейлер */
export function OrnamentDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/60 sm:w-24" />
      <svg width="54" height="22" viewBox="0 0 54 22" fill="none" stroke="#D6AD62" strokeWidth="1.4">
        <path d="M27 3c-3 0-5 2-5 5s2.5 4 4 3M27 3c3 0 5 2 5 5s-2.5 4-4 3" />
        <path d="M22 8c-4-3-9-3-12 0s-1 8 3 7M32 8c4-3 9-3 12 0s1 8-3 7" />
        <path d="M27 11v8M24 19h6" />
        <circle cx="4" cy="11" r="1.6" fill="#D6AD62" /><circle cx="50" cy="11" r="1.6" fill="#D6AD62" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/60 sm:w-24" />
    </div>
  );
}

export function OrnamentCorner({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#D6AD62" strokeOpacity=".55" strokeWidth="1.3" aria-hidden>
      <path d="M2 30V8a6 6 0 0 1 6-6h22" />
      <path d="M10 22c0-7 5-12 12-12M14 10c-4 0-6 3-6 6s3 5 5 4M10 14c0 4 3 6 6 6s5-3 4-5" />
      <circle cx="22" cy="22" r="2" fill="#D6AD62" fillOpacity=".5" />
    </svg>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E8CC92" /><stop offset=".5" stopColor="#D6AD62" /><stop offset="1" stopColor="#A9843F" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#172840" stroke="url(#lg)" strokeWidth="2" />
      <path d="M32 9l5.5 9.5 10.5-3-3 10.5 9.5 5.5-9.5 5.5 3 10.5-10.5-3L32 55l-5.5-9.5-10.5 3 3-10.5L9.5 32.5 19 27l-3-10.5 10.5 3z" fill="none" stroke="url(#lg)" strokeWidth="1.6" />
      <text x="32" y="40" fontFamily="Playfair Display, Georgia, serif" fontSize="21" fontWeight="700" fill="url(#lg)" textAnchor="middle">A</text>
    </svg>
  );
}
