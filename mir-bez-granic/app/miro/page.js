"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageTitle, SpeakButton } from "@/components/UI";
import { useApp } from "@/lib/store";
import { miroReply } from "@/lib/miro";
import { speak } from "@/lib/speak";
const chips = ["Сколько будет 8 + 7?", "Что такое периметр?", "Сколько слогов в слове машина?", "Что мне учить?", "Загадай загадку", "Мне трудно", "Расскажи интересный факт", "6 умножить на 4"];
export default function Miro() {
  const { profile, progress, miroAsked } = useApp();
  const [q, setQ] = useState("");
  const [messages, setMessages] = useState([{ from: "miro", text: "Привет! Я МИРО 🤖 Давай учиться вместе. Спроси меня про пример, правило или тему урока — или нажми на подсказку ниже." }]);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages]);
  function send(text) {
    const value = (text ?? q).trim(); if (!value) return;
    const r = miroReply(value, { name: profile.name, grade: profile.grade, progress });
    setMessages(m => [...m, { from: "you", text: value }, { from: "miro", ...r }]);
    setQ(""); miroAsked();
    if (profile.a11y?.audio) speak(r.text);
  }
  return <><PageTitle photo="digital" alt="Ребёнок учится за компьютером" eyebrow="Цифровой помощник" title="МИРО — твой помощник" description="МИРО работает прямо в браузере и ничего не отправляет в интернет: решает примеры с объяснением, рассказывает о темах уроков, подсказывает, что учить дальше, и поддерживает." />
    <div className="card max-w-3xl mx-auto overflow-hidden">
      <div className="bg-gradient-to-r from-brand-600 to-lilac text-white p-5 flex items-center gap-3"><div className="text-4xl">🤖</div><div><b className="text-lg">МИРО</b><div className="text-xs text-white/80">Дружелюбный учебный помощник</div></div><span className="ml-auto rounded-full bg-white/20 px-3 py-1 text-xs">Офлайн-режим</span></div>
      <div className="p-5 h-[440px] overflow-y-auto space-y-3 bg-slate-50" aria-live="polite">
        {messages.map((m, i) => <div key={i} className={`flex ${m.from === "you" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[85%] rounded-2xl px-4 py-3 whitespace-pre-line ${m.from === "you" ? "bg-brand-600 text-white" : "bg-white border border-slate-100"}`}>
            {m.text}
            {m.from === "miro" && <div className="flex flex-wrap gap-2 mt-2 items-center">{m.link && <Link href={m.link.href} className="text-sm font-bold text-brand-600">{m.link.label} →</Link>}<SpeakButton text={m.text} label="" className="!px-2 !py-1" /></div>}
          </div></div>)}
        <div ref={end} />
      </div>
      <div className="px-4 pt-3 flex gap-2 flex-wrap">{chips.map(c => <button key={c} onClick={() => send(c)} className="text-xs rounded-full bg-brand-50 text-brand-700 px-3 py-1.5 font-bold hover:bg-brand-100">{c}</button>)}</div>
      <form className="p-4 flex gap-2" onSubmit={e => { e.preventDefault(); send(); }}>
        <label htmlFor="miro-q" className="sr-only">Твой вопрос</label>
        <input id="miro-q" value={q} onChange={e => setQ(e.target.value)} className="flex-1 border border-slate-200 rounded-xl px-4 py-3" placeholder="Напиши вопрос…" maxLength={300} autoComplete="off" />
        <button className="bg-brand-600 text-white rounded-xl px-5 font-bold disabled:opacity-40" disabled={!q.trim()}>Отправить</button>
      </form>
    </div>
    <p className="text-xs text-slate-400 text-center mt-4 max-w-2xl mx-auto">МИРО — не нейросеть, а помощник на правилах и базе знаний платформы. Если он не знает ответа, он честно об этом скажет. Важные вопросы обсуждай со взрослыми.</p></>;
}
