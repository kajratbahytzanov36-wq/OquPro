"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { topics, buildQuestions } from "@/lib/content";
import { subjectBySlug } from "@/lib/data";
import { useApp } from "@/lib/store";
import { speak, stopSpeak } from "@/lib/speak";
import { PageTitle, SpeakButton, Btn, Stars, Bar, Loading, EmptyCard, Pill } from "@/components/UI";
import { lessonPhoto } from "@/lib/photos";

function LessonContent() {
  const p = useSearchParams();
  const slug = p.get("subject") || "math";
  const n = Math.max(0, parseInt(p.get("n") || "0", 10) || 0);
  const topic = topics[slug]?.[n];
  const subj = subjectBySlug[slug];
  const { ready, profile, progress, recordLesson, addRetry } = useApp();
  const audio = profile.a11y?.audio;

  const [stage, setStage] = useState("learn");
  const [qs, setQs] = useState(null);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState(null);
  const [checked, setChecked] = useState(false);
  const [missed, setMissed] = useState(false);
  const [score, setScore] = useState(0);
  const [retried, setRetried] = useState(false);
  const started = useRef(Date.now());

  const reset = () => { setQs(buildQuestions(slug, n, profile.grade)); setI(0); setSel(null); setChecked(false); setMissed(false); setScore(0); started.current = Date.now(); };
  useEffect(() => { if (ready) { reset(); setStage("learn"); } return stopSpeak; /* eslint-disable-next-line */ }, [ready, slug, n, profile.grade]);

  const q = qs?.[i];
  useEffect(() => { if (stage === "quiz" && q && audio) speak(`${q.q} Варианты: ${q.options.join(", ")}`); }, [stage, i, q, audio]);
  useEffect(() => {
    if (stage !== "quiz" || !q) return;
    const h = e => { if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return; const k = parseInt(e.key, 10); if (k >= 1 && k <= q.options.length && !(checked && sel === q.a)) { setSel(q.options[k - 1]); setChecked(false); } if (e.key === "Enter" && sel) document.getElementById("quiz-main-btn")?.click(); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [stage, q, sel, checked]);

  if (!topic) return <EmptyCard emoji="🔍" title="Урок не найден"><Link href="/subjects" className="text-brand-600 font-bold">К списку предметов →</Link></EmptyCard>;
  if (!ready || !qs) return <Loading />;

  const prev = progress.lessons[`${slug}:${n}`];
  const fullText = [topic.title, ...(topic.story ? [topic.story] : []), ...topic.theory, "Пример. " + topic.example, "Запомни. " + topic.remember].join(" ");
  const nextTopic = topics[slug][n + 1];

  function check() {
    if (!sel) return;
    setChecked(true);
    if (sel === q.a) { if (!missed) setScore(s => s + 1); if (audio) speak("Верно! " + q.e); }
    else { setMissed(true); if (audio) speak("Почти получилось. Подсказка: " + q.e); }
  }
  function tryAgain() { if (!retried) { addRetry(); setRetried(true); } setSel(null); setChecked(false); }
  function next() {
    if (i + 1 < qs.length) { setI(i + 1); setSel(null); setChecked(false); setMissed(false); }
    else { recordLesson(`${slug}:${n}`, score, qs.length, Math.round((Date.now() - started.current) / 1000)); setStage("done"); }
  }

  const head = <PageTitle photo={lessonPhoto(slug, n)} alt={topic.title} eyebrow={`${subj.emoji} ${subj.name} · Тема ${n + 1} · ${profile.grade} класс`} title={topic.title} description={topic.desc} action={prev && <div><Stars n={prev.stars} /><div className="text-xs text-slate-500">лучший результат {Math.round(prev.best * 100)}%</div></div>} />;

  if (stage === "learn") return <>{head}
    <div className="grid lg:grid-cols-[1fr_320px] gap-5">
      <div className="card p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="font-black text-xl">💡 1. Познакомься с темой</h2><SpeakButton text={fullText} label="Прочитать вслух" /></div>
        {topic.story && <div className="rounded-2xl bg-amber-50 p-5 text-lg leading-relaxed">{topic.story}</div>}
        {topic.theory.map((t, k) => <p key={k} className="text-slate-700 leading-relaxed">{t}</p>)}
        <div className="rounded-xl bg-brand-50 p-4 text-brand-800"><b>Пример.</b> {topic.example}</div>
        <div className="rounded-xl bg-emerald-50 p-4 text-emerald-800"><b>Запомни!</b> {topic.remember}</div>
      </div>
      <div className="card p-6 h-fit">
        <h2 className="font-black text-xl">✏️ 2. Проверь себя</h2>
        <p className="text-slate-500 text-sm mt-2">{qs.length} заданий. Не торопись — можно вернуться к объяснению. Если ошибёшься, МИРО даст подсказку.</p>
        <p className="text-xs text-slate-400 mt-2">Совет: варианты ответа можно выбирать клавишами 1–4, а проверять — клавишей Enter.</p>
        <Btn className="w-full mt-5" onClick={() => { setStage("quiz"); started.current = Date.now(); }}>Начать задания →</Btn>
      </div>
    </div></>;

  if (stage === "quiz") return <>{head}
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-3"><span className="text-sm font-bold text-slate-500">Задание {i + 1} из {qs.length}</span><div className="flex-1"><Bar value={(i / qs.length) * 100} label="Прогресс урока" /></div><button onClick={() => setStage("learn")} className="text-sm text-brand-600 font-bold">Теория</button></div>
      <div className="card p-6 md:p-8 pop" key={i}>
        <div className="flex justify-between items-start gap-3"><h2 className="text-xl md:text-2xl font-black">{q.q}</h2><SpeakButton text={`${q.q} Варианты: ${q.options.join(", ")}`} label="" className="shrink-0" /></div>
        {q.pic && <div className="text-4xl md:text-5xl mt-4 tracking-widest break-all" aria-hidden="true">{q.pic}</div>}
        <div className="grid sm:grid-cols-2 gap-3 mt-6" role="radiogroup" aria-label="Варианты ответа">
          {q.options.map((o, k) => {
            const right = checked && o === q.a && sel === q.a, wrong = checked && o === sel && sel !== q.a;
            return <button key={o} role="radio" aria-checked={sel === o} disabled={checked && sel === q.a} onClick={() => { setSel(o); setChecked(false); }}
              className={`rounded-xl border-2 p-4 text-left font-bold text-lg flex gap-3 items-center transition ${right ? "border-emerald-500 bg-emerald-50" : wrong ? "border-amber-400 bg-amber-50" : sel === o ? "border-brand-500 bg-brand-50" : "border-slate-100 hover:border-brand-200"}`}>
              <span className="w-7 h-7 shrink-0 rounded-lg bg-white border text-sm grid place-items-center text-slate-400">{k + 1}</span>{o}</button>;
          })}
        </div>
        {checked && <div aria-live="polite" className={`mt-5 rounded-xl p-4 ${sel === q.a ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>{sel === q.a ? "🎉 Верно! " : "🌱 Почти получилось. Подсказка МИРО: "}{q.e}</div>}
        <div className="flex gap-3 mt-6 flex-wrap">
          {!checked && <Btn id="quiz-main-btn" onClick={check} disabled={!sel}>Проверить ответ</Btn>}
          {checked && sel !== q.a && <><Btn id="quiz-main-btn" onClick={tryAgain}>Попробовать ещё раз</Btn><Btn tone="ghost" onClick={next}>Пропустить</Btn></>}
          {checked && sel === q.a && <Btn id="quiz-main-btn" tone="mint" onClick={next}>{i + 1 < qs.length ? "Дальше →" : "Завершить урок"}</Btn>}
        </div>
      </div>
    </div></>;

  const pct = Math.round(score / qs.length * 100);
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
  return <>{head}
    <div className="card p-8 max-w-2xl mx-auto text-center pop">
      <div className="text-6xl">{stars === 3 ? "🏆" : stars === 2 ? "🎉" : "🌱"}</div>
      <h2 className="text-2xl font-black mt-3">{stars === 3 ? "Великолепно!" : stars === 2 ? "Хорошая работа!" : "Ты старался — это главное!"}</h2>
      <div className="text-4xl mt-3"><Stars n={stars} /></div>
      <p className="text-slate-600 mt-3">С первой попытки верно: <b>{score} из {qs.length}</b> ({pct}%)</p>
      {stars < 2 && <p className="text-sm text-slate-500 mt-2">Перечитай объяснение и попробуй ещё раз — задания будут немного другими.</p>}
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        <Btn tone="ghost" onClick={() => { reset(); setStage("learn"); }}>Пройти ещё раз</Btn>
        {nextTopic ? <Link href={`/lesson?subject=${slug}&n=${n + 1}`} className="rounded-xl bg-brand-600 text-white px-4 py-2.5 font-bold">Следующая тема: {nextTopic.title} →</Link>
          : <Link href={`/subjects/${slug}`} className="rounded-xl bg-brand-600 text-white px-4 py-2.5 font-bold">Все темы предмета →</Link>}
      </div>
      <div className="mt-4"><Pill tone="green">Результат сохранён в кабинете ученика</Pill></div>
    </div></>;
}
export default function Lesson() { return <Suspense fallback={<Loading />}><LessonContent /></Suspense>; }
