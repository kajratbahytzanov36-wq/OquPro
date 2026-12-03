"use client";
import Link from "next/link";
import { PageTitle, Pill, Photo } from "@/components/UI";
import { gamePhoto } from "@/lib/photos";
import { games } from "@/lib/data";
import { useApp } from "@/lib/store";
export default function Games() {
  const { progress } = useApp();
  return <><PageTitle photo="lego" alt="Разноцветный конструктор" eyebrow="Учимся играя" title="Игровой центр" description="Выбирай игру. Здесь можно пробовать снова, ошибаться и учиться без страха. Сложность подстраивается под класс." />
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{games.map(g => { const r = progress.games[g.id]; return <Link key={g.id} href={`/game?id=${g.id}`} className="card overflow-hidden hover:-translate-y-1 transition group">
      <div className="relative"><div className="h-40 overflow-hidden"><Photo name={gamePhoto[g.id]} alt="" className="h-full group-hover:scale-105 transition duration-500" /></div><span className="absolute left-4 bottom-0 translate-y-1/2 w-14 h-14 rounded-2xl bg-white shadow grid place-items-center text-3xl">{g.emoji}</span>{r && <span className="absolute right-3 top-3"><Pill tone="green">Рекорд: {r.best}{g.id === "mathquest" ? "" : "/100"}</Pill></span>}</div>
      <div className="p-6 pt-9"><h2 className="font-black text-xl">{g.title}</h2><p className="text-sm text-slate-500 mt-1">{g.skill}</p>
      <span className="inline-block mt-5 text-brand-600 font-bold text-sm">{r ? `Сыграно раз: ${r.plays} · Играть снова →` : "Играть →"}</span></div></Link>; })}</div></>;
}
