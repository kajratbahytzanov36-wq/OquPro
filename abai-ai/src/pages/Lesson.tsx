import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Target, BookOpen, Lightbulb, ListOrdered, Puzzle, ClipboardCheck, PenTool, Award, Volume2, MessageCircle, CheckCircle2 } from 'lucide-react';
import { PageHeader, Empty } from '../components/ui';
import { findLesson, lessonsByGrade } from '../data/curriculum';
import { QuestionView } from '../components/test/QuestionView';
import { TestRunner } from '../components/test/TestRunner';
import { gradeQuestion } from '../lib/grading';
import type { Answer } from '../lib/types';
import { speak } from '../lib/speech';
import { useAuth } from '../context/AuthContext';
import { useWorkSubmit } from '../hooks/useWorkSubmit';
import { FeedbackView } from '../components/FeedbackView';

const STEPS = [
  { key: 'goal', label: 'Мақсат', icon: Target },
  { key: 'theory', label: 'Теория', icon: BookOpen },
  { key: 'explain', label: 'Түсіндірме', icon: Lightbulb },
  { key: 'examples', label: 'Мысалдар', icon: ListOrdered },
  { key: 'task', label: 'Тапсырма', icon: Puzzle },
  { key: 'test', label: 'Тест', icon: ClipboardCheck },
  { key: 'creative', label: 'Шығармашылық', icon: PenTool },
  { key: 'rubric', label: 'Бағалау', icon: Award },
] as const;
type StepKey = (typeof STEPS)[number]['key'];

export default function LessonPage() {
  const { id = '' } = useParams();
  return <Lesson key={id} id={id} />;
}

function Lesson({ id }: { id: string }) {
  const l = findLesson(id);
  const [step, setStep] = useState<StepKey>('goal');
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [checked, setChecked] = useState(false);
  const [creative, setCreative] = useState('');
  const [testPct, setTestPct] = useState<number | null>(null);
  const { award, stats } = useAuth();
  const { submit, busy, feedback } = useWorkSubmit('creative');

  if (!l) return <div className="container-x py-16"><Empty title="Сабақ табылмады" action={<Link to="/synyp" className="btn-gold">Сыныптарға қайту</Link>} /></div>;
  const siblings = lessonsByGrade(l.grade);
  const idx = siblings.findIndex((x) => x.id === l.id);
  const done = stats?.lessonsDone.includes(l.id);
  const taskScore = checked ? l.task.questions.reduce((s, q, i) => s + gradeQuestion(q, answers[i] ?? null).score, 0) : 0;

  const onTestFinish = (pct: number) => {
    setTestPct(pct);
    if (pct >= 50 && !done) award(10, (s) => { if (!s.lessonsDone.includes(l.id)) s.lessonsDone.push(l.id); });
  };

  return (
    <>
      <PageHeader title={l.title} subtitle={`${l.grade}-сынып · ${l.subject}`} crumbs={[{ to: '/synyp', label: 'Сыныптар' }, { to: `/synyp/${l.grade}`, label: `${l.grade}-сынып` }, { label: l.title }]}>
        <div className="flex flex-wrap gap-2">
          {done && <span className="chip !border-emerald-400/40 !bg-emerald-400/10 !text-emerald-300"><CheckCircle2 className="h-3 w-3" /> Аяқталды</span>}
          <Link to={`/suhbat?q=${encodeURIComponent(`«${l.title}» тақырыбын түсіндіріп беріңізші`)}`} className="btn-ghost"><MessageCircle className="h-4 w-4 text-gold" /> Абайдан сұрау</Link>
        </div>
      </PageHeader>
      <div className="container-x py-6">
        <div className="mb-6 flex gap-1.5 overflow-x-auto pb-1">
          {STEPS.map((s, i) => (
            <button key={s.key} onClick={() => setStep(s.key)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${step === s.key ? 'bg-gold-grad text-navy-900' : 'border border-white/10 text-ivory/75 hover:border-gold/40'}`}>
              <span className="text-xs opacity-60">{i + 1}</span><s.icon className="h-4 w-4" /> {s.label}
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-4xl">
          {step === 'goal' && (
            <div className="card p-6">
              <h2 className="h-display mb-4 text-2xl">Сабақ мақсаты</h2>
              <ul className="space-y-3">{l.goals.map((g) => <li key={g} className="flex gap-3"><Target className="mt-0.5 h-5 w-5 shrink-0 text-gold" />{g}</li>)}</ul>
            </div>
          )}
          {step === 'theory' && (
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between gap-2"><h2 className="h-display text-2xl">Теориялық материал</h2><button onClick={() => speak(l.theory)} className="btn-ghost !py-1.5"><Volume2 className="h-4 w-4 text-gold" /></button></div>
              <p className="text-lg leading-relaxed text-ivory/85">{l.theory}</p>
            </div>
          )}
          {step === 'explain' && (
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between gap-2"><h2 className="h-display text-2xl">Түсіндірме</h2><button onClick={() => speak(l.explanation)} className="btn-ghost !py-1.5"><Volume2 className="h-4 w-4 text-gold" /></button></div>
              <p className="text-lg leading-relaxed text-ivory/85">{l.explanation}</p>
            </div>
          )}
          {step === 'examples' && (
            <div className="card p-6">
              <h2 className="h-display mb-4 text-2xl">Мысалдар</h2>
              <ul className="grid gap-2">{l.examples.map((e) => <li key={e} className="rounded-xl border-l-4 border-gold bg-gold/5 px-4 py-3 font-serif text-lg">{e}</li>)}</ul>
            </div>
          )}
          {step === 'task' && (
            <div className="card p-6">
              <h2 className="h-display mb-1 text-2xl">Интерактивті тапсырма</h2>
              <p className="mb-5 text-ivory/60">{l.task.instruction}</p>
              <div className="space-y-6">
                {l.task.questions.map((q, i) => (
                  <QuestionView key={i} q={q} index={i} value={answers[i] ?? null} disabled={checked}
                    onChange={(v) => setAnswers((a) => { const n = [...a]; n[i] = v; return n; })}
                    result={checked ? gradeQuestion(q, answers[i] ?? null) : undefined} />
                ))}
              </div>
              <div className="mt-6 flex items-center gap-3">
                {!checked ? <button onClick={() => setChecked(true)} className="btn-gold">Тексеру</button> : (
                  <>
                    <span className="font-semibold">Нәтиже: {Math.round(taskScore * 10) / 10}/{l.task.questions.length}</span>
                    <button onClick={() => { setChecked(false); setAnswers([]); }} className="btn-ghost">Қайталау</button>
                    <button onClick={() => setStep('test')} className="btn-gold">Тестке өту</button>
                  </>
                )}
              </div>
            </div>
          )}
          {step === 'test' && (
            <div>
              <p className="mb-3 text-sm text-ivory/60">Сабақ 50%-дан жоғары нәтижемен аяқталғанда «өтілді» деп белгіленеді.{testPct !== null && ` Соңғы нәтиже: ${testPct}%`}</p>
              <TestRunner compact test={{ id: `lesson-${l.id}`, title: `${l.grade}-сынып: ${l.title}`, category: l.subject, grade: l.grade, questions: l.test }} onFinish={onTestFinish} />
            </div>
          )}
          {step === 'creative' && (
            <div className="space-y-4">
              <div className="card p-6">
                <h2 className="h-display mb-2 text-2xl">Шығармашылық жұмыс</h2>
                <p className="text-ivory/80">{l.creative}</p>
                <textarea value={creative} onChange={(e) => setCreative(e.target.value)} rows={9} className="input mt-4 resize-y font-serif text-lg" placeholder="Жұмысыңды осында жаз…" />
                <button disabled={busy} onClick={() => submit(`${l.title} — шығармашылық`, creative, l.creative, 'creative')} className="btn-gold mt-3">{busy ? 'Бағалануда…' : 'AI бағалауына жіберу'}</button>
              </div>
              {feedback && <FeedbackView fb={feedback} />}
            </div>
          )}
          {step === 'rubric' && (
            <div className="card p-6">
              <h2 className="h-display mb-4 text-2xl">Нәтижені бағалау (дескрипторлар)</h2>
              <p className="mb-4 text-ivory/60">Білім алушы:</p>
              <ul className="space-y-2">{l.rubric.map((r) => <li key={r} className="flex items-center gap-3 rounded-lg bg-white/[0.03] px-4 py-2.5"><CheckCircle2 className="h-5 w-5 text-gold" /> {r}</li>)}</ul>
              <div className="mt-5 grid gap-2 text-sm sm:grid-cols-4">
                {[['85–100%', '«5» Өте жақсы'], ['65–84%', '«4» Жақсы'], ['40–64%', '«3» Қанағаттанарлық'], ['0–39%', '«2» Қайталау қажет']].map(([a, b]) => (
                  <div key={a} className="rounded-lg border border-white/10 p-3 text-center"><p className="font-bold text-gold">{a}</p><p className="text-ivory/65">{b}</p></div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-between gap-2">
            {idx > 0 ? <Link to={`/sabaq/${siblings[idx - 1].id}`} className="btn-ghost">← Алдыңғы сабақ</Link> : <span />}
            {idx < siblings.length - 1 && <Link to={`/sabaq/${siblings[idx + 1].id}`} className="btn-ghost">Келесі сабақ →</Link>}
          </div>
        </div>
      </div>
    </>
  );
}
