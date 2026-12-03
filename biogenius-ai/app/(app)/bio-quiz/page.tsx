"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { BookOpenCheck, ClipboardList, History, Play, Shuffle, Timer } from "lucide-react";
import { useStore } from "@/lib/store";
import { EXTRA_QUESTIONS } from "@/data/quizBank";
import { QUESTION_TYPE_LABEL } from "@/lib/quiz";
import { GRADES, type Grade, type Question, type QuestionType } from "@/lib/types";
import { formatDate, shuffle, cn } from "@/lib/utils";
import { Badge, Button, Card, Field, PageHeader, Select } from "@/components/ui";
import { QuizRunner } from "@/components/quiz-runner";

interface ActiveQuiz {
  id: string;
  title: string;
  questions: Question[];
  grade?: Grade;
  timeLimit?: number;
}

function QuizPage() {
  const { topics, db, user, data, recordQuiz } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [grade, setGrade] = useState<Grade | "all">(() => {
    const g = Number(params.get("grade"));
    return [7, 8, 9, 10, 11].includes(g) ? (g as Grade) : user?.grade ?? "all";
  });
  const [topicId, setTopicId] = useState("all");
  const [types, setTypes] = useState<QuestionType[]>(["mcq", "tf", "match", "image", "fill", "short"]);
  const [count, setCount] = useState(10);
  const [timer, setTimer] = useState(true);
  const [active, setActive] = useState<ActiveQuiz | null>(() => {
    const qp = params.get("quiz");
    if (qp?.startsWith("custom:")) {
      const q = db.quizzes.find((x) => `custom:${x.id}` === qp);
      if (q) return { id: qp, title: q.title, questions: q.questions, grade: q.grade, timeLimit: Math.max(120, q.questions.length * 60) };
    }
    return null;
  });

  const bank = useMemo(() => [...topics.flatMap((t) => t.questions), ...EXTRA_QUESTIONS], [topics]);
  const topicOptions = topics.filter((t) => grade === "all" || t.grade === grade);
  const pool = bank.filter((q) => (grade === "all" || q.grade === grade) && (topicId === "all" || q.topicId === topicId) && types.includes(q.type));
  const myQuizzes = db.quizzes.filter((q) => user?.role !== "student" || db.classes.some((c) => c.teacherId === q.teacherId && c.studentIds.includes(user!.id)));

  const start = () => {
    const qs = shuffle(pool).slice(0, count);
    const t = topics.find((x) => x.id === topicId);
    setActive({
      id: `bank:${grade}:${topicId}`,
      title: t ? `${t.title} — тест` : `${grade === "all" ? "Аралас" : `${grade}-сынып`} — білім тесті`,
      questions: qs,
      grade: grade === "all" ? undefined : grade,
      timeLimit: timer ? qs.length * 60 : undefined,
    });
  };

  if (active) {
    return (
      <div className="mx-auto max-w-4xl">
        <PageHeader title={active.title} subtitle={`${active.questions.length} сұрақ${active.timeLimit ? ` · ${Math.round(active.timeLimit / 60)} минут` : ""}`} icon={<ClipboardList className="h-7 w-7" />} color="#06B6D4" />
        <Card>
          <QuizRunner
            questions={active.questions}
            title={active.title}
            timeLimitSec={active.timeLimit}
            onExit={() => { setActive(null); router.replace("/bio-quiz"); }}
            onComplete={(o) =>
              recordQuiz({
                quizId: active.id, quizTitle: active.title, grade: active.grade,
                topicIds: Array.from(new Set(active.questions.map((q) => q.topicId).filter(Boolean) as string[])),
                score: o.score, total: o.total, percent: o.percent, durationSec: o.durationSec, topicBreakdown: o.topicBreakdown,
              })
            }
          />
        </Card>
      </div>
    );
  }

  const history = [...data.quizAttempts].reverse().slice(0, 8);

  return (
    <div>
      <PageHeader title="BIO QUIZ" subtitle="Сынып пен тақырып бойынша сұрақтар банкі: автоматты тексеру, түсіндірме, таймер" icon={<BookOpenCheck className="h-7 w-7" />} color="#06B6D4" />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink"><Shuffle className="h-5 w-5 text-cyan" /> Тест құрастыру</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Сынып">
              <Select value={grade} onChange={(e) => { setGrade(e.target.value === "all" ? "all" : (Number(e.target.value) as Grade)); setTopicId("all"); }}>
                <option value="all">Барлық сыныптар</option>
                {GRADES.map((g) => <option key={g} value={g}>{g}-сынып</option>)}
              </Select>
            </Field>
            <Field label="Тақырып">
              <Select value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                <option value="all">Барлық тақырыптар</option>
                {topicOptions.map((t) => <option key={t.id} value={t.id}>{t.grade}-сын. · {t.title}</option>)}
              </Select>
            </Field>
          </div>
          <p className="mb-2 mt-4 text-sm font-medium text-ink-2">Сұрақ түрлері</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(QUESTION_TYPE_LABEL) as QuestionType[]).map((tp) => {
              const on = types.includes(tp);
              const n = bank.filter((q) => q.type === tp && (grade === "all" || q.grade === grade)).length;
              return (
                <button
                  key={tp}
                  onClick={() => setTypes((ts) => (on ? ts.filter((x) => x !== tp) : [...ts, tp]))}
                  className={cn("rounded-xl border px-3 py-1.5 text-sm transition", on ? "border-cyan/60 bg-cyan/15 text-ink" : "border-line text-ink-4 hover:text-ink-2")}
                  aria-pressed={on}
                >
                  {QUESTION_TYPE_LABEL[tp]} <span className="text-xs opacity-60">({n})</span>
                </button>
              );
            })}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label={`Сұрақ саны: ${Math.min(count, pool.length)}`}>
              <input type="range" min={3} max={25} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-full" />
            </Field>
            <label className="flex items-center gap-3 self-end rounded-xl border border-line px-3 py-2.5">
              <input type="checkbox" checked={timer} onChange={(e) => setTimer(e.target.checked)} className="h-4 w-4 accent-brand" />
              <Timer className="h-4 w-4 text-ink-3" />
              <span className="text-sm text-ink-2">Таймер (1 мин / сұрақ)</span>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-3">Банкте сәйкес сұрақ: <b className="text-ink">{pool.length}</b></p>
            <Button size="lg" onClick={start} disabled={pool.length === 0}><Play className="h-4 w-4" /> Тестті бастау</Button>
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 font-display text-lg font-semibold text-ink">Мұғалім тесттері</h2>
            {myQuizzes.length === 0 ? (
              <p className="text-sm text-ink-3">Мұғалім құрастырған тест әзірге жоқ.</p>
            ) : (
              <ul className="space-y-2">
                {myQuizzes.map((q) => (
                  <li key={q.id} className="flex items-center justify-between gap-2 rounded-xl border border-line p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{q.title}</p>
                      <p className="text-xs text-ink-4">{q.grade}-сынып · {q.questions.length} сұрақ</p>
                    </div>
                    <Button size="sm" variant="secondary" disabled={!q.questions.length} onClick={() => setActive({ id: `custom:${q.id}`, title: q.title, questions: q.questions, grade: q.grade, timeLimit: Math.max(120, q.questions.length * 60) })}>Бастау</Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink"><History className="h-5 w-5 text-ink-3" /> Нәтижелер тарихы</h2>
            {history.length === 0 ? (
              <p className="text-sm text-ink-3">Әзірге тест тапсырылмаған.</p>
            ) : (
              <ul className="space-y-2">
                {history.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate text-ink-2">{a.quizTitle}</p>
                      <p className="text-xs text-ink-4">{formatDate(a.at, true)}</p>
                    </div>
                    <Badge color={a.percent >= 85 ? "#20C997" : a.percent >= 60 ? "#F5B940" : "#F87171"}>{a.percent}%</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function BioQuizPage() {
  return (
    <Suspense>
      <QuizPage />
    </Suspense>
  );
}
