import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Volume2, Microscope, MessageCircle, Sparkles } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { poems } from '../data/poems';
import { QuoteBlock, AiNote } from '../components/QuoteBlock';
import { quoteById } from '../lib/corpus';
import { speak } from '../lib/speech';
import { useAuth } from '../context/AuthContext';

export default function PoemDetail() {
  const { id } = useParams();
  const p = poems.find((x) => x.id === id);
  const { award, stats } = useAuth();

  useEffect(() => {
    if (p && stats && !stats.poemsRead.includes(p.id)) award(3, (s) => { if (!s.poemsRead.includes(p.id)) s.poemsRead.push(p.id); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id, Boolean(stats)]);

  if (!p) return <div className="container-x py-20 text-center">Өлең табылмады. <Link to="/olender" className="text-gold">Тізімге қайту</Link></div>;
  const text = p.quoteIds.map((q) => quoteById(q)?.text).filter(Boolean).join('\n\n');

  return (
    <>
      <PageHeader title={p.title} subtitle={`${p.genre}${p.year ? ` · ${p.year}` : ''} · Тақырыбы: ${p.theme}`} crumbs={[{ to: '/olender', label: 'Өлеңдер' }, { label: p.title }]}>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => speak(text)} className="btn-ghost"><Volume2 className="h-4 w-4 text-gold" /> Мәнерлеп оқу</button>
          <Link to={`/olen-taldau?poem=${p.id}`} className="btn-gold"><Microscope className="h-4 w-4" /> Талдау құралы</Link>
        </div>
      </PageHeader>
      <div className="container-x grid gap-6 py-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-4">
          <p className="text-sm text-ivory/55">{p.complete ? 'Өлеңнің толық мәтіні:' : 'Өлеңнен тексерілген үзінділер (толық мәтінді академиялық жинақтан оқыңыз):'}</p>
          {p.quoteIds.map((q) => <QuoteBlock key={q} id={q} />)}
        </div>
        <div className="space-y-4">
          <AiNote title="Талдау және түсіндірме"><p>{p.explanation}</p></AiNote>
          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 font-serif text-lg font-semibold"><Sparkles className="h-5 w-5 text-gold" /> Көркемдегіш құралдар</h3>
            <ul className="space-y-3">
              {p.devices.map((d) => (
                <li key={d.name} className="rounded-lg bg-white/[0.03] p-3">
                  <p className="font-semibold text-gold-light">{d.name}</p>
                  <p className="text-sm text-ivory/70">{d.example}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <h3 className="mb-3 font-serif text-lg font-semibold">Сұрақтар мен тапсырмалар</h3>
            <ol className="list-decimal space-y-2 pl-5 text-ivory/80">{p.questions.map((q) => <li key={q}>{q}</li>)}</ol>
            <Link to={`/suhbat?q=${encodeURIComponent(`«${p.title}» өлеңіңіз туралы айтып беріңізші`)}`} className="btn-ghost mt-4"><MessageCircle className="h-4 w-4 text-gold" /> Абайдан сұрау</Link>
          </div>
        </div>
      </div>
    </>
  );
}
