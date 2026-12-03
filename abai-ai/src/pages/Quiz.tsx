import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy, Zap, Timer, Flame, Play, RotateCcw, Lightbulb } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { quizBank, type QuizItem } from '../data/quiz';
import { shuffle } from '../lib/util';
import { useAuth } from '../context/AuthContext';

const PER_Q = 15;
const COUNT = 10;

export default function Quiz() {
  const { award, stats, user } = useAuth();
  const [cat, setCat] = useState('Барлығы');
  const [items, setItems] = useState<QuizItem[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [time, setTime] = useState(PER_Q);
  const [phase, setPhase] = useState<'start' | 'play' | 'end'>('start');
  const awarded = useRef(false);
  const cats = ['Барлығы', ...Array.from(new Set(quizBank.map((q) => q.category)))];

  function start() {
    const pool = quizBank.filter((q) => cat === 'Барлығы' || q.category === cat);
    setItems(shuffle(pool).slice(0, COUNT));
    setI(0); setPicked(null); setScore(0); setCorrect(0); setStreak(0); setTime(PER_Q); setPhase('play');
    awarded.current = false;
  }

  useEffect(() => {
    if (phase !== 'play' || picked !== null) return;
    if (time <= 0) { setPicked(-1); setStreak(0); return; }
    const t = setTimeout(() => setTime((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [time, phase, picked]);

  function choose(k: number) {
    if (picked !== null) return;
    setPicked(k);
    if (k === items[i].answer) {
      const bonus = Math.min(streak, 4) * 10;
      setScore((s) => s + 50 + time * 5 + bonus);
      setCorrect((c) => c + 1);
      setStreak((s) => s + 1);
    } else setStreak(0);
  }

  function next() {
    if (i + 1 >= items.length) {
      setPhase('end');
      if (!awarded.current) {
        awarded.current = true;
        const pct = Math.round((correct / items.length) * 100);
        award(Math.round(correct * 3), (s) => { s.quizBest = Math.max(s.quizBest, pct); });
      }
      return;
    }
    setI(i + 1); setPicked(null); setTime(PER_Q);
  }

  const it = items[i];
  return (
    <>
      <PageHeader icon={Trophy} title="Викторина" subtitle={`${COUNT} сұрақ, әрқайсысына ${PER_Q} секунд. Жылдам әрі дұрыс жауап – көп ұпай! Қатарынан дұрыс жауаптар – бонус.`} crumbs={[{ label: 'Викторина' }]}>
        {user && stats && <span className="chip">Үздік нәтижең: {stats.quizBest}%</span>}
      </PageHeader>
      <div className="container-x max-w-3xl py-8">
        {phase === 'start' && (
          <div className="card p-8 text-center">
            <Zap className="mx-auto h-14 w-14 text-gold" />
            <h2 className="h-display mt-4 text-2xl">Біліміңді сынап көр!</h2>
            <p className="mt-2 text-ivory/60">Санатты таңда:</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-lg px-4 py-2 text-sm ${cat === c ? 'bg-gold-grad text-navy-900' : 'border border-white/10'}`}>{c}</button>)}
            </div>
            <button onClick={start} className="btn-gold mt-7 !px-8 !py-3 text-base"><Play className="h-5 w-5" /> Бастау</button>
          </div>
        )}

        {phase === 'play' && it && (
          <div className="card p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="text-sm text-ivory/60">{i + 1} / {items.length}</span>
              <span className="flex items-center gap-1 text-sm font-semibold text-gold"><Trophy className="h-4 w-4" /> {score}</span>
              {streak >= 2 && <span className="flex items-center gap-1 text-sm text-orange-300"><Flame className="h-4 w-4" /> ×{streak}</span>}
              <span className={`flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold ${time <= 5 ? 'bg-rose-500/20 text-rose-300' : 'bg-white/5'}`}><Timer className="h-4 w-4" /> {time}</span>
            </div>
            <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-white/5">
              <motion.div key={i} className="h-full bg-gold-grad" initial={{ width: '100%' }} animate={{ width: picked === null ? '0%' : undefined }} transition={{ duration: PER_Q, ease: 'linear' }} />
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <span className="chip">{it.category}</span>
                <h2 className="mt-3 text-xl font-semibold sm:text-2xl">{it.q}</h2>
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {it.options.map((o, k) => {
                    const state = picked === null ? 'border-white/10 hover:border-gold/50' : k === it.answer ? 'border-emerald-400 bg-emerald-400/15' : k === picked ? 'border-rose-400 bg-rose-400/15' : 'border-white/5 opacity-50';
                    return <button key={k} onClick={() => choose(k)} className={`rounded-xl border px-4 py-3.5 text-left font-medium transition ${state}`}>{o}</button>;
                  })}
                </div>
                {picked !== null && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5">
                    <p className={`font-semibold ${picked === it.answer ? 'text-emerald-300' : 'text-rose-300'}`}>{picked === it.answer ? 'Керемет, дұрыс!' : picked === -1 ? 'Уақыт бітті!' : 'Қате жауап.'}</p>
                    <p className="mt-2 flex gap-2 text-sm text-ivory/70"><Lightbulb className="h-4 w-4 shrink-0 text-gold" /> {it.fact}</p>
                    <button onClick={next} className="btn-gold mt-4">{i + 1 >= items.length ? 'Нәтижені көру' : 'Келесі сұрақ'}</button>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {phase === 'end' && (
          <div className="card p-8 text-center">
            <Trophy className="mx-auto h-14 w-14 text-gold" />
            <p className="h-display mt-3 text-5xl gold-text">{score}</p>
            <p className="mt-2 text-lg">{correct} / {items.length} дұрыс жауап ({Math.round((correct / items.length) * 100)}%)</p>
            <p className="mt-1 text-ivory/60">{correct >= 8 ? 'Сен нағыз білгірсің!' : correct >= 5 ? 'Жақсы нәтиже! Тағы да жаттық.' : 'Абайдың «Талап, еңбек, терең ой» деген сөзін есіңе ал — қайта байқап көр!'}</p>
            {!user && <p className="mt-3 text-sm text-ivory/50">Ұпай жинау үшін жүйеге кіріңіз.</p>}
            <button onClick={() => setPhase('start')} className="btn-gold mt-6"><RotateCcw className="h-4 w-4" /> Қайта ойнау</button>
          </div>
        )}
      </div>
    </>
  );
}
