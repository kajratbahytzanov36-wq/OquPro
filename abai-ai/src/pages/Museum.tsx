import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Landmark, ChevronLeft, ChevronRight, Volume2, Lightbulb } from 'lucide-react';
import { PageHeader, DynIcon, Tabs } from '../components/ui';
import { exhibits, halls } from '../data/museum';
import { speak } from '../lib/speech';
import { useAuth } from '../context/AuthContext';

export default function Museum() {
  const [hall, setHall] = useState(halls[0]);
  const [idx, setIdx] = useState(0);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const { award, stats } = useAuth();
  const list = exhibits.filter((e) => e.hall === hall);
  const ex = list[Math.min(idx, list.length - 1)];

  useEffect(() => { setSeen((s) => new Set(s).add(ex.id)); }, [ex.id]);
  useEffect(() => {
    if (seen.size >= exhibits.length && stats && !stats.museum) award(20, (s) => { s.museum = true; });
  }, [seen, stats, award]);

  return (
    <>
      <PageHeader icon={Landmark} title="Әдеби мұражай" subtitle="Абай әлеміне виртуалды саяхат: үш зал, тоғыз экспонат." crumbs={[{ label: 'Мұражай' }]}>
        <p className="text-sm text-ivory/60">Қаралды: {seen.size}/{exhibits.length}</p>
      </PageHeader>
      <div className="container-x py-8">
        <Tabs value={hall} onChange={(h) => { setHall(h); setIdx(0); }} items={halls.map((h) => ({ value: h, label: h }))} />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <AnimatePresence mode="wait">
            <motion.div key={ex.id} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="card relative overflow-hidden">
              <div className="ornament-bg relative flex aspect-[16/10] items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#2A4468,#101B2C_70%)]">
                <div className="absolute inset-6 rounded-2xl border border-gold/20" />
                <motion.div initial={{ y: 10 }} animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 5 }}>
                  <div className="flex h-36 w-36 items-center justify-center rounded-full border border-gold/40 bg-gold/10 shadow-gold sm:h-44 sm:w-44">
                    <DynIcon name={ex.icon} className="h-16 w-16 text-gold sm:h-20 sm:w-20" />
                  </div>
                </motion.div>
                <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-navy-900/80 px-3 py-1 text-xs text-gold-light">Экспонат {idx + 1} / {list.length}</span>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="flex flex-col">
            <p className="chip self-start">{ex.hall}</p>
            <h2 className="h-display mt-3 text-3xl">{ex.title}</h2>
            <p className="mt-4 leading-relaxed text-ivory/80">{ex.text}</p>
            <div className="mt-5 flex gap-3 rounded-xl border border-gold/20 bg-gold/5 p-4">
              <Lightbulb className="h-5 w-5 shrink-0 text-gold" />
              <p className="text-sm text-ivory/80"><b className="text-gold-light">Қызық дерек:</b> {ex.fact}</p>
            </div>
            <div className="mt-auto flex gap-2 pt-6">
              <button onClick={() => speak(`${ex.title}. ${ex.text}`)} className="btn-ghost"><Volume2 className="h-4 w-4 text-gold" /> Аудиогид</button>
              <div className="flex-1" />
              <button disabled={idx === 0} onClick={() => setIdx(idx - 1)} className="btn-ghost !px-3" aria-label="Алдыңғы"><ChevronLeft className="h-5 w-5" /></button>
              <button disabled={idx >= list.length - 1} onClick={() => setIdx(idx + 1)} className="btn-gold !px-3" aria-label="Келесі"><ChevronRight className="h-5 w-5" /></button>
            </div>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-9">
          {exhibits.map((e) => (
            <button key={e.id} onClick={() => { setHall(e.hall); setIdx(exhibits.filter((x) => x.hall === e.hall).indexOf(e)); }}
              className={`card flex flex-col items-center gap-1 p-3 text-center ${e.id === ex.id ? '!border-gold/60' : ''}`}>
              <DynIcon name={e.icon} className={`h-5 w-5 ${seen.has(e.id) ? 'text-gold' : 'text-ivory/40'}`} />
              <span className="line-clamp-2 text-[10px] text-ivory/65">{e.title}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
