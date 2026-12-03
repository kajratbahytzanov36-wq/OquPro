"use client";
import { useEffect, useRef, useState } from "react";
import { rnd, GameEnd } from "./common";
import { Btn } from "@/components/UI";
function task(g) {
  const max = [10, 50, 100, 1000][g - 1] || 50;
  const ops = g === 1 ? ["+", "−"] : g === 2 ? ["+", "−", "×"] : ["+", "−", "×", ":"];
  const op = ops[rnd(0, ops.length - 1)];
  if (op === "+") { const a = rnd(1, max / 2), b = rnd(1, max / 2); return [`${a} + ${b}`, a + b]; }
  if (op === "−") { const a = rnd(2, max), b = rnd(1, a); return [`${a} − ${b}`, a - b]; }
  const top = g === 2 ? 5 : 10; const a = rnd(2, top), b = rnd(2, top);
  return op === "×" ? [`${a} × ${b}`, a * b] : [`${a * b} : ${a}`, b];
}
export default function MathQuest({ grade, onFinish, best, calm }) {
  const [mode, setMode] = useState(null); // "time" | "calm"
  const [t, setT] = useState(() => task(grade));
  const [val, setVal] = useState("");
  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);
  const [left, setLeft] = useState(60);
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(null);
  const inp = useRef(null);
  useEffect(() => { if (mode !== "time" || done != null) return; if (left <= 0) { setDone(score); onFinish(score); return; } const id = setTimeout(() => setLeft(l => l - 1), 1000); return () => clearTimeout(id); }, [mode, left, done, score, onFinish]);
  useEffect(() => { inp.current?.focus(); }, [t, mode]);
  function submit(e) {
    e.preventDefault(); if (val === "") return;
    const ok = +val === t[1]; const ns = score + (ok ? 1 : 0);
    setFb(ok ? "✅ Верно!" : `Ответ: ${t[1]}`); setScore(ns); setVal(""); setT(task(grade));
    const nc = count + 1; setCount(nc);
    if (mode === "calm" && nc >= 10) { setDone(ns); onFinish(ns); }
  }
  const restart = () => { setMode(null); setScore(0); setCount(0); setLeft(60); setFb(null); setDone(null); setT(task(grade)); };
  if (done != null) return <GameEnd title="Квест завершён!" text={`Верных ответов: ${done}${mode === "calm" ? " из 10" : " за 60 секунд"}.`} best={best} onAgain={restart} />;
  if (!mode) return <div className="card p-8 text-center max-w-xl mx-auto"><div className="text-6xl">🗺️</div><h2 className="text-2xl font-black mt-3">Выбери режим</h2><p className="text-slate-500 mt-2">Примеры для {grade} класса.</p><div className="flex gap-3 justify-center mt-6 flex-wrap"><Btn onClick={() => setMode("time")} disabled={calm}>⏱ На время (60 сек)</Btn><Btn tone="soft" onClick={() => setMode("calm")}>🧘 Спокойно: 10 примеров</Btn></div>{calm && <p className="text-xs text-slate-400 mt-3">Включён спокойный режим — игра без таймера.</p>}</div>;
  return <div className="card p-8 max-w-xl mx-auto text-center">
    <div className="flex justify-between text-sm font-bold text-slate-500"><span>Очки: {score}</span><span>{mode === "time" ? `⏱ ${left} сек` : `Пример ${count + 1} из 10`}</span></div>
    <form onSubmit={submit} className="mt-6"><label htmlFor="ans" className="text-4xl md:text-5xl font-black block">{t[0]} = ?</label>
      <input id="ans" ref={inp} inputMode="numeric" pattern="[0-9]*" value={val} onChange={e => setVal(e.target.value.replace(/\D/g, ""))} className="mt-6 w-40 text-center text-3xl font-black border-2 border-brand-200 rounded-xl p-3" autoComplete="off" />
      <div><Btn className="mt-4" type="submit">Ответить</Btn></div></form>
    <p className="mt-4 h-6 font-bold" aria-live="polite">{fb}</p>
  </div>;
}
