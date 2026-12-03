"use client";
import { useState } from "react";
import { shuffle, GameEnd } from "./common";
const emo = { joy: "😊 Радость", sad: "😢 Грусть", fear: "😨 Страх", anger: "😠 Злость", surprise: "😲 Удивление", proud: "🥰 Гордость" };
const sits = [
  ["Мише подарили щенка, о котором он давно мечтал.", "joy", "Порадоваться вместе с ним"],
  ["У Айгерим сломалась любимая игрушка.", "sad", "Утешить и предложить починить вместе"],
  ["Даня потерялся в большом магазине.", "fear", "Подойти к продавцу или охраннику и попросить помощи"],
  ["Кто-то без спроса забрал у Лизы карандаши.", "anger", "Спокойно сказать: «Мне неприятно, верни, пожалуйста»"],
  ["Тимур открыл коробку, а оттуда выпрыгнул котёнок!", "surprise", "Аккуратно взять котёнка и показать взрослым"],
  ["Соня сама прочитала первую книгу.", "proud", "Похвалить Соню"],
  ["Друг уехал в другой город.", "sad", "Написать другу письмо или позвонить"],
  ["Ночью за окном громко гремит гром.", "fear", "Позвать взрослого и обняться"],
  ["Арман выиграл в шахматном турнире.", "proud", "Поздравить Армана"],
  ["Брат случайно сломал башню, которую ты строил.", "anger", "Сделать глубокий вдох и построить новую вместе"],
];
export default function Emotions({ onFinish, best }) {
  const make = () => shuffle(sits).slice(0, 6).map(s => ({ s, opts: shuffle([s[1], ...shuffle(Object.keys(emo).filter(x => x !== s[1])).slice(0, 2)]) }));
  const [list, setList] = useState(make);
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);
  const [ans, setAns] = useState(null);
  const [done, setDone] = useState(null);
  const cur = list[i];
  function next() { if (i + 1 < list.length) { setI(i + 1); setAns(null); } else { const sc = Math.round(ok / list.length * 100); setDone(sc); onFinish(sc); } }
  if (done != null) return <GameEnd title="Ты отлично понимаешь чувства! 💛" text={`Верно: ${ok} из ${list.length}. Все чувства нормальны — важно понимать их и бережно к ним относиться.`} best={best} onAgain={() => { setList(make()); setI(0); setOk(0); setAns(null); setDone(null); }} />;
  return <div className="card p-8 max-w-xl mx-auto text-center">
    <p className="text-sm text-slate-500">Ситуация {i + 1} из {list.length}</p>
    <p className="text-xl font-bold mt-4">{cur.s[0]}</p>
    <p className="text-slate-500 mt-2">Что чувствует герой?</p>
    <div className="grid gap-3 mt-5">{cur.opts.map(o => <button key={o} disabled={!!ans} onClick={() => { setAns(o); if (o === cur.s[1]) setOk(ok + 1); }} className={`rounded-xl border-2 p-4 text-lg font-bold ${ans && o === cur.s[1] ? "border-emerald-400 bg-emerald-50" : ans === o ? "border-amber-400 bg-amber-50" : "border-slate-100 hover:border-brand-200"}`}>{emo[o]}</button>)}</div>
    {ans && <div className="mt-5 rounded-xl bg-brand-50 p-4 text-brand-800 text-left" aria-live="polite">{ans === cur.s[1] ? "Верно! " : `Скорее всего, это ${emo[cur.s[1]].slice(3).toLowerCase()}. `}<b>Что можно сделать:</b> {cur.s[2]}.</div>}
    {ans && <button onClick={next} className="mt-4 rounded-xl bg-brand-600 text-white px-5 py-3 font-bold">Дальше →</button>}
  </div>;
}
