"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp, avatars, roleNames } from "@/lib/store";
import { PageTitle, Btn, SectionTitle, Pill, Loading } from "@/components/UI";
import { stats } from "@/lib/achievements";
const roleInfo = { student: ["🎒", "Учится, играет, рисует"], teacher: ["👩‍🏫", "Видит класс, выдаёт задания"], parent: ["👨‍👩‍👧", "Следит за успехами ребёнка"], specialist: ["🧩", "Цели, наблюдения, адаптация"] };
const home = { student: "/student", teacher: "/teacher", parent: "/parent", specialist: "/specialist" };
function Inner() {
  const { state, profile, setRole, switchProfile, addProfile, removeProfile, ready } = useApp();
  const want = useSearchParams().get("role");
  const router = useRouter();
  const [target, setTarget] = useState(null);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [name, setName] = useState(""); const [grade, setGrade] = useState(profile.grade); const [av, setAv] = useState(avatars[1]);
  const [del, setDel] = useState(null);
  if (!ready) return <Loading />;
  function chooseRole(r) {
    setErr("");
    if (r === state.role) return router.push(home[r]);
    if (r !== "student" && state.pin) { setTarget(r); setPin(""); return; }
    setRole(r); router.push(home[r]);
  }
  function confirmPin(e) { e.preventDefault(); if (pin === state.pin) { setRole(target); const r = target; setTarget(null); router.push(home[r]); } else setErr("Неверный PIN"); }
  return <><PageTitle photo="kids-group" alt="Дети" eyebrow="Вход" title="Профили и роли" description="Выберите, кто сейчас пользуется платформой. Профили и прогресс хранятся только в этом браузере — без регистрации и без передачи данных в интернет." />
    <SectionTitle title="Кто вы?" subtitle={state.pin ? "Для ролей взрослых нужен PIN (задаётся в Настройках)." : "Совет: задайте PIN взрослого в Настройках, чтобы ребёнок не открывал кабинеты взрослых."} />
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{Object.keys(roleNames).map(r => <button key={r} onClick={() => chooseRole(r)} className={`card p-5 text-left transition hover:-translate-y-1 ${state.role === r ? "ring-2 ring-brand-500 bg-brand-50" : want === r ? "ring-2 ring-amber-400" : ""}`}>
      <div className="text-4xl">{roleInfo[r][0]}</div><div className="font-black text-lg mt-3">{roleNames[r]}</div><p className="text-sm text-slate-500">{roleInfo[r][1]}</p>{state.role === r && <span className="text-brand-700 text-sm font-bold mt-2 block">✓ Текущая роль</span>}</button>)}</div>
    {target && <form onSubmit={confirmPin} className="card p-5 mt-4 max-w-md flex flex-col gap-3"><b>Введите PIN взрослого для роли «{roleNames[target]}»</b><input type="password" inputMode="numeric" autoFocus value={pin} onChange={e => setPin(e.target.value)} className="border rounded-xl p-3" aria-label="PIN" />{err && <p className="text-rose-600 text-sm">{err}</p>}<div className="flex gap-2"><Btn type="submit">Войти</Btn><Btn type="button" tone="ghost" onClick={() => setTarget(null)}>Отмена</Btn></div></form>}

    <section className="mt-8"><SectionTitle title="Профили учеников" subtitle="У каждого ребёнка свой прогресс, портфолио и настройки доступности." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{state.profiles.map(p => { const s = stats(state.progress[p.id]); return <div key={p.id} className={`card p-5 ${p.id === profile.id ? "ring-2 ring-brand-500" : ""}`}>
        <div className="flex items-center gap-3"><span className="text-4xl">{p.avatar}</span><div className="flex-1"><b className="text-lg">{p.name}</b><div className="text-sm text-slate-500">{p.grade} класс · уроков: {s.done} · ⭐ {s.stars}</div></div>{p.id === profile.id && <Pill tone="green">Активен</Pill>}</div>
        <div className="flex gap-2 mt-4">{p.id !== profile.id && <Btn tone="soft" onClick={() => switchProfile(p.id)}>Выбрать</Btn>}
          {state.profiles.length > 1 && (del === p.id ? <><Btn tone="danger" onClick={() => { removeProfile(p.id); setDel(null); }}>Да, удалить</Btn><Btn tone="ghost" onClick={() => setDel(null)}>Нет</Btn></> : <Btn tone="ghost" onClick={() => setDel(p.id)}>Удалить</Btn>)}</div>
      </div>; })}
        <form className="card p-5 border-dashed" onSubmit={e => { e.preventDefault(); if (!name.trim()) return; const id = addProfile(name.trim(), grade, av); switchProfile(id); setName(""); }}>
          <b>＋ Новый ученик</b>
          <input value={name} onChange={e => setName(e.target.value)} maxLength={24} placeholder="Имя" className="w-full border rounded-xl p-2.5 mt-3" aria-label="Имя ученика" />
          <select value={grade} onChange={e => setGrade(+e.target.value)} className="w-full border rounded-xl p-2.5 mt-2 bg-white" aria-label="Класс">{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} класс</option>)}</select>
          <div className="flex flex-wrap gap-1 mt-2" role="radiogroup" aria-label="Аватар">{avatars.map(a => <button type="button" key={a} role="radio" aria-checked={av === a} onClick={() => setAv(a)} className={`w-9 h-9 rounded-lg text-xl ${av === a ? "bg-brand-100 ring-2 ring-brand-500" : "bg-slate-50"}`}>{a}</button>)}</div>
          <Btn className="mt-3 w-full" disabled={!name.trim()}>Создать профиль</Btn>
        </form>
      </div></section></>;
}
export default function Profiles() { return <Suspense fallback={<Loading />}><Inner /></Suspense>; }
