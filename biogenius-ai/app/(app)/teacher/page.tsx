"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  BarChart3, BookOpen, ClipboardList, Copy, Download, FileCheck2, GraduationCap, Library, Pencil, Plus, School, Trash2, UserMinus, UserPlus, Users,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStore } from "@/lib/store";
import { emptyStudentData } from "@/lib/seed";
import { levelFor, totalPoints } from "@/lib/points";
import { assignmentDone } from "@/lib/assignments";
import { assignmentSchema, classSchema, fieldErrors, studentAddSchema } from "@/lib/validation";
import { AXIS, GRID, SERIES, TOOLTIP } from "@/lib/chart";
import { GRADES, type Assignment, type AssignmentType, type CustomQuiz, type Grade, type StudentData, type UserProfile } from "@/lib/types";
import { cn, downloadFile, formatDate, timeAgo, toCsv } from "@/lib/utils";
import { Avatar, Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Stat, Tabs, Textarea } from "@/components/ui";
import { useConfirm } from "@/components/confirm";
import { RoleGuard } from "@/components/app-shell";
import { QuizBuilder } from "@/components/teacher/quiz-builder";

type Tab = "classes" | "students" | "assignments" | "quizzes" | "submissions" | "stats" | "topics";
const TABS: Tab[] = ["classes", "students", "assignments", "quizzes", "submissions", "stats", "topics"];

interface StudentRow { user: UserProfile; data: StudentData; points: number; level: string; lessons: number; avgQuiz: number | null; labs: number; last?: string }

function useTeacherData() {
  const { db, user } = useStore();
  const classes = db.classes.filter((c) => user?.role === "admin" || c.teacherId === user?.id);
  const studentRow = (id: string): StudentRow | null => {
    const u = db.users.find((x) => x.id === id);
    if (!u) return null;
    const d = db.data[id] ?? emptyStudentData();
    const pts = totalPoints(d.points);
    return {
      user: u, data: d, points: pts, level: levelFor(pts).level.name, lessons: d.completedLessons.length,
      avgQuiz: d.quizAttempts.length ? Math.round(d.quizAttempts.reduce((s, a) => s + a.percent, 0) / d.quizAttempts.length) : null,
      labs: new Set(d.labResults.map((l) => l.labId)).size, last: d.activity[0]?.at,
    };
  };
  const rowsFor = (classId: string) => (classes.find((c) => c.id === classId)?.studentIds ?? []).map(studentRow).filter(Boolean) as StudentRow[];
  const assignments = db.assignments.filter((a) => classes.some((c) => c.id === a.classId));
  const quizzes = db.quizzes.filter((q) => user?.role === "admin" || q.teacherId === user?.id);
  return { classes, rowsFor, assignments, quizzes };
}

function exportCsv(name: string, rows: StudentRow[]) {
  downloadFile(`${name}.csv`, toCsv(rows.map((r) => ({
    "Аты-жөні": r.user.fullName, Email: r.user.email, Сынып: r.user.grade, "BIO POINTS": r.points, Деңгей: r.level,
    "Аяқталған сабақ": r.lessons, "Тест саны": r.data.quizAttempts.length, "Орташа тест %": r.avgQuiz ?? "", Зертхана: r.labs,
    "Соңғы белсенділік": r.last ? formatDate(r.last, true) : "",
  }))));
}

// ─── Сыныптар ────────────────────────────────────────────────────
function ClassesTab({ onOpen }: { onOpen: (id: string) => void }) {
  const ask = useConfirm();
  const { createClass, deleteClass, toast } = useStore();
  const { classes } = useTeacherData();
  const [f, setF] = useState({ name: "", grade: "8" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = classSchema.safeParse(f);
    if (!r.success) return setErrs(fieldErrors(r.error));
    setErrs({});
    createClass(r.data.name, r.data.grade as Grade);
    setF({ name: "", grade: f.grade });
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="grid gap-4 sm:grid-cols-2">
        {classes.length === 0 && <div className="sm:col-span-2"><EmptyState icon={<School className="h-8 w-8" />} title="Сынып жоқ" text="Оң жақтағы форма арқылы алғашқы сыныпты құрыңыз." /></div>}
        {classes.map((c) => (
          <Card key={c.id} className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div><h3 className="font-display text-lg font-semibold text-ink">{c.name}</h3><p className="text-sm text-ink-3">{c.grade}-сынып · {c.studentIds.length} оқушы</p></div>
              <button onClick={() => ask(`«${c.name}» сыныбын және оның тапсырмаларын өшіресіз бе?`, () => deleteClass(c.id))} className="p-1 text-ink-4 hover:text-red-400" aria-label="Сыныпты өшіру"><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-bg2 px-3 py-2">
              <span className="text-xs text-ink-4">Қосылу коды:</span>
              <code className="font-mono text-lg font-bold tracking-widest text-brand">{c.joinCode}</code>
              <button onClick={() => navigator.clipboard?.writeText(c.joinCode).then(() => toast("Код көшірілді", "info"), () => toast("Көшіру мүмкін болмады", "error"))} className="ml-auto p-1 text-ink-4 hover:text-ink" aria-label="Кодты көшіру"><Copy className="h-4 w-4" /></button>
            </div>
            <Button size="sm" variant="secondary" onClick={() => onOpen(c.id)}><Users className="h-4 w-4" /> Оқушылар</Button>
          </Card>
        ))}
      </div>
      <Card className="h-fit">
        <h3 className="mb-3 font-semibold text-ink">Жаңа сынып</h3>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Атауы" error={errs.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="9 «Б» сыныбы" /></Field>
          <Field label="Сынып" error={errs.grade}><Select value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })}>{GRADES.map((g) => <option key={g} value={g}>{g}-сынып</option>)}</Select></Field>
          <Button type="submit" className="w-full"><Plus className="h-4 w-4" /> Сынып құру</Button>
        </form>
        <p className="mt-3 text-xs text-ink-4">Оқушылар басты беттегі «Сыныпқа қосылу» формасына кодты енгізіп қосыла алады.</p>
      </Card>
    </div>
  );
}

// ─── Оқушылар ────────────────────────────────────────────────────
function StudentsTab({ classId, setClassId }: { classId: string; setClassId: (id: string) => void }) {
  const ask = useConfirm();
  const { addStudent, removeStudent, topics, mode } = useStore();
  const { classes, rowsFor } = useTeacherData();
  const [f, setF] = useState({ fullName: "", email: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<StudentRow | null>(null);
  const klass = classes.find((c) => c.id === classId);
  const rows = klass ? rowsFor(klass.id) : [];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!klass) return;
    const r = studentAddSchema.safeParse(f);
    if (!r.success) return setErrs(fieldErrors(r.error));
    setBusy(true);
    const res = await addStudent(klass.id, r.data);
    setBusy(false);
    if (!res.ok) return setErrs({ email: res.error ?? "Қате" });
    setErrs({});
    setF({ fullName: "", email: "" });
  };

  if (!classes.length) return <EmptyState icon={<Users className="h-8 w-8" />} title="Алдымен сынып құрыңыз" />;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={classId} onChange={(e) => setClassId(e.target.value)} className="!w-auto" aria-label="Сынып">{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Button variant="secondary" size="sm" disabled={!rows.length} onClick={() => klass && exportCsv(`${klass.name}-oqushylar`, rows)}><Download className="h-4 w-4" /> CSV экспорт</Button>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Card className="overflow-x-auto">
          {rows.length === 0 ? <p className="p-4 text-center text-sm text-ink-3">Сыныпта оқушы жоқ. Қосылу коды: <b className="text-brand">{klass?.joinCode}</b></p> : (
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="border-b border-line text-left text-ink-3">
                <th className="py-2 pr-3 font-medium">Оқушы</th><th className="pr-3 font-medium">Ұпай</th><th className="pr-3 font-medium">Деңгей</th><th className="pr-3 font-medium">Сабақ</th><th className="pr-3 font-medium">Тест орт.</th><th className="pr-3 font-medium">Зертхана</th><th className="pr-3 font-medium">Белсенділік</th><th />
              </tr></thead>
              <tbody>
                {[...rows].sort((a, b) => b.points - a.points).map((r) => (
                  <tr key={r.user.id} className="border-b border-line/50 text-ink-2">
                    <td className="py-2 pr-3"><button onClick={() => setView(r)} className="flex items-center gap-2 text-left hover:text-ink"><Avatar name={r.user.fullName} hue={r.user.avatarHue} size={28} /><span><span className="block text-ink">{r.user.fullName}</span><span className="text-xs text-ink-4">{r.user.email}</span></span></button></td>
                    <td className="pr-3 font-semibold text-amber-300 tabular-nums">{r.points}</td>
                    <td className="pr-3 text-xs">{r.level}</td>
                    <td className="pr-3 tabular-nums">{r.lessons}</td>
                    <td className="pr-3 tabular-nums">{r.avgQuiz === null ? "—" : <span className={r.avgQuiz < 60 ? "text-red-300" : ""}>{r.avgQuiz}%</span>}</td>
                    <td className="pr-3 tabular-nums">{r.labs}/7</td>
                    <td className="pr-3 text-xs text-ink-4">{r.last ? timeAgo(r.last) : "—"}</td>
                    <td className="text-right"><button onClick={() => klass && ask(`${r.user.fullName} сыныптан шығарылсын ба?`, () => removeStudent(klass.id, r.user.id))} className="p-1 text-ink-4 hover:text-red-400" aria-label="Сыныптан шығару"><UserMinus className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card className="h-fit">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-ink"><UserPlus className="h-4 w-4 text-brand" /> Оқушы қосу</h3>
          <form onSubmit={submit} className="space-y-3">
            <Field label="Email" error={errs.email}><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="oqushy@mektep.kz" /></Field>
            {mode === "demo" && <Field label="Аты-жөні (жаңа оқушы болса)" error={errs.fullName}><Input value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} /></Field>}
            <Button type="submit" className="w-full" disabled={busy}>{busy ? "Қосылуда..." : "Қосу"}</Button>
          </form>
          <p className="mt-3 text-xs text-ink-4">{mode === "demo" ? "Демо режимде жаңа оқушы «demo123» құпиясөзімен жергілікті түрде құрылады." : "Оқушы платформада тіркелген болуы керек."}</p>
        </Card>
      </div>

      <Modal open={!!view} onClose={() => setView(null)} title={view?.user.fullName ?? ""} wide>
        {view && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Ұпай" value={view.points} icon={<GraduationCap className="h-5 w-5" />} color="#F5B940" sub={view.level} />
              <Stat label="Сабақ" value={view.lessons} icon={<BookOpen className="h-5 w-5" />} />
              <Stat label="Тест орт." value={view.avgQuiz === null ? "—" : `${view.avgQuiz}%`} icon={<ClipboardList className="h-5 w-5" />} color="#35C6E8" />
              <Stat label="Зертхана" value={`${view.labs}/7`} icon={<FileCheck2 className="h-5 w-5" />} color="#8B7CFF" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-semibold text-ink">Соңғы тесттер</p>
                {view.data.quizAttempts.length === 0 ? <p className="text-sm text-ink-4">Жоқ</p> : (
                  <ul className="space-y-1 text-sm">{[...view.data.quizAttempts].reverse().slice(0, 8).map((a) => <li key={a.id} className="flex justify-between gap-2 text-ink-2"><span className="truncate">{a.quizTitle}</span><span className={a.percent < 60 ? "text-red-300" : "text-brand"}>{a.percent}%</span></li>)}</ul>
                )}
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-ink">Соңғы белсенділік</p>
                {view.data.activity.length === 0 ? <p className="text-sm text-ink-4">Жоқ</p> : (
                  <ul className="space-y-1 text-sm">{view.data.activity.slice(0, 8).map((a) => <li key={a.id} className="flex justify-between gap-2 text-ink-2"><span className="truncate">{a.text}</span><span className="shrink-0 text-xs text-ink-4">{timeAgo(a.at)}</span></li>)}</ul>
                )}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-ink">Аяқталған сабақтар</p>
              <div className="flex flex-wrap gap-1.5">{view.data.completedLessons.length === 0 ? <span className="text-sm text-ink-4">Жоқ</span> : view.data.completedLessons.map((id) => <span key={id} className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-ink-2">{topics.find((t) => t.id === id)?.title ?? id}</span>)}</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ─── Тапсырмалар ─────────────────────────────────────────────────
const TYPE_LABEL: Record<AssignmentType, string> = { lesson: "Сабақ", quiz: "Тест", homework: "Үй жұмысы" };
function AssignmentsTab() {
  const ask = useConfirm();
  const { db, topics, createAssignment, deleteAssignment } = useStore();
  const { classes, assignments, quizzes, rowsFor } = useTeacherData();
  const inWeek = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const [f, setF] = useState({ classId: classes[0]?.id ?? "", type: "lesson" as AssignmentType, title: "", description: "", topicId: "", quizId: "", dueDate: inWeek });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const klass = classes.find((c) => c.id === f.classId);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = assignmentSchema.safeParse({ ...f, topicId: f.type === "lesson" ? f.topicId || undefined : undefined, quizId: f.type === "quiz" ? f.quizId || undefined : undefined });
    if (!r.success) return setErrs(fieldErrors(r.error));
    setErrs({});
    createAssignment(r.data);
    setF({ ...f, title: "", description: "", topicId: "", quizId: "" });
  };
  const doneCount = (a: Assignment) => {
    const rows = rowsFor(a.classId);
    return { done: rows.filter((r) => assignmentDone(a, r.user.id, db, r.data)).length, total: rows.length };
  };
  if (!classes.length) return <EmptyState icon={<ClipboardList className="h-8 w-8" />} title="Алдымен сынып құрыңыз" />;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-3">
        {assignments.length === 0 && <EmptyState icon={<ClipboardList className="h-8 w-8" />} title="Тапсырма жоқ" text="Оң жақтағы формамен тапсырма беріңіз." />}
        {[...assignments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((a) => {
          const c = doneCount(a);
          const overdue = a.dueDate < new Date().toISOString().slice(0, 10);
          return (
            <Card key={a.id} className="flex flex-wrap items-center gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><Badge color={a.type === "lesson" ? "#20C997" : a.type === "quiz" ? "#35C6E8" : "#F5B940"}>{TYPE_LABEL[a.type]}</Badge><span className="text-xs text-ink-4">{classes.find((x) => x.id === a.classId)?.name}</span></div>
                <p className="mt-1 font-semibold text-ink">{a.title}</p>
                {a.description && <p className="line-clamp-2 text-sm text-ink-3">{a.description}</p>}
                <p className={cn("mt-1 text-xs", overdue ? "text-red-300" : "text-ink-4")}>Мерзімі: {formatDate(a.dueDate)}{overdue && " · мерзімі өтті"}</p>
              </div>
              <div className="text-center"><p className="font-display text-2xl font-bold text-ink">{c.done}/{c.total}</p><p className="text-xs text-ink-4">орындады</p></div>
              <button onClick={() => ask(`«${a.title}» тапсырмасын өшіресіз бе?`, () => deleteAssignment(a.id))} className="p-1 text-ink-4 hover:text-red-400" aria-label="Тапсырманы өшіру"><Trash2 className="h-4 w-4" /></button>
            </Card>
          );
        })}
      </div>
      <Card className="h-fit">
        <h3 className="mb-3 font-semibold text-ink">Жаңа тапсырма</h3>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Сынып" error={errs.classId}><Select value={f.classId} onChange={(e) => setF({ ...f, classId: e.target.value, topicId: "" })}>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="Түрі"><Select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as AssignmentType })}>{(Object.keys(TYPE_LABEL) as AssignmentType[]).map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</Select></Field>
          {f.type === "lesson" && (
            <Field label="Сабақ" error={errs.topicId}>
              <Select value={f.topicId} onChange={(e) => { const t = topics.find((x) => x.id === e.target.value); setF({ ...f, topicId: e.target.value, title: f.title || (t ? `«${t.title}» сабағын оқу` : "") }); }}>
                <option value="">Таңдаңыз</option>
                {topics.filter((t) => !klass || t.grade === klass.grade).map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </Select>
            </Field>
          )}
          {f.type === "quiz" && (
            <Field label="Тест" error={errs.quizId} hint={quizzes.length ? undefined : "Алдымен «Тесттер» бөлімінде тест құрыңыз"}>
              <Select value={f.quizId} onChange={(e) => { const q = quizzes.find((x) => x.id === e.target.value); setF({ ...f, quizId: e.target.value, title: f.title || (q?.title ?? "") }); }}>
                <option value="">Таңдаңыз</option>
                {quizzes.map((q) => <option key={q.id} value={q.id}>{q.title} ({q.questions.length})</option>)}
              </Select>
            </Field>
          )}
          <Field label="Атауы" error={errs.title}><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="Сипаттама" error={errs.description}><Textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder={f.type === "homework" ? "Оқушы не жазуы/жасауы керек?" : "Қосымша нұсқау (міндетті емес)"} /></Field>
          <Field label="Мерзімі" error={errs.dueDate}><Input type="date" value={f.dueDate} onChange={(e) => setF({ ...f, dueDate: e.target.value })} /></Field>
          <Button type="submit" className="w-full"><Plus className="h-4 w-4" /> Тапсырма беру</Button>
        </form>
      </Card>
    </div>
  );
}

// ─── Тесттер ─────────────────────────────────────────────────────
function QuizzesTab() {
  const ask = useConfirm();
  const { deleteQuiz } = useStore();
  const { quizzes } = useTeacherData();
  const [edit, setEdit] = useState<CustomQuiz | "new" | null>(null);
  if (edit) return <QuizBuilder key={edit === "new" ? "new" : edit.id} initial={edit === "new" ? undefined : edit} onDone={() => setEdit(null)} />;
  return (
    <div className="space-y-4">
      <Button onClick={() => setEdit("new")}><Plus className="h-4 w-4" /> Жаңа тест құрастыру</Button>
      {quizzes.length === 0 ? <EmptyState icon={<ClipboardList className="h-8 w-8" />} title="Тест жоқ" text="Өз сұрақтарыңыздан немесе сұрақтар банкінен тест құрастырыңыз." /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quizzes.map((q) => (
            <Card key={q.id} className="flex flex-col">
              <h3 className="font-semibold text-ink">{q.title}</h3>
              <p className="text-sm text-ink-3">{q.grade}-сынып · {q.questions.length} сұрақ</p>
              <p className="mt-1 flex-1 text-xs text-ink-4">Құрылды: {formatDate(q.createdAt)}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setEdit(q)}><Pencil className="h-4 w-4" /> Өңдеу</Button>
                <Link href={`/bio-quiz?quiz=custom:${q.id}`} className="inline-flex items-center rounded-xl border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink">Алдын ала көру</Link>
                <Button size="sm" variant="ghost" onClick={() => ask(`«${q.title}» тестін өшіресіз бе?`, () => deleteQuiz(q.id))}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Жіберілген жұмыстар ─────────────────────────────────────────
function SubmissionsTab() {
  const { db, gradeSubmission } = useStore();
  const { assignments } = useTeacherData();
  const [filter, setFilter] = useState<"submitted" | "graded" | "all">("submitted");
  const [open, setOpen] = useState<string | null>(null);
  const [g, setG] = useState({ score: "", feedback: "" });
  const [err, setErr] = useState<string | null>(null);
  const subs = db.submissions.filter((s) => assignments.some((a) => a.id === s.assignmentId) && (filter === "all" || s.status === filter)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const cur = db.submissions.find((s) => s.id === open);
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {([["submitted", "Тексерілмеген"], ["graded", "Бағаланған"], ["all", "Барлығы"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={cn("rounded-xl border px-3 py-1.5 text-sm", filter === k ? "border-brand bg-brand/15 text-ink" : "border-line text-ink-3")}>{l}</button>
        ))}
      </div>
      {subs.length === 0 ? <EmptyState icon={<FileCheck2 className="h-8 w-8" />} title="Жұмыс жоқ" text="Оқушылар үй жұмысын жібергенде осында пайда болады." /> : (
        <div className="space-y-3">
          {subs.map((s) => {
            const a = assignments.find((x) => x.id === s.assignmentId);
            const u = db.users.find((x) => x.id === s.studentId);
            return (
              <Card key={s.id} className="flex flex-wrap items-center gap-3">
                {u && <Avatar name={u.fullName} hue={u.avatarHue} size={36} />}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink">{u?.fullName ?? "Оқушы"} <span className="text-sm font-normal text-ink-4">· {a?.title}</span></p>
                  <p className="line-clamp-1 text-sm text-ink-3">{s.content}</p>
                  <p className="text-xs text-ink-4">{formatDate(s.submittedAt, true)}</p>
                </div>
                {s.status === "graded" ? <Badge color="#20C997">{s.score}/100</Badge> : <Badge color="#F5B940">Тексерілмеген</Badge>}
                <Button size="sm" variant="secondary" onClick={() => { setOpen(s.id); setG({ score: s.score?.toString() ?? "", feedback: s.feedback ?? "" }); setErr(null); }}>{s.status === "graded" ? "Қарау" : "Бағалау"}</Button>
              </Card>
            );
          })}
        </div>
      )}
      <Modal open={!!cur} onClose={() => setOpen(null)} title="Жұмысты бағалау" wide>
        {cur && (
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const n = Number(g.score);
            if (g.score === "" || !Number.isInteger(n) || n < 0 || n > 100) return setErr("Бағаны 0–100 аралығында бүтін санмен қойыңыз");
            gradeSubmission(cur.id, n, g.feedback.trim());
            setOpen(null);
          }}>
            <div className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-bg2 p-4 text-sm text-ink-2">{cur.content}</div>
            <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
              <Field label="Балл (0–100)" error={err ?? undefined}><Input type="number" min={0} max={100} value={g.score} onChange={(e) => setG({ ...g, score: e.target.value })} /></Field>
              <Field label="Пікір"><Textarea value={g.feedback} onChange={(e) => setG({ ...g, feedback: e.target.value })} placeholder="Жақсы жақтары мен жетілдіру ұсыныстары" /></Field>
            </div>
            <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setOpen(null)}>Жабу</Button><Button type="submit">Бағаны сақтау</Button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}

// ─── Статистика ──────────────────────────────────────────────────
function StatsTab({ classId, setClassId }: { classId: string; setClassId: (id: string) => void }) {
  const { topics } = useStore();
  const { classes, rowsFor } = useTeacherData();
  const klass = classes.find((c) => c.id === classId);
  const rows = klass ? rowsFor(klass.id) : [];
  const [metric, setMetric] = useState<"points" | "avgQuiz" | "lessons">("points");
  const METRIC = { points: "BIO POINTS", avgQuiz: "Орташа тест, %", lessons: "Аяқталған сабақ" };
  const chart = [...rows].map((r) => ({ name: r.user.fullName.split(" ")[0], value: r[metric] ?? 0 })).sort((a, b) => b.value - a.value);
  const topicAgg = useMemo(() => {
    const m = new Map<string, { c: number; t: number }>();
    rows.forEach((r) => r.data.quizAttempts.forEach((a) => Object.entries(a.topicBreakdown ?? {}).forEach(([id, v]) => {
      const cur = m.get(id) ?? { c: 0, t: 0 };
      m.set(id, { c: cur.c + v.correct, t: cur.t + v.total });
    })));
    return [...m.entries()].map(([id, v]) => ({ id, title: topics.find((t) => t.id === id)?.title ?? id, percent: Math.round((v.c / Math.max(1, v.t)) * 100) })).filter((x) => topics.some((t) => t.id === x.id)).sort((a, b) => a.percent - b.percent);
  }, [rows, topics]);
  if (!classes.length) return <EmptyState icon={<BarChart3 className="h-8 w-8" />} title="Алдымен сынып құрыңыз" />;
  const avg = (k: "points" | "lessons") => rows.length ? Math.round(rows.reduce((s, r) => s + r[k], 0) / rows.length) : 0;
  const quizAvgs = rows.filter((r) => r.avgQuiz !== null).map((r) => r.avgQuiz!);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={classId} onChange={(e) => setClassId(e.target.value)} className="!w-auto" aria-label="Сынып">{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Button variant="secondary" size="sm" disabled={!rows.length} onClick={() => klass && exportCsv(`${klass.name}-statistika`, rows)}><Download className="h-4 w-4" /> CSV экспорт</Button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Оқушылар" value={rows.length} icon={<Users className="h-5 w-5" />} />
        <Stat label="Орташа ұпай" value={avg("points")} icon={<GraduationCap className="h-5 w-5" />} color="#F5B940" />
        <Stat label="Орташа тест" value={quizAvgs.length ? `${Math.round(quizAvgs.reduce((a, b) => a + b, 0) / quizAvgs.length)}%` : "—"} icon={<ClipboardList className="h-5 w-5" />} color="#35C6E8" />
        <Stat label="Орташа сабақ" value={avg("lessons")} icon={<BookOpen className="h-5 w-5" />} color="#8B7CFF" />
      </div>
      {rows.length === 0 ? <EmptyState icon={<BarChart3 className="h-8 w-8" />} title="Сыныпта оқушы жоқ" /> : (
        <div className="grid gap-5 xl:grid-cols-2">
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-ink">Оқушыларды салыстыру</h3>
              <Select value={metric} onChange={(e) => setMetric(e.target.value as typeof metric)} className="!w-auto" aria-label="Көрсеткіш">{Object.entries(METRIC).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
            </div>
            <div style={{ height: Math.max(200, chart.length * 34) }}>
              <ResponsiveContainer>
                <BarChart data={chart} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke={GRID} horizontal={false} />
                  <XAxis type="number" {...AXIS} domain={metric === "avgQuiz" ? [0, 100] : [0, "auto"]} />
                  <YAxis type="category" dataKey="name" {...AXIS} width={90} />
                  <Tooltip {...TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.04)" }} formatter={(v) => [v, METRIC[metric]]} />
                  <Bar dataKey="value" fill={SERIES[0]} radius={[0, 4, 4, 0]} maxBarSize={24} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <h3 className="mb-1 font-display text-lg font-semibold text-ink">Сынып бойынша қиын тақырыптар</h3>
            <p className="mb-3 text-xs text-ink-4">Барлық оқушылардың дұрыс жауаптар үлесі, ең төменінен</p>
            {topicAgg.length === 0 ? <p className="text-sm text-ink-3">Тест нәтижелері әлі жоқ.</p> : (
              <ul className="space-y-2">
                {topicAgg.slice(0, 10).map((t) => (
                  <li key={t.id}>
                    <div className="flex justify-between text-sm"><Link href={`/bio-class/lesson/${t.id}`} className="truncate text-ink-2 hover:text-ink">{t.title}</Link><span className={cn("tabular-nums", t.percent < 60 ? "text-red-300" : "text-ink")}>{t.percent}%</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${t.percent}%`, background: t.percent < 60 ? SERIES[3] : SERIES[0] }} /></div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── Тақырыптар ──────────────────────────────────────────────────
function TopicsTab() {
  const ask = useConfirm();
  const { topics, addCustomTopic, deleteCustomTopic, db } = useStore();
  const [grade, setGrade] = useState<Grade>(8);
  const [f, setF] = useState({ title: "", section: "Мұғалім қосқан", summary: "", objectives: "", terms: "" });
  const [err, setErr] = useState<string | null>(null);
  const list = topics.filter((t) => t.grade === grade).sort((a, b) => a.order - b.order);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const summary = f.summary.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
    const objectives = f.objectives.split("\n").map((s) => s.trim()).filter(Boolean);
    if (f.title.trim().length < 3) return setErr("Атауы кемінде 3 таңба");
    if (!summary.length) return setErr("Теориялық мәтінді жазыңыз");
    if (!objectives.length) return setErr("Кемінде бір оқу мақсатын жазыңыз");
    const keyTerms = f.terms.split("\n").map((l) => l.split(/\s+[—-]\s+/)).filter((p) => p.length >= 2 && p[0].trim()).map(([term, ...rest]) => ({ term: term.trim(), def: rest.join(" — ").trim() }));
    setErr(null);
    addCustomTopic({ grade, order: 100 + list.length, title: f.title.trim(), section: f.section.trim() || "Мұғалім қосқан", summary, objectives, keyTerms, facts: [] });
    setF({ title: "", section: f.section, summary: "", objectives: "", terms: "" });
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">{GRADES.map((g) => <button key={g} onClick={() => setGrade(g)} className={cn("rounded-xl border px-3 py-1.5 text-sm", grade === g ? "border-brand bg-brand/15 text-ink" : "border-line text-ink-3")}>{g}-сынып</button>)}</div>
        <ul className="divide-y divide-line/60">
          {list.map((t) => (
            <li key={t.id} className="flex items-center gap-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-ink">{t.title} {t.custom && <Badge color="#8B7CFF" className="ml-1">өз тақырыбым</Badge>}{db.topicOverrides[t.id] && <Badge color="#35C6E8" className="ml-1">өңделген</Badge>}</p>
                <p className="text-xs text-ink-4">{t.section}</p>
              </div>
              <Link href={`/bio-class/lesson/${t.id}`} className="text-sm text-cyan hover:underline">Ашу / өңдеу</Link>
              {t.custom && <button onClick={() => ask(`«${t.title}» тақырыбын өшіресіз бе?`, () => deleteCustomTopic(t.id))} className="p-1 text-ink-4 hover:text-red-400" aria-label="Тақырыпты өшіру"><Trash2 className="h-4 w-4" /></button>}
            </li>
          ))}
        </ul>
      </Card>
      <Card className="h-fit">
        <h3 className="mb-3 font-semibold text-ink">{grade}-сыныпқа жаңа тақырып</h3>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Атауы"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="Бөлім"><Input value={f.section} onChange={(e) => setF({ ...f, section: e.target.value })} /></Field>
          <Field label="Оқу мақсаттары (әр жолға бір)"><Textarea value={f.objectives} onChange={(e) => setF({ ...f, objectives: e.target.value })} placeholder="8.1.2.1 — ..." /></Field>
          <Field label="Теория (абзацтарды бос жолмен бөліңіз)"><Textarea value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} className="min-h-[140px]" /></Field>
          <Field label="Негізгі ұғымдар (әр жолға «ұғым — анықтама»)"><Textarea value={f.terms} onChange={(e) => setF({ ...f, terms: e.target.value })} /></Field>
          {err && <p className="text-sm text-red-300">{err}</p>}
          <Button type="submit" className="w-full"><Plus className="h-4 w-4" /> Тақырып қосу</Button>
        </form>
      </Card>
    </div>
  );
}

function TeacherCabinet() {
  const params = useSearchParams();
  const router = useRouter();
  const { classes } = useTeacherData();
  const initial = params.get("tab") as Tab | null;
  const [tab, setTabState] = useState<Tab>(initial && TABS.includes(initial) ? initial : "classes");
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const cid = classes.some((c) => c.id === classId) ? classId : classes[0]?.id ?? "";
  const setTab = (t: Tab) => { setTabState(t); router.replace(`/teacher?tab=${t}`, { scroll: false }); };
  return (
    <div>
      <PageHeader title="Мұғалім кабинеті" subtitle="Сыныптар, оқушылар, тапсырмалар, тесттер, бағалау, статистика және оқу мазмұны" icon={<School className="h-7 w-7" />} color="#20C997" />
      <Tabs className="mb-5" value={tab} onChange={setTab} tabs={[
        { id: "classes", label: "Сыныптар", icon: <School className="h-4 w-4" /> },
        { id: "students", label: "Оқушылар", icon: <Users className="h-4 w-4" /> },
        { id: "assignments", label: "Тапсырмалар", icon: <ClipboardList className="h-4 w-4" /> },
        { id: "quizzes", label: "Тесттер", icon: <FileCheck2 className="h-4 w-4" /> },
        { id: "submissions", label: "Жұмыстар", icon: <Pencil className="h-4 w-4" /> },
        { id: "stats", label: "Статистика", icon: <BarChart3 className="h-4 w-4" /> },
        { id: "topics", label: "Тақырыптар", icon: <Library className="h-4 w-4" /> },
      ]} />
      {tab === "classes" && <ClassesTab onOpen={(id) => { setClassId(id); setTab("students"); }} />}
      {tab === "students" && <StudentsTab classId={cid} setClassId={setClassId} />}
      {tab === "assignments" && <AssignmentsTab />}
      {tab === "quizzes" && <QuizzesTab />}
      {tab === "submissions" && <SubmissionsTab />}
      {tab === "stats" && <StatsTab classId={cid} setClassId={setClassId} />}
      {tab === "topics" && <TopicsTab />}
    </div>
  );
}

export default function TeacherPage() {
  return (
    <RoleGuard roles={["teacher", "admin"]}>
      <Suspense><TeacherCabinet /></Suspense>
    </RoleGuard>
  );
}
