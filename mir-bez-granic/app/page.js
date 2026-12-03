import Link from "next/link";
import { BookOpen, Brain, Puzzle, Users, ArrowRight, Star, Sparkles } from "lucide-react";
import { PageTitle, Stat, SectionTitle } from "@/components/UI";
import { subjects, classNames } from "@/lib/data";
export default function Home() {
 return <div className="space-y-7">
  <section className="soft-bg rounded-[28px] p-6 md:p-9 relative overflow-hidden">
   <div className="max-w-2xl relative z-10">
    <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-sm text-brand-700 font-semibold"><Sparkles size={15}/> Образование без барьеров</div>
    <h1 className="text-3xl md:text-5xl font-black leading-tight mt-4">Каждый ребёнок —<br/><span className="text-brand-600">уникальный мир знаний!</span></h1>
    <p className="text-slate-600 mt-4 text-lg max-w-xl">Учимся в своём темпе, исследуем, играем и достигаем успеха вместе с МИРО.</p>
    <div className="flex flex-wrap gap-3 mt-6"><Link className="rounded-xl bg-brand-600 text-white px-5 py-3 font-bold hover:bg-brand-700" href="/classes">Начать обучение <ArrowRight className="inline ml-1" size={17}/></Link><Link className="rounded-xl bg-white text-slate-700 px-5 py-3 font-bold" href="/inclusion">Настроить доступность</Link></div>
   </div>
   <div className="absolute right-8 bottom-0 text-[150px] md:text-[210px] opacity-90 select-none" aria-hidden="true">🤖</div>
  </section>
  <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
   <Stat icon={<BookOpen/>} label="Учебные предметы" value="7" tone="blue"/>
   <Stat icon={<Star/>} label="Мои достижения" value="12" tone="yellow"/>
   <Stat icon={<Brain/>} label="Личный маршрут" value="4 шага" tone="purple"/>
   <Stat icon={<Users/>} label="Учимся вместе" value="1–4 класс" tone="mint"/>
  </div>
  <section><SectionTitle title="Выберите направление" subtitle="Предметы объединены общей целью — учиться с интересом и уверенностью."/><div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{subjects.slice(0,6).map(s=><Link href={`/subjects/${s.slug}`} key={s.slug} className="card p-5 hover:-translate-y-1 transition group"><div className={`w-12 h-12 rounded-2xl ${s.color} flex items-center justify-center text-2xl`}>{s.emoji}</div><h3 className="font-extrabold text-lg mt-4">{s.name}</h3><p className="text-sm text-slate-500 mt-1">{s.description}</p><span className="inline-flex items-center gap-2 text-brand-600 font-bold text-sm mt-4">Открыть раздел <ArrowRight size={15}/></span></Link>)}</div></section>
  <section className="card p-6 flex flex-col md:flex-row items-center gap-5"><div className="text-6xl">🤖</div><div className="flex-1"><h2 className="font-black text-xl">Привет! Я МИРО</h2><p className="text-slate-500 mt-1">Я помогу разобраться с заданием, дам подсказку и поддержу тебя на каждом шаге.</p></div><Link href="/miro" className="bg-lilac text-white rounded-xl px-5 py-3 font-bold">Поговорить с МИРО</Link></section>
 </div>;
}