"use client";
import { useEffect, useState } from "react";
import { shuffle, GameEnd } from "./common";
const pool = ["🐶", "🐱", "🦊", "🐼", "🐸", "🦁", "🐵", "🐧", "🐢", "🦋", "🐝", "🐙"];
export default function Memory({ grade, onFinish, best }) {
  const pairs = grade <= 1 ? 4 : grade === 2 ? 6 : 8;
  const make = () => shuffle(shuffle(pool).slice(0, pairs).flatMap(e => [e, e])).map((e, i) => ({ id: i, e }));
  const [cards, setCards] = useState(make);
  const [open, setOpen] = useState([]);
  const [found, setFound] = useState([]);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(null);
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    const t = setTimeout(() => { if (cards[a].e === cards[b].e) setFound(f => [...f, cards[a].e]); setOpen([]); }, cards[a].e === cards[b].e ? 300 : 900);
    return () => clearTimeout(t);
  }, [open, cards]);
  useEffect(() => { if (found.length === pairs && !done) { const score = Math.max(10, 100 - (moves - pairs) * 5); setDone(score); onFinish(score); } }, [found, pairs, moves, done, onFinish]);
  const flip = i => { if (open.length === 2 || open.includes(i) || found.includes(cards[i].e)) return; if (open.length === 1) setMoves(m => m + 1); setOpen(o => [...o, i]); };
  if (done != null) return <GameEnd title="Все пары найдены! 🎉" text={`Ходов: ${moves}. Очки: ${done} из 100.`} best={best} onAgain={() => { setCards(make()); setOpen([]); setFound([]); setMoves(0); setDone(null); }} />;
  return <div className="max-w-xl mx-auto">
    <p className="text-center text-slate-500 mb-4">Открывай по две карточки и находи одинаковые. Ходов: <b>{moves}</b> · Найдено пар: <b>{found.length} из {pairs}</b></p>
    <div className={`grid ${pairs > 6 ? "grid-cols-4" : pairs > 4 ? "grid-cols-4" : "grid-cols-4"} gap-3`}>
      {cards.map((c, i) => { const shown = open.includes(i) || found.includes(c.e); return <button key={c.id} onClick={() => flip(i)} aria-label={shown ? c.e : `Закрытая карточка ${i + 1}`} className={`aspect-square rounded-2xl text-4xl md:text-5xl grid place-items-center border-2 transition ${found.includes(c.e) ? "bg-emerald-50 border-emerald-300" : shown ? "bg-white border-brand-300" : "bg-brand-600 border-brand-600 text-white hover:bg-brand-700"}`}>{shown ? c.e : "?"}</button>; })}
    </div>
  </div>;
}
