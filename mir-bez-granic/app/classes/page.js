"use client";
import Link from "next/link";
import { PageTitle, Photo } from "@/components/UI";
import { gradePhoto } from "@/lib/photos";
import { useApp } from "@/lib/store";
import { gradeTitles } from "@/lib/data";
export default function Classes() {
  const { profile, setProfile } = useApp();
  const chosen = profile.grade;
  return <><PageTitle photo="grade4" alt="Дети учатся в классе" eyebrow="Мой маршрут" title="Выбери свой класс" description="Задания по математике подбираются под выбранный класс: размер чисел, умножение, площадь фигур." />
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{[1, 2, 3, 4].map(n => <button key={n} onClick={() => setProfile({ grade: n })} aria-pressed={chosen === n} className={`card overflow-hidden text-left transition ${chosen === n ? "ring-4 ring-brand-500 bg-brand-50" : "hover:-translate-y-1"}`}>
      <Photo name={gradePhoto[n - 1]} alt="" className="h-36" /><div className="p-5"><div className="text-2xl font-black">🎒 {n} класс</div><p className="text-sm text-slate-500 mt-2">{gradeTitles[n - 1]}</p>
      <p className="text-xs text-slate-400 mt-2">Числа до {[20, 100, 1000, 10000][n - 1]}</p>
      {chosen === n && <span className="text-brand-700 font-bold text-sm mt-4 block">✓ Выбран</span>}</div></button>)}</div>
    <div className="card p-5 mt-6 flex flex-col sm:flex-row justify-between gap-3 items-center"><p>{profile.avatar} {profile.name}, твой маршрут: <b>{chosen} класс</b> (сохранено)</p><Link href="/subjects" className="rounded-xl bg-brand-600 text-white px-5 py-3 font-bold">Перейти к предметам →</Link></div></>;
}
