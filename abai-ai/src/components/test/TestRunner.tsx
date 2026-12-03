import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Clock, Flag, RotateCcw, Trophy, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Answer, TestDef } from '../../lib/types';
import { gradeLabel, gradeTest } from '../../lib/grading';
import { QuestionView } from './QuestionView';
import { Progress, ConfirmButton } from '../ui';
import { fmtDuration } from '../../lib/util';
import { db } from '../../lib/backend';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface Props { test: TestDef; assignmentId?: string | null; onFinish?: (percent: number) => void; compact?: boolean; preview?: boolean }

export function TestRunner({ test, assignmentId = null, onFinish, compact, preview }: Props) {
  const { user, award } = useAuth();
  const toast = useToast();
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState<'no' | 'yes' | 'guest'>('no');
  const [start, setStart] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const finishedRef = useRef(false);

  const elapsed = Math.floor((now - start) / 1000);
  const left = test.timeLimitSec ? Math.max(0, test.timeLimitSec - elapsed) : null;
  const result = useMemo(() => (done ? gradeTest(test.questions, answers) : null), [done, test.questions, answers]);

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [done]);

  useEffect(() => {
    if (left === 0 && !done) { toast({ kind: 'info', title: 'Уақыт аяқталды!', text: 'Жауаптарың автоматты тексерілді.' }); finish(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  async function finish() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setDone(true);
    const r = gradeTest(test.questions, answers);
    onFinish?.(r.percent);
    if (preview) return;
    if (!user) { setSaved('guest'); return; }
    try {
      await db.saveResult({
        userId: user.id, testId: test.id, testTitle: test.title, category: test.category, score: r.score, maxScore: r.max,
        percent: r.percent, durationSec: Math.floor((Date.now() - start) / 1000), assignmentId,
      });
      setSaved('yes');
      await award(Math.round(r.percent / 5), (s) => { s.tests += 1; if (r.percent === 100) s.perfectTests += 1; });
    } catch (e) {
      toast({ kind: 'error', title: 'Нәтиже сақталмады', text: (e as Error).message });
    }
  }

  function restart() {
    finishedRef.current = false;
    setAnswers([]); setI(0); setDone(false); setSaved('no'); setStart(Date.now()); setNow(Date.now());
  }

  const q = test.questions[i];
  const answered = test.questions.filter((_, k) => {
    const a = answers[k];
    return a !== undefined && a !== null && a !== '' && !(Array.isArray(a) && a.length === 0);
  }).length;

  if (done && result) {
    const g = gradeLabel(result.percent);
    return (
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="card p-6 text-center sm:p-8">
          <Trophy className="mx-auto h-12 w-12 text-gold" />
          <p className="mt-3 text-sm uppercase tracking-widest text-ivory/50">Нәтиже</p>
          <p className="h-display mt-1 text-5xl gold-text">{result.percent}%</p>
          <p className={`mt-2 text-lg font-semibold ${g.color}`}>{g.text} · бағасы «{g.mark}»</p>
          <p className="mt-1 text-ivory/60">{result.score} / {result.max} ұпай · уақыт: {fmtDuration(Math.floor((now - start) / 1000))}</p>
          <p className="mt-3 text-sm">
            {saved === 'yes' && <span className="inline-flex items-center gap-1 text-emerald-300"><Save className="h-4 w-4" /> Нәтиже сақталды, ұпай қосылды</span>}
            {saved === 'guest' && <span className="text-ivory/60">Нәтижені сақтау үшін <Link to="/kiru" className="text-gold underline">жүйеге кіріңіз</Link>.</span>}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button onClick={restart} className="btn-ghost"><RotateCcw className="h-4 w-4" /> Қайта тапсыру</button>
            {!compact && <Link to="/test" className="btn-gold">Басқа тесттер</Link>}
          </div>
        </motion.div>
        <div className="space-y-4">
          <h3 className="font-serif text-xl font-semibold">Жауаптарды талдау</h3>
          {test.questions.map((qq, k) => (
            <div key={k} className="card p-5">
              <QuestionView q={qq} index={k} value={answers[k] ?? null} onChange={() => {}} disabled result={result.per[k]} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ivory/60">Сұрақ {i + 1} / {test.questions.length} · жауап берілді: {answered}</p>
        <span className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-semibold ${left !== null && left < 30 ? 'bg-rose-500/15 text-rose-300' : 'bg-white/5 text-ivory/80'}`}>
          <Clock className="h-4 w-4" /> {left !== null ? fmtDuration(left) : fmtDuration(elapsed)}
        </span>
      </div>
      <Progress value={i + 1} max={test.questions.length} className="mb-6" />
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <QuestionView q={q} index={i} value={answers[i] ?? null} onChange={(v) => setAnswers((a) => { const n = [...a]; n[i] = v; return n; })} />
        </motion.div>
      </AnimatePresence>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
        <button disabled={i === 0} onClick={() => setI(i - 1)} className="btn-ghost"><ArrowLeft className="h-4 w-4" /> Артқа</button>
        <div className="hidden flex-wrap justify-center gap-1 sm:flex">
          {test.questions.map((_, k) => (
            <button key={k} onClick={() => setI(k)} className={`h-8 w-8 rounded-lg text-xs font-semibold ${k === i ? 'bg-gold-grad text-navy-900' : answers[k] !== undefined && answers[k] !== null && answers[k] !== '' ? 'bg-gold/20 text-gold' : 'bg-white/5 text-ivory/60'}`}>{k + 1}</button>
          ))}
        </div>
        {i < test.questions.length - 1 ? (
          <button onClick={() => setI(i + 1)} className="btn-gold">Келесі <ArrowRight className="h-4 w-4" /></button>
        ) : answered < test.questions.length ? (
            <ConfirmButton className="btn-gold" confirmLabel={`${test.questions.length - answered} сұрақ бос. Аяқтау?`} onConfirm={finish}><Flag className="h-4 w-4" /> Аяқтау</ConfirmButton>
          ) : (
            <button onClick={finish} className="btn-gold"><Flag className="h-4 w-4" /> Аяқтау</button>
        )}
      </div>
    </div>
  );
}
