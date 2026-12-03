"use client";
import Link from "next/link";
import { subjects, games, lessonTitle } from "@/lib/data";
import { topics } from "@/lib/content";
import { stats } from "@/lib/achievements";
import { Bar, Stat, fmtDateTime } from "@/components/UI";
import { BookOpen, Star, Clock, Target } from "lucide-react";

export function subjectScores(progress) {
  return subjects.map(s => {
    const res = topics[s.slug].map((_, i) => progress.lessons[`${s.slug}:${i}`]).filter(Boolean);
    return { ...s, done: res.length, total: topics[s.slug].length, avg: res.length ? Math.round(res.reduce((a, r) => a + r.best, 0) / res.length * 100) : null };
  });
}
export function weekActivity(progress) {
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); days.push({ d, n: 0 }); }
  for (const h of progress.history || []) { const t = new Date(h.t); t.setHours(0, 0, 0, 0); const day = days.find(x => x.d.getTime() === t.getTime()); if (day) day.n++; }
  return days;
}
export function insights(progress) {
  const sc = subjectScores(progress).filter(s => s.avg != null);
  const strong = sc.filter(s => s.avg >= 80).map(s => s.name);
  const weakLessons = Object.entries(progress.lessons).filter(([, v]) => v.best < 0.6).map(([k]) => k);
  const untouched = subjectScores(progress).filter(s => !s.done).map(s => s.name);
  return { strong, weakLessons, untouched };
}

export function StatsRow({ progress, goal }) {
  const s = stats(progress);
  return <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
    <Stat icon={<BookOpen />} label="Уроков пройдено" value={`${s.done} из ${s.total}`} />
    <Stat icon={<Star />} label="Звёзды" value={s.stars} tone="yellow" />
    <Stat icon={<Clock />} label="Время обучения" value={`${s.minutes} мин`} tone="mint" />
    <Stat icon={<Target />} label="Цель недели" value={`${Math.min(s.weekLessons, goal || 5)} из ${goal || 5}`} tone="purple" />
  </div>;
}

export function ChildReport({ progress }) {
  const sc = subjectScores(progress);
  const week = weekActivity(progress);
  const max = Math.max(1, ...week.map(d => d.n));
  const ins = insights(progress);
  const recent = [...(progress.history || [])].reverse().slice(0, 8);
  return <div className="space-y-5">
    <div className="grid lg:grid-cols-2 gap-5">
      <div className="card p-6"><h2 className="font-black text-xl">Результаты по предметам</h2>
        <div className="space-y-4 mt-5">{sc.map(s => <div key={s.slug}><div className="flex justify-between text-sm mb-1.5"><b>{s.emoji} {s.name}</b><span className="text-slate-500">{s.avg == null ? "ещё не начат" : `${s.avg}% · тем ${s.done}/${s.total}`}</span></div><Bar value={s.avg || 0} label={s.name} tone={s.avg == null ? "from-slate-200 to-slate-200" : s.avg >= 80 ? "from-emerald-400 to-mint" : s.avg >= 60 ? "from-brand-500 to-mint" : "from-amber-400 to-amber-500"} /></div>)}</div>
      </div>
      <div className="card p-6"><h2 className="font-black text-xl">Активность за 7 дней</h2>
        <div className="flex items-end gap-2 h-44 mt-6" role="img" aria-label={`Занятий по дням: ${week.map(d => d.n).join(", ")}`}>{week.map((d, i) => <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end"><span className="text-xs font-bold text-slate-500">{d.n || ""}</span><div className="w-full rounded-t-lg bg-gradient-to-t from-brand-500 to-lilac" style={{ height: `${(d.n / max) * 100}%`, minHeight: d.n ? 6 : 2, opacity: d.n ? 1 : 0.2 }} /><span className="text-xs text-slate-400">{d.d.toLocaleDateString("ru-RU", { weekday: "short" })}</span></div>)}</div>
        <p className="text-xs text-slate-400 mt-3">Учитываются уроки и игры.</p>
      </div>
    </div>
    <div className="grid lg:grid-cols-3 gap-5">
      <div className="card p-6"><h3 className="font-black">💪 Получается хорошо</h3><p className="text-sm text-slate-600 mt-2">{ins.strong.length ? ins.strong.join(", ") : "Пока мало данных — пройдите несколько уроков."}</p></div>
      <div className="card p-6"><h3 className="font-black">🔁 Стоит повторить</h3>{ins.weakLessons.length ? <ul className="text-sm mt-2 space-y-1">{ins.weakLessons.map(k => { const [s, n] = k.split(":"); return <li key={k}><Link className="text-brand-600 font-bold" href={`/lesson?subject=${s}&n=${n}`}>{lessonTitle(k)} →</Link></li>; })}</ul> : <p className="text-sm text-slate-600 mt-2">Слабых тем нет 🎉</p>}</div>
      <div className="card p-6"><h3 className="font-black">🧭 Ещё не начаты</h3><p className="text-sm text-slate-600 mt-2">{ins.untouched.length ? ins.untouched.join(", ") : "Все предметы начаты!"}</p></div>
    </div>
    <div className="grid lg:grid-cols-2 gap-5">
      <div className="card p-6"><h2 className="font-black text-xl">Последние занятия</h2>{recent.length ? <ul className="mt-3 divide-y">{recent.map((h, i) => <li key={i} className="py-2.5 flex justify-between gap-3 text-sm"><span>{h.kind === "lesson" ? "📘 " + lessonTitle(h.key) : "🎮 " + (games.find(g => g.id === h.key)?.title || h.key)}</span><span className="text-slate-500 shrink-0">{h.kind === "lesson" ? Math.round(h.score * 100) + "%" : h.score} · {fmtDateTime(h.t)}</span></li>)}</ul> : <p className="text-sm text-slate-500 mt-3">Занятий пока не было.</p>}</div>
      <div className="card p-6"><h2 className="font-black text-xl">Игры</h2><ul className="mt-3 divide-y">{games.map(g => { const r = progress.games[g.id]; return <li key={g.id} className="py-2.5 flex justify-between text-sm"><span>{g.emoji} {g.title}</span><span className="text-slate-500">{r ? `рекорд ${r.best}${g.id === "mathquest" ? "" : "/100"} · игр ${r.plays}` : "не играл"}</span></li>; })}</ul></div>
    </div>
  </div>;
}
