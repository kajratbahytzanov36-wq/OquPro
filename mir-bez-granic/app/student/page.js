"use client";
import Link from "next/link";
import { PageTitle, SectionTitle, EmptyCard, Pill, Stars, fmtDate } from "@/components/UI";
import { StatsRow } from "@/components/ChildReport";
import { useApp } from "@/lib/store";
import { allLessonKeys } from "@/lib/content";
import { lessonTitle, subjectBySlug } from "@/lib/data";
export default function Student() {
  const { state, profile, progress, works } = useApp();
  const L = progress.lessons;
  const tasks = state.assignments.filter(a => a.to.includes(profile.id)).map(a => ({ ...a, done: (L[a.key]?.last || 0) > a.date }));
  const weak = Object.entries(L).filter(([, v]) => v.best < 0.6).map(([k]) => k);
  const fresh = allLessonKeys().filter(l => !L[l.key]).map(l => l.key);
  const suggest = [...weak, ...fresh].slice(0, 4);
  const goals = progress.goals || [];
  return <><PageTitle photo="grade2" alt="Дети пишут в тетрадях" eyebrow="Личный кабинет" title={`${profile.avatar} Кабинет ученика`} description={`${profile.name}, здесь собраны твои занятия, задания и достижения.`} />
    <StatsRow progress={progress} goal={profile.weeklyGoal} />
    <div className="grid lg:grid-cols-2 gap-5 mt-6">
      <div className="card p-6"><SectionTitle title="📌 Задания от учителя" />
        {tasks.length ? <ul className="space-y-2">{tasks.map(t => { const [s, n] = t.key.split(":"); return <li key={t.id} className="flex justify-between items-center gap-3 p-3 rounded-xl bg-slate-50"><div><b>{subjectBySlug[s].emoji} {lessonTitle(t.key)}</b>{t.note && <div className="text-xs text-slate-500">{t.note}</div>}<div className="text-xs text-slate-400">от {fmtDate(t.date)}</div></div>{t.done ? <Pill tone="green">✓ Выполнено</Pill> : <Link href={`/lesson?subject=${s}&n=${n}`} className="rounded-lg bg-brand-600 text-white px-3 py-1.5 text-sm font-bold shrink-0">Начать</Link>}</li>; })}</ul> : <p className="text-sm text-slate-500">Новых заданий нет. Учитель может выдать их в своём кабинете.</p>}
      </div>
      <div className="card p-6"><SectionTitle title="▶️ Продолжить обучение" />
        {suggest.length ? <ul className="space-y-2">{suggest.map(k => { const [s, n] = k.split(":"); return <li key={k}><Link href={`/lesson?subject=${s}&n=${n}`} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 hover:bg-brand-50"><span><b>{subjectBySlug[s].emoji} {lessonTitle(k)}</b><span className="block text-xs text-slate-500">{L[k] ? "Повторить — было трудно" : "Новая тема"}</span></span>{L[k] ? <Stars n={L[k].stars} /> : <span className="text-brand-600 font-bold">→</span>}</Link></li>; })}</ul> : <p>Все уроки пройдены на отлично! 👑</p>}
      </div>
      <div className="card p-6"><SectionTitle title="🎯 Мои цели" subtitle="Цели ставит специалист сопровождения вместе с тобой." />
        {goals.length ? <ul className="space-y-2">{goals.map(g => <li key={g.id} className="flex gap-2 items-center"><span>{g.done ? "✅" : "⬜"}</span><span className={g.done ? "line-through text-slate-400" : ""}>{g.text}</span></li>)}</ul> : <p className="text-sm text-slate-500">Целей пока нет.</p>}
      </div>
      <div className="card p-6"><SectionTitle title="🖼️ Моё портфолио" action={<Link href="/creative" className="text-sm text-brand-600 font-bold">Мастерская →</Link>} />
        {works.length ? <div className="grid grid-cols-3 gap-2">{works.slice(0, 6).map(w => w.type === "drawing" ? <img key={w.id} src={w.data} alt={w.title} className="rounded-lg border aspect-[3/2] object-cover w-full" /> : <div key={w.id} className="rounded-lg bg-amber-50 p-2 text-xs overflow-hidden aspect-[3/2]">{w.text}</div>)}</div> : <EmptyCard emoji="🏅" title="Маленькие шаги — большие успехи!">Здесь появятся твои рисунки и идеи.</EmptyCard>}
      </div>
    </div></>;
}
