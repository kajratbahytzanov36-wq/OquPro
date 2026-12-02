import { BookMarked } from 'lucide-react';
import { quoteById } from '../lib/corpus';

export function QuoteBlock({ id }: { id: string }) {
  const q = quoteById(id);
  if (!q) return null;
  return (
    <figure className="quote-box text-lg">
      <figcaption className="mb-1.5 flex items-center gap-1.5 font-sans text-[11px] font-semibold not-italic uppercase tracking-wider text-gold">
        <BookMarked className="h-3 w-3" /> Түпнұсқа мәтін
      </figcaption>
      «{q.text}»
      <p className="mt-2 font-sans text-xs not-italic text-ivory/55">— Абай, {q.source}</p>
    </figure>
  );
}

export function AiNote({ children, title = 'Түсіндірме' }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-600/40 p-5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ivory/45">{title}</p>
      <div className="leading-relaxed text-ivory/85">{children}</div>
    </div>
  );
}
