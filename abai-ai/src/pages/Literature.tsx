import { useState } from 'react';
import { Library, BookOpen } from 'lucide-react';
import { PageHeader, GradePicker } from '../components/ui';
import { authors, eras } from '../data/literature';
import { Link } from 'react-router-dom';

export default function Literature() {
  const [era, setEra] = useState<string>('');
  const [grade, setGrade] = useState<number | null>(null);
  const list = authors.filter((a) => (!era || a.era === era) && (!grade || a.grades.includes(grade)));
  return (
    <>
      <PageHeader icon={Library} title="Қазақ әдебиеті" subtitle="Ауыз әдебиетінен бүгінге дейін: дәуірлер, ақын-жазушылар, басты шығармалар." crumbs={[{ label: 'Қазақ әдебиеті' }]}>
        <Link to="/test/adebiet-alemi" className="btn-gold">Әдебиет тесті</Link>
      </PageHeader>
      <div className="container-x py-8">
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setEra('')} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm ${!era ? 'bg-gold-grad text-navy-900' : 'border border-white/10'}`}>Барлық дәуір</button>
          {eras.map((e) => (
            <button key={e} onClick={() => setEra(e)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm ${era === e ? 'bg-gold-grad text-navy-900' : 'border border-white/10 text-ivory/75'}`}>{e}</button>
          ))}
        </div>
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-ivory/60">
          Сынып: <button onClick={() => setGrade(null)} className={`rounded-lg px-2.5 py-1 ${grade === null ? 'text-gold' : ''}`}>барлығы</button>
          <GradePicker value={grade ?? 0} onChange={setGrade} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((a) => (
            <article key={a.id} className="card p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl font-semibold">{a.name}</h3>
                  <p className="text-sm text-gold/80">{a.years} · {a.era}</p>
                </div>
                <span className="text-xs text-ivory/45">{a.grades.join(', ')} сынып</span>
              </div>
              <p className="mt-3 text-ivory/75">{a.text}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {a.works.map((w) => <span key={w} className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] px-2.5 py-1 text-xs text-ivory/75"><BookOpen className="h-3 w-3 text-gold" />{w}</span>)}
              </div>
              {a.id === 'abai' && <Link to="/omirbayan" className="mt-4 inline-block text-sm font-semibold text-gold">Толығырақ →</Link>}
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
