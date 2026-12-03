"use client";
import { Btn } from "@/components/UI";
export const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export function GameEnd({ title, text, onAgain, best }) {
  return <div className="card p-8 text-center pop max-w-xl mx-auto">
    <div className="text-6xl">🏁</div><h2 className="text-2xl font-black mt-3">{title}</h2><p className="text-slate-600 mt-2">{text}</p>
    {best != null && <p className="text-sm text-slate-500 mt-1">Твой рекорд: <b>{best}</b></p>}
    <Btn className="mt-6" onClick={onAgain}>Сыграть ещё раз</Btn>
  </div>;
}
