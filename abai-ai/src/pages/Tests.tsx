import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, Clock, ListChecks, ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { builtinTests } from '../data/tests';
import { curriculum } from '../data/curriculum';
import { questionTypeLabel } from '../lib/grading';

export default function Tests() {
  const cats = useMemo(() => Array.from(new Set(builtinTests.map((t) => t.category))), []);
  const [cat, setCat] = useState('');
  const list = builtinTests.filter((t) => !cat || t.category === cat);
  return (
    <>
      <PageHeader icon={ClipboardCheck} title="Интерактивті тест" subtitle="Бір және бірнеше дұрыс жауап, сәйкестендіру, бос орын толтыру, дұрыс/бұрыс, мәтін талдау және уақытпен орындалатын тесттер. Автоматты бағалау, нәтиже сақталады." crumbs={[{ label: 'Тесттер' }]} />
      <div className="container-x py-8">
        <div className="mb-6 flex flex-wrap gap-2">
          <button onClick={() => setCat('')} className={`rounded-lg px-3 py-1.5 text-sm ${!cat ? 'bg-gold-grad text-navy-900' : 'border border-white/10'}`}>Барлығы</button>
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-lg px-3 py-1.5 text-sm ${cat === c ? 'bg-gold-grad text-navy-900' : 'border border-white/10'}`}>{c}</button>)}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => {
            const types = Array.from(new Set(t.questions.map((q) => q.type)));
            return (
              <Link key={t.id} to={`/test/${t.id}`} className="card card-hover group flex flex-col p-6">
                <span className="chip self-start">{t.category}</span>
                <h3 className="mt-3 font-serif text-xl font-semibold">{t.title}</h3>
                {t.description && <p className="mt-1 text-sm text-ivory/60">{t.description}</p>}
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-ivory/55">
                  <span className="flex items-center gap-1"><ListChecks className="h-3.5 w-3.5 text-gold" /> {t.questions.length} сұрақ</span>
                  {t.timeLimitSec && <span className="flex items-center gap-1 text-rose-300"><Clock className="h-3.5 w-3.5" /> {Math.round(t.timeLimitSec / 60)} мин</span>}
                </div>
                <div className="mt-3 flex flex-1 flex-wrap content-start gap-1">{types.map((ty) => <span key={ty} className="rounded bg-white/5 px-2 py-0.5 text-[11px] text-ivory/60">{questionTypeLabel[ty]}</span>)}</div>
                <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-gold">Бастау <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </Link>
            );
          })}
        </div>

        <h2 className="h-display mb-4 mt-12 text-2xl">Сынып бойынша сабақ тесттері</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {curriculum.map((l) => (
            <Link key={l.id} to={`/test/lesson-${l.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm hover:border-gold/40">
              <span className="min-w-0"><span className="mr-2 font-bold text-gold">{l.grade}</span><span className="text-ivory/80">{l.title}</span></span>
              <ArrowRight className="h-4 w-4 shrink-0 text-gold" />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
