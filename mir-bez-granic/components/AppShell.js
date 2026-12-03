"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, GraduationCap, BookOpen, Heart, Gamepad2, MessageCircle, UserRound, Users, ChartNoAxesCombined, Settings, Menu, X, Lightbulb, Palette, Accessibility, LogIn } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp, roleNames } from "@/lib/store";
import { achievements } from "@/lib/achievements";

const nav = [
  ["Главная", "/", Home], ["Выбор класса", "/classes", GraduationCap], ["Предметы", "/subjects", BookOpen],
  ["Инклюзивный кабинет", "/inclusion", Heart], ["Игровой центр", "/games", Gamepad2], ["Помощник МИРО", "/miro", MessageCircle],
  ["Кабинет ученика", "/student", UserRound], ["Кабинет учителя", "/teacher", Users], ["Кабинет родителя", "/parent", Heart],
  ["Специалист сопровождения", "/specialist", Accessibility], ["Аналитика", "/analytics", ChartNoAxesCombined],
  ["Мои достижения", "/achievements", Lightbulb], ["Творческая мастерская", "/creative", Palette],
  ["Профили и вход", "/profiles", LogIn], ["Настройки", "/settings", Settings],
];

export function AppShell({ children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { state, ready, profile, progress, works, setProfile, markSeen, storageOk } = useApp();
  const [toast, setToast] = useState(null);

  // Режимы доступности применяются ко всему сайту
  useEffect(() => {
    const el = document.documentElement;
    const a = profile.a11y || {};
    el.classList.toggle("a11y-large", !!a.large);
    el.classList.toggle("a11y-contrast", !!a.contrast);
    el.classList.toggle("a11y-calm", !!a.calm);
    el.classList.toggle("a11y-dyslexia", !!a.dyslexia);
  }, [profile.a11y]);

  // Уведомление о новых достижениях
  useEffect(() => {
    if (!ready) return;
    const fresh = achievements(progress, works).filter(a => a.done && !(progress.seenAch || []).includes(a.id));
    if (fresh.length) { markSeen(fresh.map(a => a.id)); setToast(fresh[0]); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, progress, works]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4500); return () => clearTimeout(t); }, [toast]);

  const active = href => path === href || (href !== "/" && path.startsWith(href + "/")) || (href === "/subjects" && path.startsWith("/lesson")) || (href === "/games" && path.startsWith("/game"));

  return <div className="min-h-screen">
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-white p-2 rounded">Перейти к содержанию</a>
    <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-7 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <button className="md:hidden p-2 rounded-lg bg-slate-100" onClick={() => setOpen(!open)} aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        <Link href="/" className="flex items-center gap-2"><span className="w-10 h-10 rounded-xl bg-brand-600 text-white grid place-items-center text-xl">🌍</span><span className="font-black leading-tight">МИР БЕЗ ГРАНИЦ<small className="block text-[10px] tracking-wider text-slate-400 font-bold">УЧИМСЯ ВМЕСТЕ</small></span></Link>
      </div>
      <div className="flex items-center gap-3">
        <label className="hidden sm:flex items-center gap-2"><span className="text-sm text-slate-500">Класс</span>
          <select aria-label="Выбор класса" className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white" value={profile.grade} onChange={e => setProfile({ grade: +e.target.value })}>
            {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} класс</option>)}
          </select></label>
        <Link href="/profiles" className="flex items-center gap-2 rounded-full hover:bg-slate-50 pr-2" title="Профили и вход">
          <span className="w-9 h-9 rounded-full bg-amber-100 grid place-items-center text-lg">{profile.avatar}</span>
          <span className="hidden md:block text-sm leading-tight"><b>{profile.name}</b><small className="block text-slate-400">{roleNames[state.role]}</small></span>
        </Link>
      </div>
    </header>
    <div className="max-w-[1600px] mx-auto flex">
      {open && <div className="md:hidden fixed inset-0 top-16 bg-black/20 z-20" onClick={() => setOpen(false)} />}
      <aside className={`${open ? "block" : "hidden"} md:block fixed md:sticky top-16 z-30 md:z-10 h-[calc(100vh-4rem)] w-72 bg-white border-r border-slate-100 p-4 overflow-y-auto`}>
        <div className="text-[11px] font-extrabold tracking-widest text-slate-400 px-3 py-3">ОБРАЗОВАТЕЛЬНОЕ ПРОСТРАНСТВО</div>
        <nav className="space-y-1" aria-label="Основное меню">{nav.map(([label, href, Icon]) => <Link onClick={() => setOpen(false)} key={href} href={href} aria-current={active(href) ? "page" : undefined} className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition ${active(href) ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"}`}><Icon size={18} />{label}</Link>)}</nav>
        <div className="mt-6 rounded-2xl bg-gradient-to-br from-brand-50 to-purple-50 p-4"><div className="text-3xl">🤖</div><div className="font-black mt-2">МИРО рядом!</div><p className="text-xs text-slate-500 mt-1">Учись в своём темпе. У тебя всё получится!</p><Link href="/miro" onClick={() => setOpen(false)} className="text-xs font-bold text-brand-600 inline-block mt-3">Спросить помощника →</Link></div>
      </aside>
      <main id="main" className="min-w-0 flex-1 p-4 md:p-7 lg:p-9">
        {!storageOk && <div className="mb-4 rounded-xl bg-amber-50 text-amber-900 p-3 text-sm">Браузер не разрешает сохранять данные — прогресс сохранится только до закрытия вкладки.</div>}
        {children}
        <footer className="text-center text-xs text-slate-400 py-8">© 2026 «МИР БЕЗ ГРАНИЦ» · Данные хранятся только в этом браузере · Фотографии: Unsplash</footer>
      </main>
    </div>
    {toast && <div role="status" className="fixed bottom-5 right-5 z-50 card p-4 flex items-center gap-3 shadow-soft max-w-xs toast-in"><div className="text-4xl">{toast.emoji}</div><div><div className="text-xs font-bold text-emerald-600">Новое достижение!</div><div className="font-black">{toast.title}</div></div></div>}
  </div>;
}
