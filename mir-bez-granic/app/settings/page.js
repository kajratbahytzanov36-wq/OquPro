"use client";
import { useRef, useState } from "react";
import { useApp, avatars } from "@/lib/store";
import { PageTitle, Btn } from "@/components/UI";
export default function Settings() {
  const { state, profile, setProfile, setPin, resetProgress, resetAll, importState } = useApp();
  const [pin, setP] = useState(""); const [msg, setMsg] = useState(""); const [confirm, setConfirm] = useState(null);
  const file = useRef(null);
  const flash = t => { setMsg(t); setTimeout(() => setMsg(""), 3500); };
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `mir-bez-granic-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href);
  }
  function importData(e) {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { try { flash(importState(JSON.parse(r.result)) ? "✓ Данные загружены" : "Файл не подходит"); } catch { flash("Не удалось прочитать файл"); } }; r.readAsText(f); e.target.value = "";
  }
  return <><PageTitle eyebrow="Персонализация" title="Настройки платформы" description="Профиль, безопасность и управление данными. Всё сохраняется автоматически." />
    <div className="grid lg:grid-cols-2 gap-5 max-w-5xl">
      <div className="card p-6 space-y-5">
        <h2 className="font-black text-xl">Профиль ученика</h2>
        <label className="block"><span className="font-bold text-sm">Имя</span><input value={profile.name} maxLength={24} onChange={e => setProfile({ name: e.target.value || "Ученик" })} className="block w-full border rounded-xl p-3 mt-2" /></label>
        <div><span className="font-bold text-sm">Аватар</span><div className="flex flex-wrap gap-1 mt-2">{avatars.map(a => <button key={a} onClick={() => setProfile({ avatar: a })} aria-pressed={profile.avatar === a} className={`w-10 h-10 rounded-lg text-2xl ${profile.avatar === a ? "bg-brand-100 ring-2 ring-brand-500" : "bg-slate-50"}`}>{a}</button>)}</div></div>
        <label className="block"><span className="font-bold text-sm">Класс</span><select value={profile.grade} onChange={e => setProfile({ grade: +e.target.value })} className="block w-full border rounded-xl p-3 mt-2 bg-white">{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} класс</option>)}</select></label>
        <label className="block"><span className="font-bold text-sm">Цель недели: уроков</span><input type="number" min={1} max={30} value={profile.weeklyGoal} onChange={e => setProfile({ weeklyGoal: Math.max(1, Math.min(30, +e.target.value || 1)) })} className="block w-32 border rounded-xl p-3 mt-2" /></label>
        <label className="block"><span className="font-bold text-sm">Язык интерфейса</span><select disabled className="block w-full border rounded-xl p-3 mt-2 bg-slate-50"><option>Русский</option></select></label>
      </div>
      <div className="space-y-5">
        <div className="card p-6">
          <h2 className="font-black text-xl">🔐 PIN взрослого</h2>
          <p className="text-sm text-slate-500 mt-1">{state.pin ? "PIN задан. Он нужен для входа в кабинеты учителя, родителя и специалиста." : "PIN не задан — любой может открыть кабинеты взрослых."}</p>
          <div className="flex gap-2 mt-3"><input type="password" inputMode="numeric" maxLength={8} value={pin} onChange={e => setP(e.target.value.replace(/\D/g, ""))} placeholder="4–8 цифр" className="border rounded-xl p-2.5 w-36" aria-label="Новый PIN" /><Btn disabled={pin.length < 4} onClick={() => { setPin(pin); setP(""); flash("✓ PIN сохранён"); }}>Сохранить</Btn>{state.pin && <Btn tone="ghost" onClick={() => { setPin(""); flash("PIN удалён"); }}>Убрать</Btn>}</div>
        </div>
        <div className="card p-6">
          <h2 className="font-black text-xl">💾 Данные</h2>
          <p className="text-sm text-slate-500 mt-1">Данные хранятся только в этом браузере. Чтобы перенести их на другое устройство, скачайте файл и загрузите его там.</p>
          <div className="flex gap-2 mt-3 flex-wrap"><Btn tone="soft" onClick={exportData}>Скачать копию</Btn><Btn tone="soft" onClick={() => file.current.click()}>Загрузить из файла</Btn><input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={importData} /></div>
          <div className="flex gap-2 mt-4 flex-wrap">
            {confirm === "p" ? <><Btn tone="danger" onClick={() => { resetProgress(); setConfirm(null); flash("Прогресс профиля сброшен"); }}>Да, сбросить прогресс «{profile.name}»</Btn><Btn tone="ghost" onClick={() => setConfirm(null)}>Отмена</Btn></> : <Btn tone="ghost" onClick={() => setConfirm("p")}>Сбросить прогресс профиля</Btn>}
            {confirm === "a" ? <><Btn tone="danger" onClick={() => { resetAll(); setConfirm(null); flash("Все данные удалены"); }}>Да, удалить всё</Btn><Btn tone="ghost" onClick={() => setConfirm(null)}>Отмена</Btn></> : <Btn tone="danger" onClick={() => setConfirm("a")}>Удалить все данные</Btn>}
          </div>
        </div>
        <p className="text-emerald-700 font-bold h-6" aria-live="polite">{msg}</p>
      </div>
    </div></>;
}
