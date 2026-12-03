"use client";
import { useState } from "react";
import { PageTitle, RoleGate, SectionTitle, Btn, Pill, Stat, fmtDate } from "@/components/UI";
import { ChildReport } from "@/components/ChildReport";
import ChildPicker, { Messages } from "@/components/ChildPicker";
import { useApp } from "@/lib/store";
import { stats } from "@/lib/achievements";
import { allLessonKeys } from "@/lib/content";
import { subjectBySlug, lessonTitle } from "@/lib/data";
import { Users, BookOpen, ClipboardCheck, TrendingUp } from "lucide-react";

function Teacher() {
  const { state, addAssignment, removeAssignment } = useApp();
  const kids = state.profiles;
  const rows = kids.map(p => ({ p, s: stats(state.progress[p.id]), last: (state.progress[p.id].history || []).slice(-1)[0]?.t }));
  const [key, setKey] = useState(allLessonKeys()[0].key);
  const [to, setTo] = useState(kids.map(k => k.id));
  const [note, setNote] = useState("");
  const [view, setView] = useState(kids[0].id);
  const lessonsAll = allLessonKeys();
  const active = rows.filter(r => r.s.done).length;
  const avg = active ? Math.round(rows.filter(r => r.s.done).reduce((a, r) => a + r.s.avg, 0) / active) : 0;
  const pending = state.assignments.reduce((n, a) => n + a.to.filter(id => !((state.progress[id]?.lessons[a.key]?.last || 0) > a.date)).length, 0);

  function csv() {
    const head = ["Ученик", "Класс", "Уроков пройдено", "Средний результат %", "Звёзды", "Минут"];
    const lines = [head, ...rows.map(r => [r.p.name, r.p.grade, r.s.done, r.s.avg, r.s.stars, r.s.minutes])].map(l => l.map(x => `"${String(x).replace(/"/g, '""')}"`).join(";"));
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "otchet-klassa.csv"; a.click(); URL.revokeObjectURL(a.href);
  }

  return <><PageTitle photo="classroom" alt="Учитель в классе" eyebrow="Рабочее пространство педагога" title="Кабинет учителя" description="Прогресс учеников, выдача заданий, связь с родителями и отчёты." action={<div className="flex gap-2 no-print"><Btn tone="ghost" onClick={csv}>⬇ Отчёт CSV</Btn><Btn tone="ghost" onClick={() => window.print()}>🖨 Печать</Btn></div>} />
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4"><Stat icon={<Users />} label="Ученики" value={kids.length} /><Stat icon={<BookOpen />} label="Уроков в библиотеке" value={lessonsAll.length} /><Stat icon={<ClipboardCheck />} label="Заданий не выполнено" value={pending} tone="yellow" /><Stat icon={<TrendingUp />} label="Средний результат" value={active ? avg + "%" : "—"} tone="mint" /></div>

    <div className="card p-6 mt-6 overflow-x-auto"><SectionTitle title="Мой класс" subtitle="Ученики — это профили на странице «Профили и вход»." />
      <table className="w-full text-sm min-w-[640px]"><thead><tr className="text-left text-slate-500 border-b"><th className="py-2">Ученик</th><th>Класс</th><th>Уроков</th><th>Средний %</th><th>⭐</th><th>Режимы доступности</th><th>Последнее занятие</th></tr></thead>
        <tbody>{rows.map(({ p, s, last }) => <tr key={p.id} className="border-b last:border-0"><td className="py-3 font-bold">{p.avatar} {p.name}</td><td>{p.grade}</td><td>{s.done}/{s.total}</td><td>{s.done ? <span className={s.avg < 60 ? "text-amber-700 font-bold" : ""}>{s.avg}%</span> : "—"}</td><td>{s.stars}</td><td className="text-xs">{Object.entries(p.a11y).filter(([, v]) => v).map(([k]) => ({ large: "крупный текст", contrast: "контраст", calm: "спокойный", audio: "озвучка", dyslexia: "удобное чтение" })[k]).join(", ") || "—"}</td><td className="text-slate-500">{last ? fmtDate(last) : "—"}</td></tr>)}</tbody></table>
    </div>

    <div className="grid lg:grid-cols-2 gap-5 mt-6">
      <div className="card p-6"><SectionTitle title="✏️ Выдать задание" />
        <label className="block text-sm font-bold">Урок<select value={key} onChange={e => setKey(e.target.value)} className="block w-full border rounded-xl p-2.5 mt-1 bg-white font-normal">{lessonsAll.map(l => <option key={l.key} value={l.key}>{subjectBySlug[l.slug].name}: {l.title}</option>)}</select></label>
        <div className="text-sm font-bold mt-3">Кому</div><div className="flex flex-wrap gap-2 mt-1">{kids.map(k => <label key={k.id} className="flex items-center gap-1.5 text-sm bg-slate-50 rounded-lg px-2 py-1"><input type="checkbox" checked={to.includes(k.id)} onChange={e => setTo(e.target.checked ? [...to, k.id] : to.filter(x => x !== k.id))} />{k.avatar} {k.name}</label>)}</div>
        <input value={note} onChange={e => setNote(e.target.value)} maxLength={120} placeholder="Комментарий (необязательно)" className="w-full border rounded-xl p-2.5 mt-3" aria-label="Комментарий к заданию" />
        <Btn className="mt-3" disabled={!to.length} onClick={() => { addAssignment(key, to, note.trim()); setNote(""); }}>Выдать задание</Btn>
      </div>
      <div className="card p-6"><SectionTitle title="📋 Выданные задания" />
        {state.assignments.length ? <ul className="space-y-2 max-h-80 overflow-y-auto">{state.assignments.map(a => <li key={a.id} className="p-3 rounded-xl bg-slate-50"><div className="flex justify-between gap-2"><b className="text-sm">{lessonTitle(a.key)}</b><button onClick={() => removeAssignment(a.id)} className="text-xs text-rose-600 font-bold">Удалить</button></div>{a.note && <div className="text-xs text-slate-500">{a.note}</div>}<div className="flex flex-wrap gap-1 mt-2">{a.to.map(id => { const p = kids.find(k => k.id === id); if (!p) return null; const ok = (state.progress[id]?.lessons[a.key]?.last || 0) > a.date; return <Pill key={id} tone={ok ? "green" : "amber"}>{p.name}: {ok ? "выполнено" : "ждёт"}</Pill>; })}</div></li>)}</ul> : <p className="text-sm text-slate-500">Заданий пока нет.</p>}
      </div>
    </div>

    <div className="card p-6 mt-6"><SectionTitle title="🔎 Подробно об ученике" /><ChildPicker value={view} onChange={setView} />
      <div className="card p-5 mt-5 max-w-2xl"><h3 className="font-black mb-3">💬 Связь с родителями</h3><Messages childId={view} me="teacher" /></div>
      <div className="mt-5"><ChildReport progress={state.progress[view] || state.progress[kids[0].id]} /></div>
    </div></>;
}
export default function Page() { return <RoleGate role="teacher"><Teacher /></RoleGate>; }
