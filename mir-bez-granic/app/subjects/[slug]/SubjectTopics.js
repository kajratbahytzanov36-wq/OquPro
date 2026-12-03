"use client";
import Link from "next/link";
import { subjectBySlug } from "@/lib/data";
import { topics } from "@/lib/content";
import { useApp } from "@/lib/store";
import { PageTitle, Pill, Stars, Photo } from "@/components/UI";
import { lessonPhoto } from "@/lib/photos";
export default function SubjectTopics({ slug }) {
  const s = subjectBySlug[slug];
  const { progress, profile } = useApp();
  return <><PageTitle photo={slug} alt={s.name} eyebrow={`Учебный предмет · ${profile.grade} класс`} title={`${s.emoji} ${s.name}`} description={s.description} action={<Link href="/subjects" className="text-brand-600 font-bold text-sm">← Все предметы</Link>} />
    <div className="grid md:grid-cols-2 gap-4">{topics[slug].map((t, i) => {
      const r = progress.lessons[`${slug}:${i}`];
      return <div key={t.title} className="card overflow-hidden flex flex-col sm:flex-row">
        <Photo name={lessonPhoto(slug, i)} alt="" className="h-36 sm:h-auto sm:w-40 shrink-0" />
        <div className="p-5 flex flex-col flex-1"><div className="flex justify-between items-center"><Pill tone={r ? "green" : "brand"}>{r ? "✓ Пройдено" : `Тема ${i + 1}`}</Pill><span className="text-slate-400 text-xs">{t.minutes} минут</span></div>
        <h2 className="font-black text-lg mt-4">{t.title}</h2><p className="text-slate-500 text-sm mt-2 flex-1">{t.desc}</p>
        <div className="flex items-center justify-between mt-5"><Link href={`/lesson?subject=${slug}&n=${i}`} className="text-brand-600 font-bold text-sm">{r ? "Повторить урок →" : "Открыть урок →"}</Link>{r && <span title={`Лучший результат ${Math.round(r.best * 100)}%`}><Stars n={r.stars} /></span>}</div>
      </div></div>;
    })}</div></>;
}
