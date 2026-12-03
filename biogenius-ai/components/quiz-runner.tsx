"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, Clock, RotateCcw, Send, XCircle } from "lucide-react";
import type { AnswerValue, Question } from "@/lib/types";
import { gradeQuiz, isAnswered, QUESTION_TYPE_LABEL, type QuizResult } from "@/lib/quiz";
import { cn, seededRandom, shuffle } from "@/lib/utils";
import { Badge, Button, Input, ProgressBar, ProgressRing, Select, Textarea } from "./ui";
import { Figure } from "./figures";

export interface QuizOutcome extends QuizResult {
  durationSec: number;
}

function QuestionView({ q, value, onChange, disabled }: { q: Question; value: AnswerValue | undefined; onChange: (v: AnswerValue) => void; disabled?: boolean }) {
  const rightOptions = useMemo(() => (q.type === "match" ? shuffle(q.pairs.map((p) => p.right), seededRandom(q.id)) : []), [q]);
  switch (q.type) {
    case "mcq":
    case "image":
      return (
        <div className="space-y-4">
          {q.type === "image" && (
            <div className="mx-auto max-w-sm rounded-2xl border border-line bg-bg2/70 p-4">
              <Figure id={q.figure} className="mx-auto max-h-56 w-full" />
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o, i) => (
              <button
                key={i}
                disabled={disabled}
                onClick={() => onChange(i)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition",
                  value === i ? "border-brand/70 bg-brand/15 text-ink" : "border-line bg-white/[0.03] text-ink-2 hover:border-white/25 hover:bg-white/[0.06]",
                )}
              >
                <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold", value === i ? "bg-brand text-bg" : "bg-white/10 text-ink-3")}>{String.fromCharCode(65 + i)}</span>
                {o}
              </button>
            ))}
          </div>
        </div>
      );
    case "tf":
      return (
        <div className="grid grid-cols-2 gap-3">
          {[true, false].map((b) => (
            <button
              key={String(b)}
              disabled={disabled}
              onClick={() => onChange(b)}
              className={cn("rounded-xl border px-4 py-4 text-base font-medium transition", value === b ? (b ? "border-brand/70 bg-brand/15 text-brand" : "border-red-400/60 bg-red-500/10 text-red-300") : "border-line text-ink-2 hover:bg-white/5")}
            >
              {b ? "✓ Ақиқат" : "✗ Жалған"}
            </button>
          ))}
        </div>
      );
    case "match": {
      const map = (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as Record<string, string>;
      return (
        <div className="space-y-2">
          {q.pairs.map((p) => (
            <div key={p.left} className="grid items-center gap-2 rounded-xl border border-line bg-white/[0.03] p-3 sm:grid-cols-[1fr_1.4fr]">
              <span className="text-sm font-medium text-ink">{p.left}</span>
              <Select disabled={disabled} value={map[p.left] ?? ""} onChange={(e) => onChange({ ...map, [p.left]: e.target.value })} aria-label={`${p.left} сәйкестігі`}>
                <option value="">— таңдаңыз —</option>
                {rightOptions.map((r) => <option key={r} value={r}>{r}</option>)}
              </Select>
            </div>
          ))}
        </div>
      );
    }
    case "fill": {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      const parts = q.text.split("___");
      return (
        <p className="text-base leading-[2.6] text-ink">
          {parts.map((part, i) => (
            <span key={i}>
              {part}
              {i < parts.length - 1 && (
                <Input
                  disabled={disabled}
                  value={arr[i] ?? ""}
                  onChange={(e) => { const next = [...arr]; next[i] = e.target.value; onChange(next); }}
                  className="mx-1 inline-block !w-36 !py-1.5 align-middle"
                  aria-label={`${i + 1}-бос орын`}
                />
              )}
            </span>
          ))}
        </p>
      );
    }
    case "short":
      return <Textarea disabled={disabled} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} placeholder="Жауабыңызды 1–3 сөйлеммен жазыңыз..." />;
  }
}

function correctAnswerText(q: Question): string {
  switch (q.type) {
    case "mcq":
    case "image":
      return q.options[q.answer];
    case "tf":
      return q.answer ? "Ақиқат" : "Жалған";
    case "match":
      return q.pairs.map((p) => `${p.left} → ${p.right}`).join("; ");
    case "fill":
      return q.blanks.map((b) => b[0]).join(", ");
    case "short":
      return q.sample;
  }
}

function givenText(q: Question, v: AnswerValue | undefined): string {
  if (v === undefined || v === null || v === "") return "жауап берілмеді";
  if (q.type === "mcq" || q.type === "image") return q.options[v as number] ?? "—";
  if (q.type === "tf") return v ? "Ақиқат" : "Жалған";
  if (q.type === "match") return Object.entries(v as Record<string, string>).map(([l, r]) => `${l} → ${r}`).join("; ");
  if (q.type === "fill") return (v as string[]).join(", ");
  return String(v);
}

export function QuizRunner({
  questions, title, timeLimitSec, onComplete, onExit, rewardNote,
}: {
  questions: Question[];
  title: string;
  timeLimitSec?: number;
  onComplete: (o: QuizOutcome) => { awarded?: boolean } | void;
  onExit?: () => void;
  rewardNote?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [result, setResult] = useState<QuizOutcome | null>(null);
  const [awarded, setAwarded] = useState<boolean | undefined>(undefined);
  const [left, setLeft] = useState(timeLimitSec ?? 0);
  const started = useRef(Date.now());
  const finished = useRef(false);

  const submit = () => {
    if (finished.current) return;
    finished.current = true;
    const r = gradeQuiz(questions, answers);
    const outcome = { ...r, durationSec: Math.round((Date.now() - started.current) / 1000) };
    setResult(outcome);
    const res = onComplete(outcome);
    setAwarded(res ? res.awarded : undefined);
  };
  const submitRef = useRef(submit);
  submitRef.current = submit;

  useEffect(() => {
    if (!timeLimitSec || result) return;
    const t = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          clearInterval(t);
          setTimeout(() => submitRef.current(), 0);
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timeLimitSec, result]);

  const retry = () => {
    finished.current = false;
    started.current = Date.now();
    setAnswers({});
    setResult(null);
    setIdx(0);
    setLeft(timeLimitSec ?? 0);
    setAwarded(undefined);
  };

  if (!questions.length) return <p className="text-ink-3">Бұл бөлімде сұрақтар жоқ.</p>;

  if (result) {
    const color = result.percent >= 85 ? "#20C997" : result.percent >= 60 ? "#F5B940" : "#F87171";
    return (
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-gradient-to-br from-white/[0.05] to-transparent p-6 sm:flex-row">
          <ProgressRing value={result.percent / 100} color={color} size={130}>
            <div>
              <p className="font-display text-3xl font-bold text-ink">{result.percent}%</p>
              <p className="text-xs text-ink-3">{result.score} / {result.total}</p>
            </div>
          </ProgressRing>
          <div className="flex-1 text-center sm:text-left">
            <p className="font-display text-xl font-bold text-ink">
              {result.percent >= 85 ? "Керемет нәтиже! 🎉" : result.percent >= 60 ? "Жақсы, бірақ әлі де жетілдіруге болады" : "Тақырыпты қайталап шығайық"}
            </p>
            <p className="mt-1 text-sm text-ink-3">«{title}» · {Math.floor(result.durationSec / 60)} мин {result.durationSec % 60} с</p>
            {awarded === true && <Badge color="#F5B940" className="mt-3">+ BIO POINTS берілді</Badge>}
            {awarded === false && <p className="mt-3 text-xs text-ink-4">Бұл тест үшін BIO POINTS бұрын берілген (қайталап алуға болмайды).</p>}
            {rewardNote && awarded === undefined && <p className="mt-3 text-xs text-ink-4">{rewardNote}</p>}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={retry}><RotateCcw className="h-4 w-4" /> Қайта тапсыру</Button>
            {onExit && <Button onClick={onExit}>Аяқтау</Button>}
          </div>
        </div>
        <div className="space-y-3">
          {questions.map((q, i) => {
            const g = result.graded[i];
            return (
              <div key={q.id} className={cn("rounded-2xl border p-4", g.correct ? "border-brand/30 bg-brand/[0.06]" : g.score > 0 ? "border-amber-400/30 bg-amber-400/[0.06]" : "border-red-400/30 bg-red-500/[0.06]")}>
                <div className="flex items-start gap-3">
                  {g.correct ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-ink">{i + 1}. {q.type === "fill" ? q.text : q.prompt}</p>
                    <p className="mt-1 text-sm text-ink-3">Сіздің жауабыңыз: <span className="text-ink-2">{givenText(q, answers[q.id])}</span>{!g.correct && g.score > 0 && ` (ішінара: ${Math.round(g.score * 100)}%)`}</p>
                    {!g.correct && <p className="text-sm text-ink-3">Дұрыс жауап: <span className="text-brand">{correctAnswerText(q)}</span></p>}
                    <p className="mt-2 text-sm text-ink-2">💡 {q.explanation}</p>
                    {!g.correct && (
                      <Link
                        href={`/ai-teacher?q=${encodeURIComponent(`Мен мына сұраққа қате жауап бердім: «${q.type === "fill" ? q.text : q.prompt}». Менің жауабым: ${givenText(q, answers[q.id])}. Неге қате екенін түсіндірші.`)}`}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-cyan hover:underline"
                      >
                        <Bot className="h-3.5 w-3.5" /> BIO AI-дан түсіндірме сұрау
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const answeredCount = questions.filter((x) => isAnswered(x, answers[x.id])).length;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge color="#35C6E8">{idx + 1} / {questions.length}</Badge>
          <Badge color="#8B7CFF">{QUESTION_TYPE_LABEL[q.type]}</Badge>
        </div>
        {timeLimitSec ? (
          <span className={cn("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-sm", left <= 15 ? "bg-red-500/15 text-red-300" : "bg-white/5 text-ink-2")} aria-live="polite">
            <Clock className="h-4 w-4" /> {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
          </span>
        ) : null}
      </div>
      <ProgressBar value={answeredCount / questions.length} color="#35C6E8" />
      <div className="rounded-2xl border border-line bg-white/[0.02] p-5">
        <p className="mb-4 font-display text-lg font-semibold text-ink">{q.prompt}</p>
        <QuestionView q={q} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}>
          <ArrowLeft className="h-4 w-4" /> Алдыңғы
        </Button>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((x, i) => (
            <button
              key={x.id}
              onClick={() => setIdx(i)}
              aria-label={`${i + 1}-сұрақ`}
              className={cn("h-2.5 w-2.5 rounded-full transition", i === idx ? "scale-125 bg-cyan" : isAnswered(x, answers[x.id]) ? "bg-brand" : "bg-white/20")}
            />
          ))}
        </div>
        {idx < questions.length - 1 ? (
          <Button variant="secondary" onClick={() => setIdx((i) => i + 1)}>
            Келесі <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={submit}>
            <Send className="h-4 w-4" /> Тапсыру {answeredCount < questions.length && `(${answeredCount}/${questions.length})`}
          </Button>
        )}
      </div>
    </div>
  );
}
