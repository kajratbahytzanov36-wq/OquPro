"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, ArrowRight, BookOpen, CalendarClock, CheckCircle2, ClipboardList, FlaskConical, Play, Send, Star, Trophy, Users, Zap,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { earnedAchievements, levelFor, totalPoints, ACHIEVEMENTS } from "@/lib/points";
import { dailyChallenge } from "@/lib/daily";
import { assignmentDone, assignmentHref, studentAssignments } from "@/lib/assignments";
import { formatDate, timeAgo, cn } from "@/lib/utils";
import { GRADES, type Grade } from "@/lib/types";
import { GRADE_META } from "@/data/curriculum";
import { MODULES } from "@/lib/modules";
import { Badge, Button, Card, LinkButton, Modal, ProgressBar, ProgressRing, Textarea } from "@/components/ui";
import { ModuleCard } from "@/components/module-card";
import { RobotMascot } from "@/components/art";
import { QuizRunner } from "@/components/quiz-runner";
import { Icon } from "@/components/icon";

const ACTIVITY_ICON = { lesson: BookOpen, quiz: ClipboardList, lab: FlaskConical, research: Star, quest: Trophy, challenge: Zap, ai: Activity, system: Activity };

function Dashboard() {
  const store = useStore();
  const { user, data, topics, db, updateProfile, claimChallenge, submitAssignment, joinClass } = store;
  const t = useT();
  const params = useSearchParams();
  const [dailyOpen, setDailyOpen] = useState(false);
  const [hwOpen, setHwOpen] = useState<string | null>(params.get("assignment"));
  const [hwText, setHwText] = useState("");
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState<string | null>(null);

  const grade = user!.grade;
  const gradeTopics = useMemo(() => topics.filter((x) => x.grade === grade).sort((a, b) => a.order - b.order), [topics, grade]);
  const doneInGrade = gradeTopics.filter((x) => data.completedLessons.includes(x.id)).length;
  const pts = totalPoints(data.points);
  const { level, next, progress } = levelFor(pts);
  const achievements = earnedAchievements(data);
  const overall = gradeTopics.length ? doneInGrade / gradeTopics.length : 0;
  const daily = useMemo(() => dailyChallenge(topics, grade), [topics, grade]);
  const dailyDone = data.points.some((p) => p.key === daily.key);

  // Ұсыныстар: әлсіз тақырыптар + келесі аяқталмаған сабақтар
  const recommended = useMemo(() => {
    const weak = new Set<string>();
    data.quizAttempts.forEach((a) => Object.entries(a.topicBreakdown).forEach(([tid, b]) => b.total && b.correct / b.total < 0.6 && weak.add(tid)));
    const weakTopics = topics.filter((x) => weak.has(x.id) && x.grade === grade).slice(0, 2);
    const nextTopics = gradeTopics.filter((x) => !data.completedLessons.includes(x.id) && !weak.has(x.id)).slice(0, 4 - weakTopics.length);
    return [...weakTopics.map((x) => ({ topic: x, reason: "Қайталау қажет" })), ...nextTopics.map((x) => ({ topic: x, reason: "Келесі сабақ" }))];
  }, [data, topics, gradeTopics, grade]);
  const continueTopic = recommended[0]?.topic ?? gradeTopics[0];

  const assignments = studentAssignments(db, user!.id);
  const hw = assignments.find((a) => a.id === hwOpen);
  const mySubmission = hw ? db.submissions.find((s) => s.assignmentId === hw.id && s.studentId === user!.id) : undefined;
  const myClasses = db.classes.filter((c) => c.studentIds.includes(user!.id));

  return (
    <div className="space-y-6">
      {/* HERO */}
      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <motion.section
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#10324a] via-[#0f1f38] to-[#1b1645] p-6 sm:p-8"
        >
          <div className="grid-bg absolute inset-0 opacity-40" />
          <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-cyan/20 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
            <div className="flex-1">
              <p className="text-sm text-cyan">{t("dash.welcome")}, {user!.fullName.split(" ")[0]}! 👋</p>
              <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
                BIOGENIUS <span className="text-brand">AI</span>
              </h1>
              <p className="mt-1 font-display text-xl text-ink-2 sm:text-2xl">Биология әлемін бірге зерттейік!</p>
              <p className="mt-2 text-sm text-ink-3">{t("tagline")}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {continueTopic && (
                  <LinkButton href={`/bio-class/lesson/${continueTopic.id}`} size="lg">
                    <Play className="h-4 w-4" /> {t("common.continue")}: {continueTopic.title.length > 22 ? continueTopic.title.slice(0, 22) + "…" : continueTopic.title}
                  </LinkButton>
                )}
                <LinkButton href="/ai-teacher" variant="secondary" size="lg">BIO AI-ға сұрақ <ArrowRight className="h-4 w-4" /></LinkButton>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-ink-3">Сыныбым:</span>
                {GRADES.map((g) => (
                  <button
                    key={g}
                    onClick={() => g !== grade && updateProfile({ grade: g as Grade })}
                    className={cn("h-8 w-10 rounded-lg text-sm font-semibold transition", g === grade ? "text-bg" : "bg-white/5 text-ink-3 hover:bg-white/10")}
                    style={g === grade ? { background: GRADE_META[g].color } : undefined}
                    aria-pressed={g === grade}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <RobotMascot className="mx-auto hidden w-44 shrink-0 animate-float md:block" />
          </div>
        </motion.section>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <Card className="flex items-center gap-4">
            <ProgressRing value={overall} size={110}>
              <div>
                <p className="font-display text-2xl font-bold text-ink">{Math.round(overall * 100)}%</p>
                <p className="text-[10px] text-ink-3">{grade}-сынып</p>
              </div>
            </ProgressRing>
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-ink">{t("dash.progress")}</p>
              <p className="flex items-center gap-2 text-ink-2"><BookOpen className="h-4 w-4 text-cyan" /> {t("common.lessons")}: <b>{doneInGrade}/{gradeTopics.length}</b></p>
              <p className="flex items-center gap-2 text-ink-2"><Star className="h-4 w-4 text-amber-400" /> {t("common.points")}: <b>{pts.toLocaleString("ru-RU")}</b></p>
              <p className="flex items-center gap-2 text-ink-2"><Trophy className="h-4 w-4 text-amber-400" /> {t("common.achievements")}: <b>{achievements.length}</b></p>
            </div>
          </Card>
          <Card className="relative overflow-hidden">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-violet/25 blur-2xl" />
            <p className="flex items-center gap-2 font-semibold text-ink"><Zap className="h-5 w-5 text-amber-400" /> {t("dash.daily")}</p>
            <p className="mt-2 text-sm text-ink-2">«{daily.topic.title}» тақырыбы бойынша {daily.questions.length} сұраққа жауап беріңіз · +40 BIO POINTS</p>
            {dailyDone ? (
              <p className="mt-3 flex items-center gap-2 text-sm text-brand"><CheckCircle2 className="h-4 w-4" /> Бүгінгі тапсырма орындалды!</p>
            ) : (
              <Button variant="violet" size="sm" className="mt-3" onClick={() => setDailyOpen(true)}>Өту <ArrowRight className="h-4 w-4" /></Button>
            )}
          </Card>
        </div>
      </div>

      {/* Деңгей */}
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: `${level.color}22`, color: level.color }}><Trophy className="h-6 w-6" /></div>
          <div>
            <p className="font-display font-bold" style={{ color: level.color }}>{level.name}</p>
            <p className="text-xs text-ink-3">{next ? `Келесі деңгей: ${next.name} — тағы ${next.min - pts} ұпай` : "Ең жоғары деңгей!"}</p>
          </div>
        </div>
        <ProgressBar value={progress} color={level.color} className="flex-1" />
        <LinkButton href="/bio-progress" variant="ghost" size="sm">Толық статистика <ArrowRight className="h-4 w-4" /></LinkButton>
      </Card>

      {/* Модульдер */}
      <section>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {MODULES.filter((m) => m.href !== "/teacher" || user!.role !== "student").slice(0, 12).map((m, i) => <ModuleCard key={m.href} m={m} index={i} />)}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Ұсынылған сабақтар */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">{t("dash.recommended")}</h2>
            <Link href={`/bio-class/${grade}`} className="text-sm text-brand hover:underline">Барлығы</Link>
          </div>
          {recommended.length === 0 ? (
            <p className="text-sm text-ink-3">Тамаша! {grade}-сыныптың барлық сабағын аяқтадыңыз. Басқа сыныпты таңдаңыз немесе BIO QUIZ тапсырыңыз.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {recommended.map(({ topic, reason }) => (
                <Link key={topic.id} href={`/bio-class/lesson/${topic.id}`} className="group rounded-xl border border-line bg-white/[0.03] p-4 transition hover:border-brand/40 hover:bg-white/[0.06]">
                  <Badge color={reason === "Қайталау қажет" ? "#F87171" : GRADE_META[topic.grade].color}>{reason}</Badge>
                  <p className="mt-2 font-semibold text-ink group-hover:text-brand">{topic.title}</p>
                  <p className="text-xs text-ink-4">{topic.section} · {topic.grade}-сынып</p>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Белсенділік */}
        <Card>
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">{t("dash.activity")}</h2>
          {data.activity.length === 0 ? (
            <p className="text-sm text-ink-3">Әзірге белсенділік жоқ. Алғашқы сабақты бастаңыз!</p>
          ) : (
            <ul className="space-y-3">
              {data.activity.slice(0, 6).map((a) => {
                const I = ACTIVITY_ICON[a.kind] ?? Activity;
                return (
                  <li key={a.id} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/5 text-cyan"><I className="h-4 w-4" /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm text-ink-2">{a.text}</p>
                      <p className="text-xs text-ink-4">{timeAgo(a.at)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Тапсырмалар */}
        <Card className="lg:col-span-2">
          <div id="assignments" className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink"><CalendarClock className="h-5 w-5 text-cyan" /> Мұғалім тапсырмалары</h2>
            {myClasses.length > 0 && <span className="text-xs text-ink-4">{myClasses.map((c) => c.name).join(", ")}</span>}
          </div>
          {user!.role === "student" && myClasses.length === 0 && (
            <form
              className="mb-4 flex flex-col gap-2 rounded-xl border border-line bg-white/[0.03] p-3 sm:flex-row sm:items-center"
              onSubmit={async (e) => { e.preventDefault(); const r = await joinClass(code); setCodeMsg(r.ok ? "Сыныпқа қосылдыңыз!" : r.error); if (r.ok) setCode(""); }}
            >
              <Users className="hidden h-5 w-5 text-ink-4 sm:block" />
              <span className="text-sm text-ink-3">Мұғалім берген сынып кодын енгізіңіз:</span>
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} placeholder="BIO8A1" className="h-9 w-28 rounded-lg border border-line bg-bg2 px-3 font-mono text-sm uppercase text-ink outline-none focus:border-brand/60" />
              <Button size="sm" type="submit" disabled={code.length !== 6}>Қосылу</Button>
              {codeMsg && <span className="text-xs text-ink-3">{codeMsg}</span>}
            </form>
          )}
          {assignments.length === 0 ? (
            <p className="text-sm text-ink-3">{user!.role === "student" ? "Қазір тапсырма жоқ." : "Тапсырмаларды Мұғалім кабинетінде береді."}</p>
          ) : (
            <ul className="divide-y divide-line">
              {assignments.map((a) => {
                const done = assignmentDone(a, user!.id, db, data);
                const sub = db.submissions.find((s) => s.assignmentId === a.id && s.studentId === user!.id);
                const overdue = !done && a.dueDate < new Date().toISOString().slice(0, 10);
                return (
                  <li key={a.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge color={a.type === "lesson" ? "#35C6E8" : a.type === "quiz" ? "#8B7CFF" : "#F5B940"}>{a.type === "lesson" ? "Сабақ" : a.type === "quiz" ? "Тест" : "Үй жұмысы"}</Badge>
                        <p className="font-medium text-ink">{a.title}</p>
                      </div>
                      <p className={cn("mt-0.5 text-xs", overdue ? "text-red-300" : "text-ink-4")}>Мерзімі: {formatDate(a.dueDate)}{overdue && " · мерзімі өтті"}</p>
                      {sub?.status === "graded" && <p className="mt-1 text-xs text-brand">Баға: {sub.score} · {sub.feedback}</p>}
                    </div>
                    {done ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-brand"><CheckCircle2 className="h-4 w-4" /> {sub?.status === "submitted" ? "Тексерілуде" : "Орындалды"}</span>
                    ) : a.type === "homework" ? (
                      <Button size="sm" variant="secondary" onClick={() => { setHwOpen(a.id); setHwText(sub?.content ?? ""); }}>Орындау</Button>
                    ) : (
                      <LinkButton size="sm" variant="secondary" href={assignmentHref(a)}>Бастау</LinkButton>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Жетістіктер */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">{t("common.achievements")}</h2>
            <span className="text-sm text-ink-3">{achievements.length}/{ACHIEVEMENTS.length}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {ACHIEVEMENTS.map((a) => {
              const got = achievements.some((x) => x.id === a.id);
              return (
                <div key={a.id} title={`${a.title} — ${a.desc}`} className={cn("grid aspect-square place-items-center rounded-xl border", got ? "border-amber-400/40 bg-amber-400/10 text-amber-300" : "border-line bg-white/[0.02] text-ink-4 opacity-50")}>
                  <Icon name={a.icon} className="h-6 w-6" />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Modal open={dailyOpen} onClose={() => setDailyOpen(false)} title={`Күндік тапсырма: ${daily.topic.title}`} wide>
        <QuizRunner
          questions={daily.questions}
          title="Күндік тапсырма"
          onExit={() => setDailyOpen(false)}
          onComplete={(o) => {
            if (o.percent >= 60) return claimChallenge(daily.key, `Күндік тапсырма: ${daily.topic.title}`);
            return {};
          }}
          rewardNote="Ұпай алу үшін кемінде 60% жинаңыз. Қайта тапсыруға болады."
        />
      </Modal>

      <Modal open={!!hw} onClose={() => setHwOpen(null)} title={hw ? `Үй жұмысы: ${hw.title}` : ""}>
        {hw && (
          <div className="space-y-4">
            <p className="text-sm text-ink-2">{hw.description}</p>
            {mySubmission?.status === "graded" ? (
              <div className="rounded-xl border border-brand/30 bg-brand/10 p-3 text-sm">
                <p className="text-ink">{mySubmission.content}</p>
                <p className="mt-2 text-brand">Баға: {mySubmission.score} · {mySubmission.feedback}</p>
              </div>
            ) : (
              <>
                <Textarea value={hwText} onChange={(e) => setHwText(e.target.value)} placeholder="Жауабыңызды жазыңыз..." className="min-h-[140px]" />
                <div className="flex justify-end">
                  <Button disabled={hwText.trim().length < 5} onClick={() => { submitAssignment(hw.id, hwText.trim()); setHwOpen(null); }}>
                    <Send className="h-4 w-4" /> Жіберу
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense>
      <Dashboard />
    </Suspense>
  );
}
