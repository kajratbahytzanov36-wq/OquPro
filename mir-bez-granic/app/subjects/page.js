"use client";
import Link from "next/link";
import { subjects } from "@/lib/data";
import { topics } from "@/lib/content";
import { useApp } from "@/lib/store";
import { PageTitle, Bar } from "@/components/UI";
export default function Subjects() {
  const { progress } = useApp();
  return <><PageTitle eyebrow="Учебная программа" title="Все предметы" description="Выбирай направление и открывай новые темы. Задания подбираются под твой класс." />
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{subjects.map(s => {
      const total = topics[s.slug].length, done = topics[s.slug].filter((_, i) => progress.lessons[`${s.slug}:${i}`]).length;
      return <Link key={s.slug} href={`/subjects/${s.slug}`} className="card p-6 hover:-translate-y-1 transition">
        <div className={`w-14 h-14 rounded-2xl ${s.color} grid place-items-center text-3xl`}>{s.emoji}</div>
        <h2 className="font-black text-xl mt-4">{s.name}</h2><p className="text-slate-500 text-sm mt-2">{s.description}</p>
        <div className="mt-4"><div className="flex justify-between text-xs text-slate-500 mb-1"><span>Пройдено тем</span><b>{done} из {total}</b></div><Bar value={done / total * 100} label={`Прогресс: ${s.name}`} /></div>
      </Link>;
    })}</div></>;
}
