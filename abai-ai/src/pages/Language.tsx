import { useState } from 'react';
import { Languages, CheckCircle2 } from 'lucide-react';
import { PageHeader, DynIcon } from '../components/ui';
import { languageSections } from '../data/language';
import { QuestionView } from '../components/test/QuestionView';
import { gradeQuestion } from '../lib/grading';
import type { Answer } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Language() {
  const [active, setActive] = useState(languageSections[0].id);
  const sec = languageSections.find((s) => s.id === active)!;
  const [answers, setAnswers] = useState<Record<string, Answer[]>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const { award } = useAuth();
  const a = answers[sec.id] || [];
  const isChecked = checked[sec.id];
  const score = isChecked ? sec.practice.reduce((s, q, i) => s + gradeQuestion(q, a[i] ?? null).score, 0) : 0;

  return (
    <>
      <PageHeader icon={Languages} title="Қазақ тілі" subtitle="Тіл білімінің негізгі салалары: ережелер, мысалдар және интерактивті жаттығулар." crumbs={[{ label: 'Қазақ тілі' }]}>
        <Link to="/test/grammar-timed" className="btn-gold">Грамматика марафоны</Link>
      </PageHeader>
      <div className="container-x grid gap-6 py-8 lg:grid-cols-[240px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {languageSections.map((s) => (
            <button key={s.id} onClick={() => setActive(s.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition ${active === s.id ? 'bg-gold-grad text-navy-900' : 'border border-white/10 text-ivory/80 hover:border-gold/40'}`}>
              <DynIcon name={s.icon} className="h-4 w-4" /> {s.title}
            </button>
          ))}
        </nav>
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="h-display text-2xl">{sec.title}</h2>
            <p className="mt-2 text-ivory/75">{sec.intro}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {sec.rules.map((r) => (
              <div key={r.title} className="card p-5">
                <h3 className="font-semibold text-gold-light">{r.title}</h3>
                <p className="mt-2 text-sm text-ivory/75">{r.text}</p>
                <ul className="mt-3 space-y-1">{r.examples.map((e) => <li key={e} className="rounded-md bg-white/[0.04] px-2.5 py-1.5 font-serif text-sm italic text-ivory/85">{e}</li>)}</ul>
              </div>
            ))}
          </div>
          <div className="card p-6">
            <h3 className="mb-4 font-serif text-xl font-semibold">Жаттығу</h3>
            <div className="space-y-6">
              {sec.practice.map((q, i) => (
                <div key={i}>
                  <QuestionView q={q} index={i} value={a[i] ?? null} disabled={isChecked}
                    onChange={(v) => setAnswers((x) => { const arr = [...(x[sec.id] || [])]; arr[i] = v; return { ...x, [sec.id]: arr }; })}
                    result={isChecked ? gradeQuestion(q, a[i] ?? null) : undefined} />
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {!isChecked ? (
                <button onClick={() => { setChecked((c) => ({ ...c, [sec.id]: true })); const sc = sec.practice.reduce((s, q, i) => s + gradeQuestion(q, a[i] ?? null).score, 0); award(Math.round(sc * 3)); }} className="btn-gold">Тексеру</button>
              ) : (
                <>
                  <span className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-5 w-5 text-emerald-400" /> Нәтиже: {Math.round(score * 10) / 10} / {sec.practice.length}</span>
                  <button onClick={() => { setChecked((c) => ({ ...c, [sec.id]: false })); setAnswers((x) => ({ ...x, [sec.id]: [] })); }} className="btn-ghost">Қайта орындау</button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
