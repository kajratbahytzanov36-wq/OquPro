"use client";
import { useState } from "react";
import { shuffle, GameEnd } from "./common";
const sets = [
  ["Как растёт цветок", [["🌰", "Семечко"], ["🌱", "Росток"], ["🌿", "Стебель с листьями"], ["🌷", "Цветок"]]],
  ["Как появляется бабочка", [["🥚", "Яйцо"], ["🐛", "Гусеница"], ["🫘", "Куколка"], ["🦋", "Бабочка"]]],
  ["Утро школьника", [["⏰", "Проснуться"], ["🪥", "Почистить зубы"], ["🥣", "Позавтракать"], ["🎒", "Пойти в школу"]]],
  ["Времена года (с зимы)", [["❄️", "Зима"], ["🌸", "Весна"], ["☀️", "Лето"], ["🍂", "Осень"]]],
  ["Числа по порядку", [["1️⃣", "Один"], ["3️⃣", "Три"], ["5️⃣", "Пять"], ["7️⃣", "Семь"], ["9️⃣", "Девять"]]],
  ["Как приготовить бутерброд", [["🍞", "Взять хлеб"], ["🧈", "Намазать масло"], ["🧀", "Положить сыр"], ["😋", "Съесть"]]],
  ["Части суток", [["🌅", "Утро"], ["🌞", "День"], ["🌇", "Вечер"], ["🌙", "Ночь"]]],
];
export default function Order({ onFinish, best }) {
  const make = () => shuffle(sets).slice(0, 5).map(([t, items]) => ({ t, items, mixed: shuffle(items.map((x, i) => ({ ...x, i }))) }));
  const [rounds, setRounds] = useState(make);
  const [r, setR] = useState(0);
  const [picked, setPicked] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [mist, setMist] = useState(0);
  const [clean, setClean] = useState(0);
  const [done, setDone] = useState(null);
  const round = rounds[r];
  function tap(it) {
    if (picked.includes(it.i)) return;
    if (it.i !== picked.length) { setWrong(it.i); setMist(m => m + 1); setTimeout(() => setWrong(null), 500); return; }
    const np = [...picked, it.i]; setPicked(np);
    if (np.length === round.items.length) setTimeout(() => {
      const c = clean + (mist === 0 ? 1 : 0);
      if (r + 1 < rounds.length) { setClean(c); setR(r + 1); setPicked([]); setMist(0); }
      else { const score = Math.round(c / rounds.length * 100); setClean(c); setDone(score); onFinish(score); }
    }, 600);
  }
  if (done != null) return <GameEnd title="Все цепочки собраны!" text={`Без единой ошибки: ${clean} из ${rounds.length}. Очки: ${done} из 100.`} best={best} onAgain={() => { setRounds(make()); setR(0); setPicked([]); setMist(0); setClean(0); setDone(null); }} />;
  return <div className="max-w-2xl mx-auto">
    <p className="text-center text-slate-500">Раунд {r + 1} из {rounds.length}. Нажимай картинки по порядку.</p>
    <h2 className="text-center text-2xl font-black mt-2">{round.t}</h2>
    <div className="flex justify-center gap-2 mt-4 min-h-[64px] flex-wrap">{round.items.map((x, i) => <div key={i} className={`w-16 h-16 rounded-xl border-2 border-dashed grid place-items-center text-3xl ${i < picked.length ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}>{i < picked.length ? round.items[i][0] : i + 1}</div>)}</div>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">{round.mixed.map(it => <button key={it.i} disabled={picked.includes(it.i)} onClick={() => tap(it)} className={`card p-4 text-center transition ${picked.includes(it.i) ? "opacity-30" : wrong === it.i ? "ring-2 ring-amber-400 bg-amber-50" : "hover:-translate-y-1"}`}><div className="text-4xl">{it[0]}</div><div className="text-sm font-bold mt-1">{it[1]}</div></button>)}</div>
    {wrong != null && <p className="text-center text-amber-700 mt-3" aria-live="polite">Подумай ещё: что происходит раньше?</p>}
  </div>;
}
