"use client";
import Link from "next/link";
import { BookOpen, Star, Trophy, Clock, ArrowRight, Sparkles } from "lucide-react";
import { Stat, SectionTitle, Bar, Photo } from "@/components/UI";
import { photo } from "@/lib/photos";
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
    <section className="rounded-[28px] relative overflow-hidden min-h-[380px] md:min-h-[440px] flex items-center">
      <img src={photo("kids-group")} alt="Счастливые дети улыбаются" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-white/10 md:via-white/75" />
      <div className="max-w-2xl relative z-10 p-6 md:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-sm text-brand-700 font-semibold"><Sparkles size={15} /> Образование без барьеров</div>
        <h1 className="text-3xl md:text-5xl font-black leading-tight mt-4">Привет, {profile.name}! {profile.avatar}<br /><span className="text-brand-600">Каждый ребёнок — уникальный мир знаний!</span></h1>
        <p className="text-slate-600 mt-4 text-lg max-w-xl">Учимся в своём темпе, исследуем, играем и достигаем успеха вместе с МИРО.</p>
        <div className="flex flex-wrap gap-3 mt-6">
          {next ? <Link className="rounded-xl bg-brand-600 text-white px-5 py-3 font-bold hover:bg-brand-700" href={`/lesson?subject=${next.slug}&n=${next.n}`}>{s.done ? "Продолжить" : "Начать обучение"}: {next.title} <ArrowRight className="inline ml-1" size={17} /></Link>
            : <Link className="rounded-xl bg-brand-600 text-white px-5 py-3 font-bold" href="/achievements">Все уроки пройдены! 👑</Link>}
          <Link className="rounded-xl bg-white text-slate-700 px-5 py-3 font-bold" href="/inclusion">Настроить доступность</Link>
        </div>
      </div>
    </section>
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Stat icon={<BookOpen />} label="Уроков пройдено" value={`${s.done} из ${s.total}`} tone="blue" />
      <Stat icon={<Star />} label="Звёзды" value={s.stars} tone="yellow" />
      <Stat icon={<Trophy />} label="Достижения" value={ach} tone="purple" />
      <Stat icon={<Clock />} label="Время обучения" value={`${s.minutes} мин`} tone="mint" />
    </div>
    <section><SectionTitle title="Выберите направление" subtitle="Предметы объединены общей целью — учиться с интересом и уверенностью." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{subjects.map(sb => { const total = topics[sb.slug].length, done = topics[sb.slug].filter((_, i) => progress.lessons[`${sb.slug}:${i}`]).length; return <Link href={`/subjects/${sb.slug}`} key={sb.slug} className="card overflow-hidden hover:-translate-y-1 transition group"><div className="relative"><div className="h-40 overflow-hidden"><Photo name={sb.slug} alt={sb.name} className="h-full group-hover:scale-105 transition duration-500" /></div><span className={`absolute left-4 -bottom-0 translate-y-1/2 w-12 h-12 rounded-2xl ${sb.color} border-4 border-white flex items-center justify-center text-2xl`}>{sb.emoji}</span></div><div className="p-5 pt-8"><h3 className="font-extrabold text-lg">{sb.name}</h3><p className="text-sm text-slate-500 mt-1">{sb.description}</p><div className="mt-4"><Bar value={done / total * 100} label={sb.name} /></div><span className="text-xs text-slate-500 mt-1 block">{done} из {total} тем</span></div></Link>; })}</div></section>
    <section className="grid md:grid-cols-3 gap-4">{[["games", "lego", "Игровой центр", "6 игр для памяти, логики и счёта"], ["creative", "paint", "Творческая мастерская", "Рисуй и собирай своё портфолио"], ["inclusion", "grade4", "Доступность", "Крупный текст, озвучка, спокойный режим"]].map(([h, ph, t, d]) => <Link key={h} href={`/${h}`} className="relative rounded-2xl overflow-hidden h-52 group"><Photo name={ph} alt={t} className="absolute inset-0 h-full group-hover:scale-105 transition duration-500" /><div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" /><div className="absolute bottom-0 p-5 text-white"><b className="text-xl">{t}</b><p className="text-sm text-white/85">{d}</p></div></Link>)}</section>
    <section className="card p-6 flex flex-col md:flex-row items-center gap-5"><div className="text-6xl">🤖</div><div className="flex-1"><h2 className="font-black text-xl">Привет! Я МИРО</h2><p className="text-slate-500 mt-1">Я решу пример и объясню решение, расскажу про тему урока и поддержу тебя на каждом шаге.</p></div><Link href="/miro" className="bg-lilac text-white rounded-xl px-5 py-3 font-bold">Поговорить с МИРО</Link></section>
  </div>;
}
