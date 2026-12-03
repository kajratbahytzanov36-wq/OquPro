"use client";
import { useState } from "react";
import { shuffle, GameEnd } from "./common";
import { Btn } from "@/components/UI";
const bank = {
  1: [["кот", "🐱"], ["дом", "🏠"], ["сок", "🧃"], ["лес", "🌲"], ["мяч", "⚽"], ["нос", "👃"], ["сыр", "🧀"], ["лук", "🧅"]],
  2: [["мама", "👩"], ["рыба", "🐟"], ["лиса", "🦊"], ["книга", "📖"], ["зима", "❄️"], ["луна", "🌙"], ["утка", "🦆"], ["роза", "🌹"]],
  3: [["школа", "🏫"], ["солнце", "☀️"], ["машина", "🚗"], ["яблоко", "🍎"], ["ракета", "🚀"], ["радуга", "🌈"], ["собака", "🐶"], ["пчела", "🐝"]],
  4: [["карандаш", "✏️"], ["черепаха", "🐢"], ["самолёт", "✈️"], ["подсолнух", "🌻"], ["компьютер", "💻"], ["бабочка", "🦋"], ["снеговик", "⛄"], ["велосипед", "🚲"]],
};
export default function Words({ grade, onFinish, best }) {
  const make = () => shuffle(bank[grade] || bank[2]).slice(0, 6).map(([w, e]) => { let m; do { m = shuffle(w.split("").map((ch, i) => ({ ch, i }))); } while (m.map(x => x.ch).join("") === w && w.length > 1); return { w, e, m }; });
  const [words, setWords] = useState(make);
  const [k, setK] = useState(0);
  const [built, setBuilt] = useState([]);
  const [score, setScore] = useState(0);
  const [hint, setHint] = useState(false);
  const [state, setState] = useState(null);
  const [done, setDone] = useState(null);
  const cur = words[k];
  const guess = built.map(i => cur.m[i].ch).join("");
  function nextWord(ns) { if (k + 1 < words.length) { setK(k + 1); setBuilt([]); setHint(false); setState(null); } else { const sc = Math.round(ns / words.length * 100); setDone(ns); onFinish(sc); } }
  function check() {
    if (guess === cur.w) { const ns = score + (hint ? 0.5 : 1); setScore(ns); setState("ok"); setTimeout(() => nextWord(ns), 900); }
    else setState("bad");
  }
  if (done != null) return <GameEnd title="Лаборатория закрыта до завтра! 🔬" text={`Собрано слов: ${done} из ${words.length}.`} best={best != null ? best + " из 100" : null} onAgain={() => { setWords(make()); setK(0); setBuilt([]); setScore(0); setHint(false); setState(null); setDone(null); }} />;
  return <div className="card p-8 max-w-xl mx-auto text-center">
    <p className="text-sm text-slate-500">Слово {k + 1} из {words.length} · Очки: {score}</p>
    <div className="text-7xl mt-4" aria-hidden="true">{cur.e}</div>
    <p className="text-slate-500 mt-2">Собери слово из букв</p>
    <div className={`mt-4 min-h-[64px] flex justify-center gap-2 flex-wrap rounded-xl p-2 ${state === "ok" ? "bg-emerald-50" : state === "bad" ? "bg-amber-50" : ""}`} aria-live="polite">
      {built.map((i, n) => <button key={n} onClick={() => { setBuilt(built.filter((_, x) => x !== n)); setState(null); }} className="w-12 h-12 rounded-xl bg-brand-600 text-white text-2xl font-black uppercase">{cur.m[i].ch}</button>)}
      {!built.length && <span className="text-slate-300 self-center">нажимай на буквы ниже</span>}
    </div>
    <div className="mt-4 flex justify-center gap-2 flex-wrap">{cur.m.map((x, i) => <button key={i} disabled={built.includes(i)} onClick={() => { setBuilt([...built, i]); setState(null); }} className="w-12 h-12 rounded-xl border-2 border-brand-200 text-2xl font-black uppercase disabled:opacity-20 hover:bg-brand-50">{x.ch}</button>)}</div>
    {hint && <p className="mt-3 text-brand-700">Подсказка: слово начинается на «{cur.w[0].toUpperCase()}» и состоит из {cur.w.length} букв.</p>}
    {state === "bad" && <p className="mt-3 text-amber-700">Почти! Попробуй переставить буквы.</p>}
    <div className="flex gap-2 justify-center mt-5 flex-wrap"><Btn onClick={check} disabled={built.length !== cur.w.length}>Проверить</Btn><Btn tone="ghost" onClick={() => setHint(true)} disabled={hint}>Подсказка</Btn><Btn tone="ghost" onClick={() => nextWord(score)}>Пропустить</Btn></div>
  </div>;
}
