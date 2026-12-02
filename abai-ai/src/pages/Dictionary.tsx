import { useMemo, useState } from 'react';
import { BookMarked, Search, Volume2 } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { terms } from '../data/terms';
import { speak } from '../lib/speech';
import { useAuth } from '../context/AuthContext';

const CATS = ['Барлығы', 'Көркемдегіш құрал', 'Өлең құрылысы', 'Жанр', 'Шығарма құрылымы', 'Тіл білімі'] as const;

export default function Dictionary() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<(typeof CATS)[number]>('Барлығы');
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const { award } = useAuth();
  const list = useMemo(() => terms
    .filter((t) => (cat === 'Барлығы' || t.category === cat) && (!q || `${t.term} ${t.definition}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.term.localeCompare(b.term, 'kk')), [q, cat]);
  const letters = Array.from(new Set(list.map((t) => t.term[0].toUpperCase())));

  function open(term: string) {
    if (opened.has(term)) return;
    const next = new Set(opened).add(term);
    setOpened(next);
    award(1, (s) => { s.dictionary = Math.max(s.dictionary, next.size); });
  }

  return (
    <>
      <PageHeader icon={BookMarked} title="Әдеби терминдер сөздігі" subtitle={`${terms.length} термин: көркемдегіш құралдар, өлең құрылысы, жанрлар, шығарма құрылымы, тіл білімі.`} crumbs={[{ label: 'Сөздік' }]} />
      <div className="container-x py-8">
        <div className="mb-4 relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ivory/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Терминді іздеу…" className="input pl-9" />
        </div>
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {CATS.map((c) => <button key={c} onClick={() => setCat(c)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm ${cat === c ? 'bg-gold-grad text-navy-900' : 'border border-white/10 text-ivory/75'}`}>{c}</button>)}
        </div>
        {letters.map((l) => (
          <div key={l} className="mb-6">
            <p className="mb-2 font-serif text-2xl font-bold text-gold">{l}</p>
            <div className="grid gap-3 md:grid-cols-2">
              {list.filter((t) => t.term[0].toUpperCase() === l).map((t) => (
                <details key={t.term} onToggle={(e) => (e.target as HTMLDetailsElement).open && open(t.term)} className="card group p-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
                    <span className="font-semibold">{t.term}</span>
                    <span className="text-[11px] text-ivory/45">{t.category}</span>
                  </summary>
                  <p className="mt-3 text-sm text-ivory/80">{t.definition}</p>
                  {t.example && <p className="mt-2 rounded-lg bg-gold/5 px-3 py-2 font-serif text-sm italic text-gold-light">Мысал: {t.example}</p>}
                  <button onClick={() => speak(`${t.term}. ${t.definition}`)} className="mt-2 inline-flex items-center gap-1 text-xs text-gold"><Volume2 className="h-3.5 w-3.5" /> Тыңдау</button>
                </details>
              ))}
            </div>
          </div>
        ))}
        {!list.length && <p className="py-10 text-center text-ivory/50">Термин табылмады.</p>}
      </div>
    </>
  );
}
