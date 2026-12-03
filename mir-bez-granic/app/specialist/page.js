"use client";
import { useState } from "react";
import { PageTitle, RoleGate, SectionTitle, Btn, fmtDateTime } from "@/components/UI";
import { ChildReport } from "@/components/ChildReport";
import ChildPicker, { Messages, useChild } from "@/components/ChildPicker";
import { useApp } from "@/lib/store";
const modes = [["large", "Крупный текст"], ["contrast", "Высокая контрастность"], ["calm", "Спокойный режим"], ["dyslexia", "Удобное чтение"], ["audio", "Озвучивание заданий"]];
const goalIdeas = ["Выполнять задание до конца без подсказки взрослого", "Читать вслух 5 минут каждый день", "Просить помощи словами, когда трудно", "Делать перерыв, когда устал", "Пройти 3 урока математики за неделю"];
function Specialist() {
  const { state, profile, addGoal, toggleGoal, removeGoal, addNote, removeNote, setA11y } = useApp();
  const [id, setId] = useState(profile.id);
  const child = useChild(id);
  const pr = state.progress[child.id];
  const [goal, setGoal] = useState(""); const [note, setNote] = useState("");
  return <><PageTitle photo="grade3" alt="Взрослый помогает ребёнку" eyebrow="Сопровождение и поддержка" title="Кабинет специалиста" description="Индивидуальные цели, наблюдения и адаптация среды для каждого ребёнка." />
    <ChildPicker value={child.id} onChange={setId} />
    <div className="grid lg:grid-cols-2 gap-5 mt-5">
      <div className="card p-6"><SectionTitle title="🎯 Индивидуальные цели" subtitle="Небольшие достижимые шаги. Ребёнок видит их в своём кабинете." />
        <ul className="space-y-2">{pr.goals.map(g => <li key={g.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50"><input type="checkbox" checked={g.done} onChange={() => toggleGoal(child.id, g.id)} className="w-5 h-5" aria-label={`Цель достигнута: ${g.text}`} /><span className={`flex-1 ${g.done ? "line-through text-slate-400" : ""}`}>{g.text}</span><button onClick={() => removeGoal(child.id, g.id)} className="text-xs text-rose-600 font-bold">✕</button></li>)}</ul>
        <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); if (goal.trim()) { addGoal(child.id, goal.trim()); setGoal(""); } }}><input value={goal} onChange={e => setGoal(e.target.value)} maxLength={140} placeholder="Новая цель" className="flex-1 border rounded-xl px-3 py-2" aria-label="Новая цель" /><Btn>Добавить</Btn></form>
        <div className="flex flex-wrap gap-1 mt-2">{goalIdeas.map(g => <button key={g} onClick={() => addGoal(child.id, g)} className="text-xs rounded-full bg-brand-50 text-brand-700 px-2.5 py-1">+ {g}</button>)}</div>
      </div>
      <div className="card p-6"><SectionTitle title="🧩 Адаптация среды" subtitle={`Режимы доступности для профиля «${child.name}». Применяются, когда ребёнок работает в своём профиле.`} />
        {modes.map(([k, t]) => <label key={k} className="flex justify-between items-center py-2.5 border-b last:border-0"><span className="font-bold text-sm">{t}</span><input type="checkbox" checked={!!child.a11y[k]} onChange={e => setA11y({ [k]: e.target.checked }, child.id)} className="w-5 h-5" /></label>)}
      </div>
      <div className="card p-6"><SectionTitle title="📝 Наблюдения" subtitle="Записи по согласованным критериям. Видны только в этом кабинете." />
        <form onSubmit={e => { e.preventDefault(); if (note.trim()) { addNote(child.id, note.trim()); setNote(""); } }}><textarea value={note} onChange={e => setNote(e.target.value)} rows={3} maxLength={1000} className="w-full border rounded-xl p-3" placeholder="Что наблюдали сегодня…" aria-label="Текст наблюдения" /><Btn className="mt-2">Сохранить запись</Btn></form>
        <ul className="mt-4 space-y-2 max-h-72 overflow-y-auto">{pr.notes.map(n => <li key={n.id} className="p-3 rounded-xl bg-slate-50 text-sm"><div className="flex justify-between text-xs text-slate-400"><span>{fmtDateTime(n.date)}</span><button onClick={() => removeNote(child.id, n.id)} className="text-rose-600 font-bold">Удалить</button></div><p className="mt-1 whitespace-pre-line">{n.text}</p></li>)}</ul>
      </div>
      <div className="card p-6"><h3 className="font-black mb-3">🤝 Взаимодействие с педагогом и семьёй</h3><Messages childId={child.id} me="specialist" /></div>
    </div>
    <div className="rounded-2xl bg-amber-50 text-amber-900 p-4 mt-5 text-sm">Сведения о ребёнке хранятся только на этом устройстве. При работе в школе используйте их с согласия законных представителей и по правилам защиты персональных данных.</div>
    <div className="mt-5"><ChildReport progress={pr} /></div></>;
}
export default function Page() { return <RoleGate role="specialist"><Specialist /></RoleGate>; }
