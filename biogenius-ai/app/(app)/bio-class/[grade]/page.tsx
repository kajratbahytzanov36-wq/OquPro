"use client";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useMemo } from "react";
import { ArrowLeft, CheckCircle2, Circle, ClipboardList, PencilLine } from "lucide-react";
import { useStore } from "@/lib/store";
import { GRADE_META } from "@/data/curriculum";
import type { Grade } from "@/lib/types";
import { Badge, Card, LinkButton, PageHeader, ProgressRing } from "@/components/ui";

export default function GradePage() {
  const { grade: gParam } = useParams<{ grade: string }>();
  const g = Number(gParam) as Grade;
  const { topics, data, user } = useStore();
  if (![7, 8, 9, 10, 11].includes(g)) notFound();
  const meta = GRADE_META[g];
  const list = useMemo(() => topics.filter((t) => t.grade === g).sort((a, b) => a.order - b.order), [topics, g]);
  const sections = useMemo(() => Array.from(new Set(list.map((t) => t.section))), [list]);
  const done = list.filter((t) => data.completedLessons.includes(t.id)).length;
  const bestByTopic = (id: string) => Math.max(-1, ...data.quizAttempts.filter((a) => a.topicIds.includes(id)).map((a) => a.percent));
  return (
    <div>
      <Link href="/bio-class" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink"><ArrowLeft className="h-4 w-4" /> Барлық сыныптар</Link>
      <PageHeader
        title={`${meta.title} биология`}
        subtitle={meta.subtitle}
        icon={<span className="font-display text-2xl font-bold">{g}</span>}
        color={meta.color}
        actions={
          <div className="flex items-center gap-3">
            <ProgressRing value={list.length ? done / list.length : 0} size={64} stroke={6} color={meta.color}>
              <span className="text-xs font-bold text-ink">{done}/{list.length}</span>
            </ProgressRing>
            <LinkButton href={`/bio-quiz?grade=${g}`} variant="secondary"><ClipboardList className="h-4 w-4" /> Сынып тесті</LinkButton>
            {user && user.role !== "student" && <LinkButton href="/teacher?tab=topics" variant="ghost"><PencilLine className="h-4 w-4" /> Өңдеу</LinkButton>}
          </div>
        }
      />
      <div className="space-y-6">
        {sections.map((s) => (
          <section key={s}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-3">{s}</h2>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {list.filter((t) => t.section === s).map((t) => {
                const isDone = data.completedLessons.includes(t.id);
                const best = bestByTopic(t.id);
                return (
                  <Link key={t.id} href={`/bio-class/lesson/${t.id}`} className="group">
                    <Card className="h-full transition group-hover:border-white/25 group-hover:bg-card">
                      <div className="flex items-start gap-3">
                        {isDone ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-ink-4" />}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-ink-4">{t.order}-сабақ {t.custom && "· мұғалім қосқан"}</p>
                          <p className="font-semibold text-ink group-hover:text-brand">{t.title}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-ink-3">{t.summary[0]}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Badge color={meta.color}>{t.objectives.length} оқу мақсаты</Badge>
                            {t.questions.length > 0 && <Badge color="#8B7CFF">{t.questions.length} сұрақ</Badge>}
                            {best >= 0 && <Badge color={best >= 85 ? "#20C997" : best >= 60 ? "#F5B940" : "#F87171"}>Тест: {best}%</Badge>}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
