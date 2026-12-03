"use client";
import { useEffect, useRef, useState } from "react";
import { PageTitle, Btn, SectionTitle, EmptyCard, fmtDate } from "@/components/UI";
import { useApp } from "@/lib/store";
const colors = ["#1f2937", "#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#8b5cf6", "#ec4899", "#92400e", "#ffffff"];
const challenges = ["Нарисуй открытку «Мир, в котором всем есть место» 🌍", "Нарисуй своего любимого зверя в космосе 🚀", "Придумай и нарисуй дом будущего 🏡", "Нарисуй, как выглядит радость 😊", "Нарисуй открытку маме или папе 💐", "Придумай новое животное и дай ему имя 🦄", "Нарисуй свою семью на прогулке 👨‍👩‍👧", "Нарисуй тёплыми цветами солнце, а холодными — море 🌊"];
const W = 640, H = 420;
export default function Creative() {
  const { works, addWork, removeWork, profile } = useApp();
  const cv = useRef(null), drawing = useRef(false), last = useRef(null), hist = useRef([]);
  const [color, setColor] = useState(colors[5]);
  const [size, setSize] = useState(8);
  const [eraser, setEraser] = useState(false);
  const [title, setTitle] = useState("");
  const [idea, setIdea] = useState("");
  const [msg, setMsg] = useState("");
  const [ch, setCh] = useState(challenges[0]);
  const [del, setDel] = useState(null);
  useEffect(() => { const c = cv.current.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); setCh(challenges[Math.floor(Math.random() * challenges.length)]); }, []);
  const pos = e => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const snap = () => { const c = cv.current.getContext("2d"); hist.current.push(c.getImageData(0, 0, W, H)); if (hist.current.length > 15) hist.current.shift(); };
  function down(e) { e.preventDefault(); cv.current.setPointerCapture?.(e.pointerId); snap(); drawing.current = true; last.current = pos(e); move(e); }
  function move(e) {
    if (!drawing.current) return;
    const c = cv.current.getContext("2d"); const p = pos(e);
    c.strokeStyle = eraser ? "#fff" : color; c.lineWidth = eraser ? size * 3 : size; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(...last.current); c.lineTo(...p); c.stroke(); last.current = p;
  }
  const up = () => { drawing.current = false; };
  const undo = () => { const d = hist.current.pop(); if (d) cv.current.getContext("2d").putImageData(d, 0, 0); };
  const clear = () => { snap(); const c = cv.current.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); };
  function saveDrawing() { addWork({ type: "drawing", title: title.trim() || "Мой рисунок", data: cv.current.toDataURL("image/jpeg", 0.8) }); setTitle(""); flash("✓ Рисунок сохранён в портфолио!"); }
  function saveIdea() { addWork({ type: "idea", title: "Идея", text: idea.trim() }); setIdea(""); flash("✓ Идея сохранена в портфолио!"); }
  const flash = t => { setMsg(t); setTimeout(() => setMsg(""), 3000); };
  return <><PageTitle photo="paint" alt="Краски и кисть" eyebrow="Мастерская идей" title="Творческая мастерская" description="Рисуй, придумывай и сохраняй работы в своё портфолио." />
    <div className="card p-5 mb-5 bg-gradient-to-br from-amber-50 to-pink-50 flex flex-col sm:flex-row items-start sm:items-center gap-3"><div className="text-4xl">💡</div><div className="flex-1"><div className="text-xs font-bold text-amber-700 uppercase tracking-widest">Творческий вызов</div><p className="font-bold mt-1">{ch}</p></div><Btn tone="ghost" onClick={() => setCh(challenges[Math.floor(Math.random() * challenges.length)])}>Другой вызов</Btn></div>
    <div className="grid xl:grid-cols-[1fr_340px] gap-5">
      <div className="card p-5">
        <div className="flex flex-wrap gap-2 items-center mb-3" role="toolbar" aria-label="Инструменты рисования">
          {colors.map(c => <button key={c} onClick={() => { setColor(c); setEraser(false); }} aria-label={`Цвет ${c}`} aria-pressed={color === c && !eraser} className={`w-8 h-8 rounded-full border-2 ${color === c && !eraser ? "ring-2 ring-offset-2 ring-brand-500" : ""}`} style={{ background: c, borderColor: c === "#ffffff" ? "#cbd5e1" : c }} />)}
          <label className="flex items-center gap-2 text-sm ml-2">Кисть <input type="range" min="2" max="30" value={size} onChange={e => setSize(+e.target.value)} aria-label="Толщина кисти" /></label>
          <Btn tone={eraser ? "primary" : "ghost"} className="!py-1.5" onClick={() => setEraser(!eraser)}>🧽 Ластик</Btn>
          <Btn tone="ghost" className="!py-1.5" onClick={undo}>↶ Отменить</Btn>
          <Btn tone="ghost" className="!py-1.5" onClick={clear}>🗑 Очистить</Btn>
        </div>
        <canvas ref={cv} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} className="w-full rounded-xl border-2 border-slate-100 bg-white touch-none cursor-crosshair" aria-label="Холст для рисования" />
        <div className="flex gap-2 mt-3 flex-wrap"><input value={title} onChange={e => setTitle(e.target.value)} maxLength={40} placeholder="Название рисунка" className="flex-1 min-w-[160px] border rounded-xl px-3 py-2" aria-label="Название рисунка" /><Btn onClick={saveDrawing}>Сохранить в портфолио</Btn></div>
        <p className="text-emerald-700 text-sm mt-2 h-5" aria-live="polite">{msg}</p>
      </div>
      <div className="card p-5 h-fit">
        <h2 className="font-black text-xl">✍️ Моя идея или история</h2>
        <p className="text-sm text-slate-500 mt-1">Напиши, что хочешь создать, или сочини короткую историю.</p>
        <textarea value={idea} onChange={e => setIdea(e.target.value)} rows={6} maxLength={1000} className="w-full border rounded-xl p-3 mt-3" placeholder="Жил-был…" aria-label="Текст идеи" />
        <Btn className="mt-2 w-full" disabled={!idea.trim()} onClick={saveIdea}>Сохранить идею</Btn>
      </div>
    </div>
    <section className="mt-7"><SectionTitle title={`Портфолио: ${profile.name}`} subtitle={`Сохранено работ: ${works.length} (до 30)`} />
      {!works.length ? <EmptyCard emoji="🖼️" title="Пока пусто">Нарисуй что-нибудь и нажми «Сохранить в портфолио».</EmptyCard> :
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{works.map(w => <div key={w.id} className="card p-3">
          {w.type === "drawing" ? <img src={w.data} alt={w.title} className="w-full rounded-lg border" /> : <div className="rounded-lg bg-amber-50 p-3 text-sm whitespace-pre-line max-h-40 overflow-auto">{w.text}</div>}
          <div className="flex justify-between items-center mt-2"><div><b className="text-sm">{w.title}</b><div className="text-xs text-slate-400">{fmtDate(w.date)}</div></div>
            <div className="flex gap-1">{w.type === "drawing" && <a href={w.data} download={`${w.title}.jpg`} className="text-xs rounded-lg bg-brand-50 text-brand-700 px-2 py-1 font-bold">Скачать</a>}{del === w.id ? <><button onClick={() => { removeWork(w.id); setDel(null); }} className="text-xs rounded-lg bg-rose-600 text-white px-2 py-1 font-bold">Да</button><button onClick={() => setDel(null)} className="text-xs rounded-lg bg-slate-100 px-2 py-1 font-bold">Нет</button></> : <button onClick={() => setDel(w.id)} className="text-xs rounded-lg bg-rose-50 text-rose-700 px-2 py-1 font-bold">Удалить</button>}</div></div>
        </div>)}</div>}
    </section></>;
}
