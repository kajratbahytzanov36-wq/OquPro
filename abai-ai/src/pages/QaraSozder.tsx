import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ScrollText, Search, CheckCircle2 } from 'lucide-react';
import { PageHeader, Progress } from '../components/ui';
import { qaraSozder } from '../data/qaraSozder';
import { useAuth } from '../context/AuthContext';

export default function QaraSozder() {
  const { stats } = useAuth();
  const [q, setQ] = useState('');
  const [theme, setTheme] = useState('');
  const themes = useMemo(() => Array.from(new Set(qaraSozder.flatMap((s) => s.theme))).sort(), []);
  const list = qaraSozder.filter((s) =>
    (!theme || s.theme.includes(theme)) &&
    (!q || `${s.n} ${s.title} ${s.summary}`.toLowerCase().includes(q.toLowerCase())),
  );
  const read = stats?.qaraRead ?? [];

  return (
    <>
      <PageHeader icon={ScrollText} title="Абайдың 45 қара сөзі" subtitle="Әр қара сөздің негізгі тақырыбы, түсіндірмесі, тексерілген түпнұсқа үзінділер және ойлануға арналған сұрақтар." crumbs={[{ label: 'Қара сөздер' }]}>
        <div className="w-full sm:w-64">
          <p className="mb-1 text-xs text-ivory/55">Оқылды: {read.length}/45</p>
          <Progress value={read.length} max={45} />
        </div>
      </PageHeader>
      <div className="container-x py-8">
        <div className="mb-6 flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ivory/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Іздеу: нөмір, тақырып, сөз…" className="input pl-9" />
          </div>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className="input md:w-60">
            <option value="">Барлық тақырыптар</option>
            {themes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <motion.div key={s.n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.02, 0.4) }}>
              <Link to={`/qara-sozder/${s.n}`} className="card card-hover flex h-full gap-4 p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 font-serif text-xl font-bold text-gold">{s.n}</span>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-1.5 font-semibold">{s.title} {read.includes(s.n) && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-ivory/60">{s.summary}</p>
                  <div className="mt-2 flex flex-wrap gap-1">{s.theme.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        {!list.length && <p className="py-10 text-center text-ivory/50">Ештеңе табылмады.</p>}
      </div>
    </>
  );
}
