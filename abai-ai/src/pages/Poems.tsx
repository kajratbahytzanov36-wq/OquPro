import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Feather, ArrowRight } from 'lucide-react';
import { PageHeader, GradePicker } from '../components/ui';
import { poems } from '../data/poems';
import { quoteById } from '../lib/corpus';

export default function Poems() {
  const [grade, setGrade] = useState<number | null>(null);
  const list = poems.filter((p) => !grade || p.grades.includes(grade));
  return (
    <>
      <PageHeader icon={Feather} title="Өлеңдер әлемі" subtitle="Абай лирикасы: табиғат, махаббат, ғақлия, философиялық өлеңдер. Түпнұсқа үзінділер мен талдау." crumbs={[{ label: 'Өлеңдер' }]} />
      <div className="container-x py-8">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="text-sm text-ivory/60">Сынып бойынша сүзу:</span>
          <button onClick={() => setGrade(null)} className={`rounded-lg px-3 py-1.5 text-sm ${grade === null ? 'bg-gold-grad text-navy-900' : 'border border-white/10'}`}>Барлығы</button>
          <GradePicker value={grade ?? 0} onChange={setGrade} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => {
            const first = quoteById(p.quoteIds[0]);
            return (
              <Link key={p.id} to={`/olender/${p.id}`} className="card card-hover group flex flex-col p-6">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-xl font-semibold">{p.title}</h3>
                  {p.year && <span className="chip shrink-0">{p.year}</span>}
                </div>
                <p className="mt-1 text-xs text-gold/80">{p.genre}</p>
                {first && <p className="mt-4 flex-1 whitespace-pre-line border-l-2 border-gold/40 pl-3 font-serif italic text-ivory/75">{first.text.split('\n').slice(0, 2).join('\n')}…</p>}
                <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-gold">Оқу және талдау <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
