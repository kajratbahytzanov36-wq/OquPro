import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MessageCircle, Volume2, HelpCircle, AlertTriangle } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { qaraSozder } from '../data/qaraSozder';
import { QuoteBlock, AiNote } from '../components/QuoteBlock';
import { speak } from '../lib/speech';
import { useAuth } from '../context/AuthContext';

export default function QaraSozDetail() {
  const { n } = useParams();
  const nav = useNavigate();
  const num = Number(n);
  const s = qaraSozder.find((x) => x.n === num);
  const { award, stats } = useAuth();

  useEffect(() => {
    if (s && stats && !stats.qaraRead.includes(s.n)) award(3, (st) => { if (!st.qaraRead.includes(s.n)) st.qaraRead.push(s.n); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s?.n, Boolean(stats)]);

  if (!s) return <div className="container-x py-20 text-center">Қара сөз табылмады. <Link to="/qara-sozder" className="text-gold">Тізімге қайту</Link></div>;

  return (
    <>
      <PageHeader title={`${s.n}-қара сөз: ${s.title}`} crumbs={[{ to: '/qara-sozder', label: 'Қара сөздер' }, { label: `${s.n}-сөз` }]}>
        <div className="flex gap-2">
          <button onClick={() => speak(s.summary)} className="btn-ghost"><Volume2 className="h-4 w-4 text-gold" /> Тыңдау</button>
          <Link to={`/suhbat?q=${encodeURIComponent(`${s.n}-қара сөзіңізді түсіндіріп беріңізші`)}`} className="btn-gold"><MessageCircle className="h-4 w-4" /> Абайдан сұрау</Link>
        </div>
      </PageHeader>
      <div className="container-x grid gap-6 py-8 lg:grid-cols-[1fr_320px]">
        <article className="space-y-5">
          <div className="flex flex-wrap gap-1.5">{s.theme.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          <AiNote title="Негізгі мазмұны (оқу-әдістемелік түсіндірме)"><p>{s.summary}</p></AiNote>
          {s.quoteIds?.map((id) => <QuoteBlock key={id} id={id} />)}
          {!s.quoteIds && (
            <div className="flex gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-100/80">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300" />
              Бұл қара сөздің түпнұсқа мәтінін Абайдың академиялық толық шығармалар жинағынан оқыңыз. Платформа тексерілмеген дәйексөз келтірмейді.
            </div>
          )}
          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 font-serif text-lg font-semibold"><HelpCircle className="h-5 w-5 text-gold" /> Ойлануға арналған сұрақтар</h3>
            <ol className="list-decimal space-y-2 pl-5 text-ivory/80">{s.questions.map((q) => <li key={q}>{q}</li>)}</ol>
            <Link to="/esse" className="btn-ghost mt-4">Ойымды эссе етіп жазу</Link>
          </div>
        </article>
        <aside className="space-y-3">
          <div className="card p-4">
            <p className="mb-2 text-sm font-semibold text-gold">Барлық қара сөздер</p>
            <div className="grid grid-cols-9 gap-1">
              {qaraSozder.map((x) => (
                <Link key={x.n} to={`/qara-sozder/${x.n}`} className={`flex aspect-square items-center justify-center rounded-md text-xs ${x.n === s.n ? 'bg-gold-grad font-bold text-navy-900' : stats?.qaraRead.includes(x.n) ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/5 text-ivory/60 hover:bg-white/10'}`}>{x.n}</Link>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button disabled={s.n <= 1} onClick={() => nav(`/qara-sozder/${s.n - 1}`)} className="btn-ghost flex-1"><ArrowLeft className="h-4 w-4" /> Алдыңғы</button>
            <button disabled={s.n >= 45} onClick={() => nav(`/qara-sozder/${s.n + 1}`)} className="btn-ghost flex-1">Келесі <ArrowRight className="h-4 w-4" /></button>
          </div>
        </aside>
      </div>
    </>
  );
}
