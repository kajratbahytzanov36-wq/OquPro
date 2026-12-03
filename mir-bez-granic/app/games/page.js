"use client";
import Link from "next/link";
import { PageTitle, Pill } from "@/components/UI";
import { games } from "@/lib/data";
import { useApp } from "@/lib/store";
export default function Games() {
  const { progress } = useApp();
  return <><PageTitle eyebrow="Учимся играя" title="Игровой центр" description="Выбирай игру. Здесь можно пробовать снова, ошибаться и учиться без страха. Сложность подстраивается под класс." />
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{games.map(g => { const r = progress.games[g.id]; return <Link key={g.id} href={`/game?id=${g.id}`} className="card p-6 hover:-translate-y-1 transition">
      <div className="flex justify-between items-start"><div className="text-5xl">{g.emoji}</div>{r && <Pill tone="green">Рекорд: {r.best}{g.id === "mathquest" ? "" : "/100"}</Pill>}</div>
      <h2 className="font-black text-xl mt-4">{g.title}</h2><p className="text-sm text-slate-500 mt-1">{g.skill}</p>
      <span className="inline-block mt-5 text-brand-600 font-bold text-sm">{r ? `Сыграно раз: ${r.plays} · Играть снова →` : "Играть →"}</span></Link>; })}</div></>;
}
