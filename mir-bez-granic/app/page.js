"use client";
import Link from "next/link";
import { BookOpen, Star, Trophy, Clock, ArrowRight, Sparkles } from "lucide-react";
import { Stat, SectionTitle, Bar } from "@/components/UI";
import { subjects } from "@/lib/data";
import { topics, allLessonKeys } from "@/lib/content";
import { useApp } from "@/lib/store";
import { stats, achievements } from "@/lib/achievements";
export default function Home() {
  const { profile, progress, works } = useApp();
  const s = stats(progress);
  const ach = achievements(progress, works).filter(a => a.done).length;
  const next = allLessonKeys().find(l => !progress.lessons[l.key]);
  return <div className="space-y-7">
    <section className="soft-bg rounded-[28px] p-6 md:p-9 relative overflow-hidden">
      <div className="max-w-2xl relative z-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-sm text-brand-700 font-semibold"><Sparkles size={15} /> Образование без барьеров</div>
        <h1 className="text-3xl md:text-5xl font-black leading-tight mt-4">Привет, {profile.name}! {profile.avatar}<br /><span className="text-brand-600">Каждый ребёнок — уникальный мир знаний!</span></h1>
        <p className="text-slate-600 mt-4 text-lg max-w-xl">Учимся в своём темпе, исследуем, играем и достигаем успеха вместе с МИРО.</p>
        <div className="flex flex-wrap gap-3 mt-6">
          {next ? <Link className="rounded-xl bg-brand-600 text-white px-5 py-3 font-bold hover:bg-brand-700" href={`/lesson?subject=${next.slug}&n=${next.n}`}>{s.done ? "Продолжить" : "Начать обучение"}: {next.title} <ArrowRight className="inline ml-1" size={17} /></Link>
            : <Link className="rounded-xl bg-brand-600 text-white px-5 py-3 font-bold" href="/achievements">Все уроки пройдены! 👑</Link>}
          <Link className="rounded-xl bg-white text-slate-700 px-5 py-3 font-bold" href="/inclusion">Настроить доступность</Link>
        </div>
      </div>
      <div className="hidden sm:block absolute right-8 bottom-0 text-[150px] md:text-[210px] opacity-90 select-none" aria-hidden="true">🤖</div>
    </section>
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Stat icon={<BookOpen />} label="Уроков пройдено" value={`${s.done} из ${s.total}`} tone="blue" />
      <Stat icon={<Star />} label="Звёзды" value={s.stars} tone="yellow" />
      <Stat icon={<Trophy />} label="Достижения" value={ach} tone="purple" />
      <Stat icon={<Clock />} label="Время обучения" value={`${s.minutes} мин`} tone="mint" />
    </div>
    <section><SectionTitle title="Выберите направление" subtitle="Предметы объединены общей целью — учиться с интересом и уверенностью." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{subjects.map(sb => { const total = topics[sb.slug].length, done = topics[sb.slug].filter((_, i) => progress.lessons[`${sb.slug}:${i}`]).length; return <Link href={`/subjects/${sb.slug}`} key={sb.slug} className="card p-5 hover:-translate-y-1 transition"><div className={`w-12 h-12 rounded-2xl ${sb.color} flex items-center justify-center text-2xl`}>{sb.emoji}</div><h3 className="font-extrabold text-lg mt-4">{sb.name}</h3><p className="text-sm text-slate-500 mt-1">{sb.description}</p><div className="mt-4"><Bar value={done / total * 100} label={sb.name} /></div><span className="text-xs text-slate-500 mt-1 block">{done} из {total} тем</span></Link>; })}</div></section>
    <section className="card p-6 flex flex-col md:flex-row items-center gap-5"><div className="text-6xl">🤖</div><div className="flex-1"><h2 className="font-black text-xl">Привет! Я МИРО</h2><p className="text-slate-500 mt-1">Я решу пример и объясню решение, расскажу про тему урока и поддержу тебя на каждом шаге.</p></div><Link href="/miro" className="bg-lilac text-white rounded-xl px-5 py-3 font-bold">Поговорить с МИРО</Link></section>
  </div>;
}
