"use client";
import { PageTitle, Bar } from "@/components/UI";
import { useApp } from "@/lib/store";
import { achievements } from "@/lib/achievements";
export default function Achievements() {
  const { progress, works, profile } = useApp();
  const list = achievements(progress, works);
  const got = list.filter(a => a.done).length;
  return <><PageTitle photo="love-learn" alt="Надпись Love to learn" eyebrow="Моя копилка успехов" title="Достижения и награды" description={`${profile.name}, получено ${got} из ${list.length}. Каждое усилие имеет значение!`} />
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{list.map(a => <div className={`card p-6 ${a.done ? "" : "opacity-70"}`} key={a.id}>
      <div className={`text-5xl ${a.done ? "" : "grayscale opacity-40"}`}>{a.emoji}</div>
      <h2 className="font-black mt-4">{a.title}</h2><p className="text-sm text-slate-500 mt-1">{a.desc}</p>
      {a.done ? <span className="inline-block mt-4 text-xs rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 font-bold">✓ Получено</span>
        : <div className="mt-4"><div className="text-xs text-slate-500 mb-1">{a.cur} из {a.target}</div><Bar value={a.cur / a.target * 100} label={a.title} /></div>}
    </div>)}</div></>;
}
