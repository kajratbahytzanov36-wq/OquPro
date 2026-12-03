"use client";
import { useApp } from "@/lib/store";
export function useChild(id) {
  const { state } = useApp();
  return state.profiles.find(p => p.id === id) || state.profiles[0];
}
export default function ChildPicker({ value, onChange }) {
  const { state } = useApp();
  return <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label="Выбор ребёнка">{state.profiles.map(p => <button key={p.id} role="radio" aria-checked={value === p.id} onClick={() => onChange(p.id)} className={`rounded-full px-4 py-2 font-bold text-sm border-2 ${value === p.id ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-100 bg-white"}`}>{p.avatar} {p.name} · {p.grade} кл.</button>)}</div>;
}
export function Messages({ childId, me }) {
  const { state, addMessage } = useApp();
  const list = state.messages.filter(m => m.childId === childId);
  const who = { teacher: "👩‍🏫 Учитель", parent: "👨‍👩‍👧 Родитель", specialist: "🧩 Специалист" };
  return <div>
    <div className="max-h-72 overflow-y-auto space-y-2 bg-slate-50 rounded-xl p-3">{list.length ? list.map(m => <div key={m.id} className={`flex ${m.from === me ? "justify-end" : ""}`}><div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.from === me ? "bg-brand-600 text-white" : "bg-white border"}`}><div className="text-[11px] opacity-70">{who[m.from]} · {new Date(m.date).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>{m.text}</div></div>) : <p className="text-sm text-slate-400 text-center py-4">Сообщений пока нет</p>}</div>
    <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); const t = e.target.elements.msg.value.trim(); if (t) { addMessage(me, childId, t); e.target.reset(); } }}>
      <input name="msg" maxLength={500} className="flex-1 border rounded-xl px-3 py-2" placeholder="Написать сообщение…" aria-label="Текст сообщения" /><button className="rounded-xl bg-brand-600 text-white px-4 font-bold">Отправить</button></form>
    <p className="text-[11px] text-slate-400 mt-2">Сообщения видны в кабинетах учителя, родителя и специалиста на этом устройстве.</p>
  </div>;
}
