"use client";
import { useState } from "react";
import { PageTitle, RoleGate, SectionTitle, Pill, fmtDate } from "@/components/UI";
import { ChildReport, StatsRow, insights } from "@/components/ChildReport";
import ChildPicker, { Messages, useChild } from "@/components/ChildPicker";
import { useApp } from "@/lib/store";
import { lessonTitle } from "@/lib/data";
function Parent() {
  const { state, profile } = useApp();
  const [id, setId] = useState(profile.id);
  const child = useChild(id);
  const pr = state.progress[child.id];
  const ins = insights(pr);
  const tasks = state.assignments.filter(a => a.to.includes(child.id));
  const tips = [
    ins.weakLessons.length ? `Повторите вместе тему «${lessonTitle(ins.weakLessons[0])}» — короткими подходами по 10 минут.` : "Хвалите за старание, а не только за результат.",
    ins.untouched.length ? `Предложите попробовать новый предмет: ${ins.untouched[0]}.` : "Ребёнок пробовал все предметы — отличная любознательность!",
    "Читайте вместе 10–15 минут в день и обсуждайте прочитанное.",
    "Делайте перерывы: 20 минут занятий — 5 минут движения.",
  ];
  return <><PageTitle photo="kids-smile" alt="Улыбающиеся дети" eyebrow="Семейное пространство" title="Кабинет родителя" description="Следите за успехами ребёнка и поддерживайте его дома." />
    <ChildPicker value={child.id} onChange={setId} />
    <div className="mt-5"><StatsRow progress={pr} goal={child.weeklyGoal} /></div>
    <div className="grid lg:grid-cols-3 gap-5 mt-5">
      <div className="card p-6 lg:col-span-2"><SectionTitle title="💡 Рекомендации" /><ul className="space-y-2 text-slate-700">{tips.map(t => <li key={t} className="flex gap-2"><span>•</span>{t}</li>)}</ul>
        <SectionTitle title="📌 Задания от учителя" /><div className="-mt-2">{tasks.length ? tasks.map(a => { const ok = (pr.lessons[a.key]?.last || 0) > a.date; return <div key={a.id} className="flex justify-between py-2 border-b last:border-0 text-sm"><span>{lessonTitle(a.key)} <span className="text-slate-400">от {fmtDate(a.date)}</span></span><Pill tone={ok ? "green" : "amber"}>{ok ? "выполнено" : "ещё не выполнено"}</Pill></div>; }) : <p className="text-sm text-slate-500">Заданий нет.</p>}</div>
        {!!pr.goals.length && <><SectionTitle title="🎯 Цели от специалиста" /><ul className="-mt-2 text-sm space-y-1">{pr.goals.map(g => <li key={g.id}>{g.done ? "✅" : "⬜"} {g.text}</li>)}</ul></>}
      </div>
      <div className="card p-6"><h3 className="font-black mb-3">💬 Связь с учителем</h3><Messages childId={child.id} me="parent" /></div>
    </div>
    <div className="mt-5"><ChildReport progress={pr} /></div></>;
}
export default function Page() { return <RoleGate role="parent"><Parent /></RoleGate>; }
