"use client";
import { useState } from "react";
import { shuffle, GameEnd } from "./common";
const rounds = [
  ["Живая или неживая природа?", ["🌱 Живая", "🪨 Неживая"], [["🐦", 0], ["🌳", 0], ["🍄", 0], ["🐟", 0], ["⛰️", 1], ["☁️", 1], ["💧", 1], ["☀️", 1]]],
  ["Овощ или фрукт?", ["🥕 Овощ", "🍎 Фрукт"], [["🥔", 0], ["🥒", 0], ["🧅", 0], ["🍅", 0], ["🍌", 1], ["🍐", 1], ["🍊", 1], ["🍇", 1]]],
  ["Кто где живёт?", ["🌊 В воде", "🌲 На суше"], [["🐬", 0], ["🐙", 0], ["🦀", 0], ["🐠", 0], ["🐻", 1], ["🦊", 1], ["🐰", 1], ["🦔", 1]]],
  ["Тёплый или холодный предмет?", ["🔥 Тёплое", "🧊 Холодное"], [["☕", 0], ["🧤", 0], ["🌞", 0], ["🔥", 0], ["🍦", 1], ["⛄", 1], ["🧊", 1], ["❄️", 1]]],
  ["Транспорт: земля или небо?", ["🛣️ По земле", "☁️ По небу"], [["🚗", 0], ["🚌", 0], ["🚲", 0], ["🚂", 0], ["✈️", 1], ["🚁", 1], ["🎈", 1], ["🚀", 1]]],
];
export default function Explorer({ onFinish, best }) {
  const make = () => shuffle(rounds).slice(0, 3).map(([t, cats, items]) => ({ t, cats, items: shuffle(items).slice(0, 6) }));
  const [rs, setRs] = useState(make);
  const [r, setR] = useState(0);
  const [k, setK] = useState(0);
  const [ok, setOk] = useState(0);
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(null);
  const total = rs.reduce((s, x) => s + x.items.length, 0);
  const round = rs[r], item = round.items[k];
  function choose(c) {
    const right = c === item[1]; const no = ok + (right ? 1 : 0);
    setOk(no); setFb(right ? "✅ Верно!" : `Не совсем: правильно — «${round.cats[item[1]]}»`);
    setTimeout(() => {
      setFb(null);
      if (k + 1 < round.items.length) setK(k + 1);
      else if (r + 1 < rs.length) { setR(r + 1); setK(0); }
      else { const sc = Math.round(no / total * 100); setDone(sc); onFinish(sc); }
    }, right ? 600 : 1400);
  }
  if (done != null) return <GameEnd title="Исследование завершено! 🔎" text={`Правильно разложено: ${ok} из ${total}. Очки: ${done}.`} best={best} onAgain={() => { setRs(make()); setR(0); setK(0); setOk(0); setDone(null); }} />;
  return <div className="card p-8 max-w-xl mx-auto text-center">
    <p className="text-sm text-slate-500">Раунд {r + 1} из {rs.length} · Предмет {k + 1} из {round.items.length}</p>
    <h2 className="text-2xl font-black mt-2">{round.t}</h2>
    <div className="text-8xl my-6 pop" key={`${r}-${k}`} aria-label="Предмет">{item[0]}</div>
    <div className="grid grid-cols-2 gap-3">{round.cats.map((c, i) => <button key={c} disabled={!!fb} onClick={() => choose(i)} className="rounded-xl bg-brand-50 text-brand-800 p-5 text-lg font-black hover:bg-brand-100 disabled:opacity-60">{c}</button>)}</div>
    <p className="mt-4 h-6 font-bold" aria-live="polite">{fb}</p>
  </div>;
}
