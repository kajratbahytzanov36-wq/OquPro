"use client";
import Link from "next/link";
import { Volume2 } from "lucide-react";
import { speak, canSpeak } from "@/lib/speak";
import { useApp, roleNames } from "@/lib/store";
import { photo } from "@/lib/photos";

export function PageTitle({ eyebrow, title, description, action, photo: img, alt = "" }) {
  if (img) return <div className="card overflow-hidden mb-7 grid md:grid-cols-[1.15fr_1fr]">
    <div className="relative h-44 md:h-auto md:min-h-[230px] md:order-2"><img src={photo(img)} alt={alt} className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-white/70 via-transparent to-transparent md:from-white md:via-white/0" /></div>
    <div className="p-6 md:p-8 flex flex-col justify-center gap-4 md:order-1">{eyebrow && <div className="text-xs uppercase tracking-widest text-brand-600 font-extrabold">{eyebrow}</div>}<h1 className="text-3xl md:text-4xl font-black -mt-2">{title}</h1>{description && <p className="text-slate-500 max-w-2xl">{description}</p>}{action && <div>{action}</div>}</div>
  </div>;
  return <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7"><div>{eyebrow && <div className="text-xs uppercase tracking-widest text-brand-600 font-extrabold mb-2">{eyebrow}</div>}<h1 className="text-3xl md:text-4xl font-black">{title}</h1>{description && <p className="text-slate-500 mt-2 max-w-2xl">{description}</p>}</div>{action}</div>;
}
export function SectionTitle({ title, subtitle, action }) {
  return <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="text-xl font-black">{title}</h2>{subtitle && <p className="text-slate-500 text-sm mt-1">{subtitle}</p>}</div>{action}</div>;
}
export function Stat({ icon, label, value, tone = "blue" }) {
  const tones = { blue: "bg-blue-50 text-blue-600", yellow: "bg-amber-50 text-amber-600", purple: "bg-purple-50 text-purple-600", mint: "bg-emerald-50 text-emerald-600" };
  return <div className="card p-4 flex items-center gap-3"><div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tones[tone]}`}>{icon}</div><div><div className="text-xs text-slate-500">{label}</div><div className="text-xl font-black">{value}</div></div></div>;
}
export function EmptyCard({ emoji = "🌱", title, children }) {
  return <div className="card p-8 text-center"><div className="text-5xl">{emoji}</div><h3 className="font-black text-xl mt-3">{title}</h3><div className="text-slate-500 mt-2">{children}</div></div>;
}
export function Pill({ children, tone = "brand" }) {
  const t = { brand: "bg-brand-50 text-brand-700", green: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-800", slate: "bg-slate-100 text-slate-600" }[tone];
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${t}`}>{children}</span>;
}
export function Bar({ value, tone = "from-brand-500 to-mint", label }) {
  return <div className="h-3 rounded-full bg-slate-100 overflow-hidden" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label}><div className={`h-full rounded-full bg-gradient-to-r ${tone}`} style={{ width: Math.max(0, Math.min(100, value)) + "%" }} /></div>;
}
export function Stars({ n = 0, of = 3 }) {
  return <span aria-label={`${n} из ${of} звёзд`}>{Array.from({ length: of }, (_, i) => <span key={i} className={i < n ? "" : "opacity-20 grayscale"}>⭐</span>)}</span>;
}
export function SpeakButton({ text, className = "", label = "Озвучить" }) {
  return <button type="button" onClick={e => { if (!speak(text)) e.currentTarget.title = "Озвучивание не поддерживается этим браузером"; }} className={`inline-flex items-center gap-2 rounded-xl bg-brand-50 text-brand-700 px-3 py-2 text-sm font-bold hover:bg-brand-100 ${className}`} aria-label={`${label}: ${String(text).slice(0, 60)}`}><Volume2 size={16} />{label}</button>;
}
export function Btn({ children, tone = "primary", className = "", ...p }) {
  const t = { primary: "bg-brand-600 text-white hover:bg-brand-700", soft: "bg-brand-50 text-brand-700 hover:bg-brand-100", ghost: "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50", danger: "bg-rose-50 text-rose-700 hover:bg-rose-100", mint: "bg-mint text-white hover:opacity-90" }[tone];
  return <button {...p} className={`rounded-xl px-4 py-2.5 font-bold disabled:opacity-40 disabled:cursor-not-allowed transition ${t} ${className}`}>{children}</button>;
}
export function Photo({ name, alt = "", className = "" }) { return <img src={photo(name)} alt={alt} loading="lazy" className={`w-full object-cover ${className}`} />; }
export function Loading() { return <div className="card p-8 text-center text-slate-400">Загрузка…</div>; }

// Кабинеты взрослых открываются только в соответствующей роли (и с PIN, если он задан)
export function RoleGate({ role, children }) {
  const { state, ready } = useApp();
  if (!ready) return <Loading />;
  if (state.role === role) return children;
  return <div className="card p-8 max-w-xl mx-auto text-center"><div className="text-5xl">🔐</div><h2 className="font-black text-xl mt-3">Этот кабинет — для роли «{roleNames[role]}»</h2><p className="text-slate-500 mt-2">Сейчас выбрана роль «{roleNames[state.role]}». Сменить роль можно на странице «Профили и вход»{state.pin ? " — потребуется PIN взрослого" : ""}.</p><Link href={`/profiles?role=${role}`} className="inline-block mt-5 rounded-xl bg-brand-600 text-white px-5 py-3 font-bold">Войти как {roleNames[role].toLowerCase()}</Link></div>;
}
export const fmtDate = t => new Date(t).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
export const fmtDateTime = t => new Date(t).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
