/** BIO AI мұғалімінің маскоты (SVG) */
export function RobotMascot({ className, talking = false }: { className?: string; talking?: boolean }) {
  return (
    <svg viewBox="0 0 240 260" className={className} role="img" aria-label="BIO AI робот-мұғалім">
      <defs>
        <linearGradient id="rb-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8FAFC" />
          <stop offset="1" stopColor="#B6C2D9" />
        </linearGradient>
        <linearGradient id="rb-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0B1B33" />
          <stop offset="1" stopColor="#050B16" />
        </linearGradient>
        <radialGradient id="rb-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#35C6E8" stopOpacity=".55" />
          <stop offset="1" stopColor="#35C6E8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="130" rx="115" ry="115" fill="url(#rb-glow)" />
      {/* бітіру қалпағы */}
      <path d="M60 46 120 20l60 26-60 26Z" fill="#1E3A8A" stroke="#3B82F6" strokeWidth="2" />
      <path d="M84 58v18c20 12 52 12 72 0V58l-36 14Z" fill="#1E3A8A" />
      <path d="M176 48v30" stroke="#F5B940" strokeWidth="3" />
      <circle cx="176" cy="82" r="5" fill="#F5B940" />
      {/* бас */}
      <rect x="52" y="66" width="136" height="104" rx="44" fill="url(#rb-body)" />
      <rect x="40" y="100" width="16" height="40" rx="8" fill="#35C6E8" />
      <rect x="184" y="100" width="16" height="40" rx="8" fill="#35C6E8" />
      <rect x="66" y="84" width="108" height="72" rx="32" fill="url(#rb-screen)" stroke="#35C6E8" strokeOpacity=".5" />
      <path d="M86 116q10-12 20 0M134 116q10-12 20 0" stroke="#35C6E8" strokeWidth="6" strokeLinecap="round" fill="none" />
      {talking ? (
        <ellipse cx="120" cy="136" rx="10" ry="7" fill="#35C6E8">
          <animate attributeName="ry" values="3;8;3" dur=".5s" repeatCount="indefinite" />
        </ellipse>
      ) : (
        <path d="M106 134q14 10 28 0" stroke="#35C6E8" strokeWidth="5" strokeLinecap="round" fill="none" />
      )}
      {/* дене */}
      <rect x="78" y="172" width="84" height="64" rx="26" fill="url(#rb-body)" />
      <circle cx="120" cy="200" r="12" fill="#0B1B33" stroke="#20C997" strokeWidth="3" />
      <path d="M115 200c3-8 7-8 10 0" stroke="#20C997" strokeWidth="2.5" fill="none" />
      <rect x="50" y="180" width="26" height="46" rx="13" fill="url(#rb-body)" />
      <rect x="164" y="180" width="26" height="46" rx="13" fill="url(#rb-body)" />
    </svg>
  );
}
