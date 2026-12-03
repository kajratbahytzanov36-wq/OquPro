"use client";
import { PageTitle } from "@/components/UI";
import { ChildReport, StatsRow } from "@/components/ChildReport";
import { useApp } from "@/lib/store";
import { stats } from "@/lib/achievements";
export default function Analytics() {
  const { profile, progress } = useApp();
  const s = stats(progress);
  return <><PageTitle photo="apple-books" alt="Книги и яблоко" eyebrow="Мониторинг" title="Аналитика обучения" description={`${profile.avatar} ${profile.name} · ${profile.grade} класс · средний результат ${s.done ? s.avg + "%" : "—"}`} action={<button onClick={() => window.print()} className="no-print rounded-xl bg-white border px-4 py-2.5 font-bold">🖨 Печать отчёта</button>} />
    <StatsRow progress={progress} goal={profile.weeklyGoal} /><div className="mt-5"><ChildReport progress={progress} /></div></>;
}
