"use client";
import Link from "next/link";
import { useMemo } from "react";
import { AlertTriangle, Award, BookOpen, ClipboardCheck, FlaskConical, LineChart as LineIcon, Lock, Star, Trophy } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStore } from "@/lib/store";
import { ACHIEVEMENTS, LEVELS, POINT_VALUES, levelFor, totalPoints } from "@/lib/points";
import { AXIS, GRID, SERIES, TOOLTIP } from "@/lib/chart";
import { cn, formatDate } from "@/lib/utils";
import { Card, EmptyState, LinkButton, PageHeader, ProgressBar, Stat } from "@/components/ui";
import { Icon } from "@/components/icon";
import type { PointSource } from "@/lib/types";

const SOURCE_LABEL: Record<PointSource, string> = { lesson: "Сабақтар", quiz: "Тесттер", lab: "Зертханалар", challenge: "Челлендж/квест", research: "Зерттеулер" };

export default function BioProgressPage() {
  const { data, topics, user } = useStore();
  const pts = totalPoints(data.points);
  const lv = levelFor(pts);

  const timeline = useMemo(() => {
    let sum = 0;
    const byDay = new Map<string, number>();
    [...data.points].sort((a, b) => a.at.localeCompare(b.at)).forEach((p) => {
      sum += p.points;
      byDay.set(p.at.slice(0, 10), sum);
    });
    return [...byDay.entries()].map(([day, total]) => ({ day: formatDate(day), total }));
  }, [data.points]);

  const bySource = (Object.keys(POINT_VALUES) as PointSource[]).map((s) => ({
    source: SOURCE_LABEL[s],
    points: data.points.filter((p) => p.source === s).reduce((a, p) => a + p.points, 0),
  }));

  const topicStats = useMemo(() => {
    const agg = new Map<string, { correct: number; total: number }>();
    data.quizAttempts.forEach((a) => Object.entries(a.topicBreakdown ?? {}).forEach(([id, v]) => {
      const cur = agg.get(id) ?? { correct: 0, total: 0 };
      agg.set(id, { correct: cur.correct + v.correct, total: cur.total + v.total });
    }));
    return [...agg.entries()]
      .map(([id, v]) => ({ id, title: topics.find((t) => t.id === id)?.title ?? id, percent: Math.round((v.correct / Math.max(1, v.total)) * 100), n: v.total }))
      .filter((t) => topics.some((x) => x.id === t.id))
      .sort((a, b) => a.percent - b.percent);
  }, [data.quizAttempts, topics]);
  const weak = topicStats.filter((t) => t.percent < 60);
  const avg = data.quizAttempts.length ? Math.round(data.quizAttempts.reduce((s, a) => s + a.percent, 0) / data.quizAttempts.length) : 0;

  return (
    <div>
      <PageHeader title="BIO PROGRESS" subtitle={`${user?.fullName ?? ""} — оқу жетістіктері, ұпайлар динамикасы, тақырыптар бойынша нәтижелер`} icon={<LineIcon className="h-7 w-7" />} color="#35C6E8" />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="BIO POINTS" value={pts} icon={<Star className="h-5 w-5" />} color="#F5B940" sub={lv.level.name} />
        <Stat label="Аяқталған сабақ" value={`${data.completedLessons.length} / ${topics.length}`} icon={<BookOpen className="h-5 w-5" />} color="#20C997" />
        <Stat label="Тест (орташа)" value={`${avg}%`} icon={<ClipboardCheck className="h-5 w-5" />} color="#35C6E8" sub={`${data.quizAttempts.length} әрекет`} />
        <Stat label="Зертханалар" value={`${new Set(data.labResults.map((l) => l.labId)).size} / 7`} icon={<FlaskConical className="h-5 w-5" />} color="#8B7CFF" />
      </div>

      <Card className="mb-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm text-ink-3">Қазіргі деңгей</p>
            <p className="font-display text-2xl font-bold" style={{ color: lv.level.color }}>{lv.level.name}</p>
          </div>
          <p className="text-sm text-ink-3">{lv.next ? <>Келесі деңгейге дейін <b className="text-ink">{lv.next.min - pts}</b> ұпай</> : "Ең жоғары деңгей!"}</p>
        </div>
        <ProgressBar value={lv.progress * 100} color={lv.level.color} />
        <div className="mt-4 grid grid-cols-5 gap-1 text-center">
          {LEVELS.map((l) => (
            <div key={l.id} className={cn("rounded-lg p-2", pts >= l.min ? "bg-white/5" : "opacity-40")}>
              <p className="text-[10px] font-semibold sm:text-xs" style={{ color: l.color }}>{l.name}</p>
              <p className="text-[10px] text-ink-4">{l.min}+</p>
            </div>
          ))}
        </div>
      </Card>

      {data.points.length === 0 ? (
        <EmptyState icon={<Trophy className="h-8 w-8" />} title="Әзірге ұпай жоқ" text="Сабақ оқып, тест тапсырып, зертханалық жұмыс орындаңыз — прогресс осында көрінеді." action={<LinkButton href="/bio-class">Сабақтарға өту</LinkButton>} />
      ) : (
        <div className="mb-5 grid gap-5 lg:grid-cols-2">
          <Card>
            <h2 className="mb-1 font-display text-lg font-semibold text-ink">BIO POINTS жинақталуы</h2>
            <p className="mb-3 text-xs text-ink-4">Күн бойынша жиынтық ұпай</p>
            <div className="h-64">
              <ResponsiveContainer>
                <AreaChart data={timeline} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                  <defs><linearGradient id="ptsFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={SERIES[0]} stopOpacity={0.35} /><stop offset="100%" stopColor={SERIES[0]} stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="day" {...AXIS} minTickGap={24} />
                  <YAxis {...AXIS} width={44} />
                  <Tooltip {...TOOLTIP} formatter={(v) => [`${v} ұпай`, "Жиынтық"]} />
                  <Area type="monotone" dataKey="total" stroke={SERIES[0]} strokeWidth={2} fill="url(#ptsFill)" dot={timeline.length < 15 ? { r: 4, fill: SERIES[0], stroke: "#17253A", strokeWidth: 2 } : false} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <h2 className="mb-1 font-display text-lg font-semibold text-ink">Ұпай көздері</h2>
            <p className="mb-3 text-xs text-ink-4">Әрекет түрі бойынша жиналған ұпай</p>
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={bySource} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke={GRID} horizontal={false} />
                  <XAxis type="number" {...AXIS} />
                  <YAxis type="category" dataKey="source" {...AXIS} width={110} />
                  <Tooltip {...TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.04)" }} formatter={(v) => [`${v} ұпай`, "Ұпай"]} />
                  <Bar dataKey="points" fill={SERIES[1]} radius={[0, 4, 4, 0]} maxBarSize={26} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      <div className="mb-5 grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card>
          <h2 className="mb-1 font-display text-lg font-semibold text-ink">Тақырыптар бойынша тест нәтижелері</h2>
          <p className="mb-3 text-xs text-ink-4">Дұрыс жауаптар үлесі · 60%-дан төмені — қайталау қажет</p>
          {topicStats.length === 0 ? <p className="text-sm text-ink-3">Тест тапсырылған соң пайда болады.</p> : (
            <div style={{ height: Math.max(160, topicStats.length * 34) }}>
              <ResponsiveContainer>
                <BarChart data={topicStats} layout="vertical" margin={{ top: 0, right: 30, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke={GRID} horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} {...AXIS} unit="%" />
                  <YAxis type="category" dataKey="title" {...AXIS} width={150} fontSize={11} tickFormatter={(v: string) => (v.length > 22 ? `${v.slice(0, 21)}…` : v)} />
                  <Tooltip {...TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.04)" }} labelFormatter={(l) => String(l)} formatter={(v, _n, p) => [`${v}% (${(p.payload as { n: number }).n} сұрақ)`, "Нәтиже"]} />
                  <Bar dataKey="percent" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false}>
                    {topicStats.map((t) => <Cell key={t.id} fill={t.percent < 60 ? SERIES[3] : SERIES[0]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          {topicStats.length > 0 && (
            <div className="mt-2 flex gap-4 text-xs text-ink-3">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES[0] }} /> Меңгерілген (≥ 60%)</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES[3] }} /> Қайталау керек</span>
            </div>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink"><AlertTriangle className="h-5 w-5 text-amber-300" /> Әлсіз тақырыптар</h2>
          {weak.length === 0 ? <p className="text-sm text-ink-3">{topicStats.length ? "Барлық тапсырылған тақырыптар 60%-дан жоғары. Жарайсыз!" : "Деректер әлі жоқ."}</p> : (
            <ul className="space-y-2">
              {weak.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-2 rounded-xl border border-line p-3">
                  <div className="min-w-0"><p className="truncate text-sm text-ink">{w.title}</p><p className="text-xs text-ink-4">{w.percent}% дұрыс</p></div>
                  <Link href={`/bio-class/lesson/${w.id}`} className="shrink-0 text-sm text-cyan hover:underline">Қайталау →</Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink"><Award className="h-5 w-5 text-amber-300" /> Жетістіктер ({ACHIEVEMENTS.filter((a) => a.check(data)).length} / {ACHIEVEMENTS.length})</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {ACHIEVEMENTS.map((a) => {
            const got = a.check(data);
            return (
              <div key={a.id} className={cn("rounded-2xl border p-4 text-center", got ? "border-amber-400/40 bg-amber-400/[0.07]" : "border-line opacity-50")}>
                <div className={cn("mx-auto grid h-12 w-12 place-items-center rounded-full", got ? "bg-amber-400/20 text-amber-300" : "bg-white/5 text-ink-4")}>{got ? <Icon name={a.icon} className="h-6 w-6" /> : <Lock className="h-5 w-5" />}</div>
                <p className="mt-2 text-sm font-semibold text-ink">{a.title}</p>
                <p className="text-xs text-ink-4">{a.desc}</p>
              </div>
            );
          })}
        </div>
      </Card>

      {data.points.length > 0 && (
        <Card className="mt-5">
          <h2 className="mb-3 font-display text-lg font-semibold text-ink">Ұпай тарихы</h2>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-line text-left text-ink-3"><th className="py-2 pr-3 font-medium">Күні</th><th className="pr-3 font-medium">Әрекет</th><th className="pr-3 font-medium">Түрі</th><th className="text-right font-medium">Ұпай</th></tr></thead>
              <tbody>
                {[...data.points].reverse().map((p) => (
                  <tr key={p.key} className="border-b border-line/50 text-ink-2">
                    <td className="py-2 pr-3 text-ink-4">{formatDate(p.at, true)}</td><td className="pr-3">{p.label}</td><td className="pr-3">{SOURCE_LABEL[p.source]}</td><td className="text-right font-semibold text-amber-300">+{p.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
