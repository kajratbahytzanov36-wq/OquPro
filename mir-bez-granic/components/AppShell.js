 "use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {Home,GraduationCap,BookOpen,Heart,Gamepad2,MessageCircle,UserRound,Users,ChartNoAxesCombined,Settings,Menu,X,Lightbulb,Palette,Accessibility} from "lucide-react";
import {useState} from "react";
const nav=[["Главная","/",Home],["Выбор класса","/classes",GraduationCap],["Предметы","/subjects",BookOpen],["Инклюзивный кабинет","/inclusion",Heart],["Игровой центр","/games",Gamepad2],["Помощник МИРО","/miro",MessageCircle],["Кабинет ученика","/student",UserRound],["Кабинет учителя","/teacher",Users],["Кабинет родителя","/parent",Heart],["Специалист сопровождения","/specialist",Accessibility],["Аналитика","/analytics",ChartNoAxesCombined],["Мои достижения","/achievements",Lightbulb],["Творческая мастерская","/creative",Palette],["Настройки","/settings",Settings]];
export function AppShell({children}) {
 const path=usePathname(); const [open,setOpen]=useState(false);
 return <div className="min-h-screen">
  <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-7 sticky top-0 z-40">
   <div className="flex items-center gap-3"><button className="md:hidden p-2 rounded-lg bg-slate-100" onClick={()=>setOpen(!open)} aria-label="Открыть меню">{open?<X/>:<Menu/>}</button><Link href="/" className="flex items-center gap-2"><span className="w-10 h-10 rounded-xl bg-brand-600 text-white grid place-items-center text-xl">🌍</span><span className="font-black leading-tight">МИР БЕЗ ГРАНИЦ<small className="block text-[10px] tracking-wider text-slate-400 font-bold">УЧИМСЯ ВМЕСТЕ</small></span></Link></div>
   <div className="hidden sm:flex items-center gap-3"><span className="text-sm text-slate-500">Мой класс</span><select aria-label="Выбор класса" className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white" defaultValue="2"><option value="1">1 класс</option><option value="2">2 класс</option><option value="3">3 класс</option><option value="4">4 класс</option></select><div className="w-9 h-9 rounded-full bg-amber-100 grid place-items-center">😊</div></div>
  </header>
  <div className="max-w-[1600px] mx-auto flex">
   <aside className={`${open?"block":"hidden"} md:block fixed md:sticky top-16 z-30 md:z-10 h-[calc(100vh-4rem)] w-72 bg-white border-r border-slate-100 p-4 overflow-y-auto`}>
    <div className="text-[11px] font-extrabold tracking-widest text-slate-400 px-3 py-3">ОБРАЗОВАТЕЛЬНОЕ ПРОСТРАНСТВО</div>
    <nav className="space-y-1">{nav.map(([label,href,Icon])=><Link onClick={()=>setOpen(false)} key={href} href={href} className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition ${path===href||(href!=="/"&&path.startsWith(href+"/"))?"bg-brand-50 text-brand-700":"text-slate-600 hover:bg-slate-50"}`}><Icon size={18}/>{label}</Link>)}</nav>
    <div className="mt-6 rounded-2xl bg-gradient-to-br from-brand-50 to-purple-50 p-4"><div className="text-3xl">🤖</div><div className="font-black mt-2">МИРО рядом!</div><p className="text-xs text-slate-500 mt-1">Учись в своём темпе. У тебя всё получится!</p><Link href="/miro" className="text-xs font-bold text-brand-600 inline-block mt-3">Спросить помощника →</Link></div>
   </aside>
   <main className="min-w-0 flex-1 p-4 md:p-7 lg:p-9">{children}<footer className="text-center text-xs text-slate-400 py-8">© 2026 «МИР БЕЗ ГРАНИЦ» · Демонстрационная версия образовательной платформы</footer></main>
  </div>
 </div>;
}