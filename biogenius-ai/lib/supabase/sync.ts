// ─── Supabase синхрондау қабаты ───────────────────────────────────
// Интерфейс жергілікті күйден (local-first) жұмыс істейді; Supabase
// бапталған болса, әр өзгеріс осы функциялар арқылы дерекқорға жазылады,
// ал кіргенде деректер дерекқордан жүктеледі.

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Assignment, ClassRoom, CustomQuiz, DB, Grade, LabResult, LocalUser, PointEntry, Question,
  QuizAttempt, ResearchProject, StudentData, Submission, Topic, TopicOverride, UserProfile,
} from "../types";
import { emptyStudentData } from "../seed";

type Row = Record<string, unknown>;

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? ([] as unknown)) as T;
}

export function profileFromRow(r: Row): LocalUser {
  return {
    id: r.id as string,
    email: r.email as string,
    fullName: r.full_name as string,
    role: r.role as UserProfile["role"],
    grade: Number(r.grade) as Grade,
    school: (r.school as string) ?? undefined,
    avatarHue: Number(r.avatar_hue ?? 160),
    createdAt: r.created_at as string,
    passwordHash: "",
  };
}

async function loadStudentData(sb: SupabaseClient, userIds: string[]): Promise<Record<string, StudentData>> {
  const out: Record<string, StudentData> = {};
  userIds.forEach((id) => (out[id] = emptyStudentData()));
  if (!userIds.length) return out;
  const [lp, pts, qa, labs, research, state] = await Promise.all([
    sb.from("lesson_progress").select("*").in("user_id", userIds),
    sb.from("student_points").select("*").in("user_id", userIds).order("created_at"),
    sb.from("quiz_attempts").select("*").in("user_id", userIds).order("created_at"),
    sb.from("lab_results").select("*").in("user_id", userIds).order("created_at"),
    sb.from("research_projects").select("*").in("user_id", userIds),
    sb.from("user_state").select("*").in("user_id", userIds),
  ]);
  must<Row[]>(lp).forEach((r) => out[r.user_id as string]?.completedLessons.push(r.topic_id as string));
  must<Row[]>(pts).forEach((r) =>
    out[r.user_id as string]?.points.push({ key: r.source_key as string, source: r.source as PointEntry["source"], points: Number(r.points), label: r.label as string, at: r.created_at as string }),
  );
  must<Row[]>(qa).forEach((r) =>
    out[r.user_id as string]?.quizAttempts.push({
      id: r.id as string, quizId: r.quiz_id as string, quizTitle: r.quiz_title as string, grade: (r.grade as Grade) ?? undefined,
      topicIds: (r.topic_ids as string[]) ?? [], score: Number(r.score), total: Number(r.total), percent: Number(r.percent),
      durationSec: Number(r.duration_sec), at: r.created_at as string, topicBreakdown: (r.topic_breakdown as QuizAttempt["topicBreakdown"]) ?? {},
    }),
  );
  must<Row[]>(labs).forEach((r) =>
    out[r.user_id as string]?.labResults.push({ id: r.id as string, labId: r.lab_id as string, labTitle: r.lab_title as string, rows: (r.rows as LabResult["rows"]) ?? [], conclusion: r.conclusion as string, at: r.created_at as string }),
  );
  must<Row[]>(research).forEach((r) =>
    out[r.user_id as string]?.research.push({
      id: r.id as string, title: r.title as string, question: r.question as string, hypothesis: r.hypothesis as string,
      objectives: r.objectives as string, methodology: r.methodology as string, data: (r.data as ResearchProject["data"]) ?? [],
      results: r.results as string, conclusion: r.conclusion as string, status: r.status as ResearchProject["status"],
      createdAt: r.created_at as string, updatedAt: r.updated_at as string,
    }),
  );
  must<Row[]>(state).forEach((r) => {
    const d = out[r.user_id as string];
    if (!d) return;
    d.questProgress = (r.quest_progress as Record<string, number>) ?? {};
    d.flags = (r.flags as Record<string, boolean>) ?? {};
    d.activity = (r.activity as StudentData["activity"]) ?? [];
  });
  return out;
}

/** Кіргеннен кейін барлық қолжетімді деректерді жүктеу (RLS шектейді) */
export async function pullAll(sb: SupabaseClient, userId: string): Promise<Partial<DB>> {
  const me = profileFromRow(must<Row>(await sb.from("profiles").select("*").eq("id", userId).single()));
  const classesRows = must<Row[]>(await sb.from("classes").select("*"));
  const memberRows = must<Row[]>(await sb.from("students").select("*"));
  const classes: ClassRoom[] = classesRows.map((c) => ({
    id: c.id as string, name: c.name as string, grade: Number(c.grade) as Grade, teacherId: c.teacher_id as string,
    joinCode: c.join_code as string, createdAt: c.created_at as string,
    studentIds: memberRows.filter((m) => m.class_id === c.id).map((m) => m.student_id as string),
  }));
  const profiles = must<Row[]>(await sb.from("profiles").select("*")).map(profileFromRow);
  const visibleStudents = profiles.filter((p) => p.role === "student").map((p) => p.id);
  const data = await loadStudentData(sb, Array.from(new Set([userId, ...visibleStudents])));
  const chat = must<Row[]>(await sb.from("ai_messages").select("*").eq("user_id", userId).order("created_at"));
  data[userId].chat = chat.map((r) => ({ id: r.id as string, role: r.role as "user" | "assistant", content: r.content as string, at: r.created_at as string, mode: (r.mode as "live" | "demo") ?? undefined }));

  const assignments: Assignment[] = must<Row[]>(await sb.from("assignments").select("*")).map((a) => ({
    id: a.id as string, classId: a.class_id as string, teacherId: a.teacher_id as string, type: a.type as Assignment["type"],
    title: a.title as string, description: a.description as string, topicId: (a.topic_id as string) ?? undefined,
    quizId: (a.quiz_id as string) ?? undefined, dueDate: a.due_date as string, createdAt: a.created_at as string,
  }));
  const submissions: Submission[] = must<Row[]>(await sb.from("submissions").select("*")).map((s) => ({
    id: s.id as string, assignmentId: s.assignment_id as string, studentId: s.student_id as string, content: s.content as string,
    submittedAt: s.submitted_at as string, status: s.status as Submission["status"], score: (s.score as number) ?? undefined, feedback: (s.feedback as string) ?? undefined,
  }));
  const quizRows = must<Row[]>(await sb.from("quizzes").select("*, questions(*)"));
  const quizzes: CustomQuiz[] = quizRows.map((q) => ({
    id: q.id as string, teacherId: q.teacher_id as string, title: q.title as string, grade: Number(q.grade) as Grade,
    topicId: (q.topic_id as string) ?? undefined, createdAt: q.created_at as string,
    questions: ((q.questions as Row[]) ?? []).sort((a, b) => Number(a.ord) - Number(b.ord)).map((x) => ({ ...(x.payload as Question), id: x.id as string })),
  }));

  const topicRows = must<Row[]>(await sb.from("topics").select("*, lessons(*)"));
  const topicOverrides: Record<string, TopicOverride> = {};
  const customTopics: Topic[] = [];
  topicRows.forEach((t) => {
    const lesson = (Array.isArray(t.lessons) ? t.lessons[0] : t.lessons) as Row | undefined;
    if (t.is_custom) {
      customTopics.push({
        id: t.id as string, grade: Number(t.grade) as Grade, order: Number(t.ord), title: t.title as string, section: t.section as string,
        summary: (lesson?.summary as string[]) ?? [], objectives: (lesson?.objectives as string[]) ?? [],
        keyTerms: (lesson?.key_terms as Topic["keyTerms"]) ?? [], facts: (lesson?.facts as string[]) ?? [], questions: [], custom: true,
      });
    } else {
      topicOverrides[t.id as string] = {
        title: t.title as string,
        summary: (lesson?.summary as string[])?.length ? (lesson?.summary as string[]) : undefined,
        objectives: (lesson?.objectives as string[])?.length ? (lesson?.objectives as string[]) : undefined,
      };
    }
  });

  const users = profiles.some((p) => p.id === me.id) ? profiles : [me, ...profiles];
  return { users, data, classes, assignments, submissions, quizzes, topicOverrides, customTopics, sessionUserId: userId };
}

// ─── Жазу операциялары ──────────────────────────────────────────
export const push = {
  async profile(sb: SupabaseClient, u: UserProfile) {
    must(await sb.from("profiles").update({ full_name: u.fullName, grade: u.grade, school: u.school ?? null, avatar_hue: u.avatarHue }).eq("id", u.id));
  },
  async lesson(sb: SupabaseClient, userId: string, topicId: string) {
    must(await sb.from("lesson_progress").upsert({ user_id: userId, topic_id: topicId }, { onConflict: "user_id,topic_id", ignoreDuplicates: true }));
  },
  async points(sb: SupabaseClient, userId: string, e: PointEntry) {
    const res = await sb.from("student_points").insert({ user_id: userId, source_key: e.key, source: e.source, points: e.points, label: e.label, created_at: e.at });
    // 23505 = unique_violation: ұпай бұрын берілген — қалыпты жағдай
    if (res.error && (res.error as { code?: string }).code !== "23505") throw new Error(res.error.message);
  },
  async quizAttempt(sb: SupabaseClient, userId: string, a: QuizAttempt) {
    must(await sb.from("quiz_attempts").insert({
      id: a.id, user_id: userId, quiz_id: a.quizId, quiz_title: a.quizTitle, grade: a.grade ?? null, topic_ids: a.topicIds,
      score: a.score, total: a.total, percent: a.percent, duration_sec: a.durationSec, topic_breakdown: a.topicBreakdown, created_at: a.at,
    }));
  },
  async lab(sb: SupabaseClient, userId: string, l: LabResult) {
    must(await sb.from("lab_results").insert({ id: l.id, user_id: userId, lab_id: l.labId, lab_title: l.labTitle, rows: l.rows, conclusion: l.conclusion, created_at: l.at }));
  },
  async research(sb: SupabaseClient, userId: string, r: ResearchProject) {
    must(await sb.from("research_projects").upsert({
      id: r.id, user_id: userId, title: r.title, question: r.question, hypothesis: r.hypothesis, objectives: r.objectives,
      methodology: r.methodology, data: r.data, results: r.results, conclusion: r.conclusion, status: r.status,
      created_at: r.createdAt, updated_at: r.updatedAt,
    }));
  },
  async deleteResearch(sb: SupabaseClient, id: string) {
    must(await sb.from("research_projects").delete().eq("id", id));
  },
  async state(sb: SupabaseClient, userId: string, d: StudentData) {
    must(await sb.from("user_state").upsert({ user_id: userId, quest_progress: d.questProgress, flags: d.flags, activity: d.activity.slice(0, 40), updated_at: new Date().toISOString() }));
  },
  async achievements(sb: SupabaseClient, userId: string, ids: string[]) {
    if (!ids.length) return;
    must(await sb.from("achievements").upsert(ids.map((a) => ({ user_id: userId, achievement_id: a })), { onConflict: "user_id,achievement_id", ignoreDuplicates: true }));
  },
  async chat(sb: SupabaseClient, userId: string, m: { id: string; role: string; content: string; mode?: string; at: string }) {
    must(await sb.from("ai_messages").insert({ id: m.id, user_id: userId, role: m.role, content: m.content.slice(0, 8000), mode: m.mode ?? null, created_at: m.at }));
  },
  async clearChat(sb: SupabaseClient, userId: string) {
    must(await sb.from("ai_messages").delete().eq("user_id", userId));
  },
  async klass(sb: SupabaseClient, c: ClassRoom) {
    must(await sb.from("classes").upsert({ id: c.id, teacher_id: c.teacherId, name: c.name, grade: c.grade, join_code: c.joinCode, created_at: c.createdAt }));
  },
  async deleteClass(sb: SupabaseClient, id: string) {
    must(await sb.from("classes").delete().eq("id", id));
  },
  async addStudentByEmail(sb: SupabaseClient, classId: string, email: string): Promise<string> {
    const res = await sb.rpc("add_student_by_email", { p_class: classId, p_email: email });
    if (res.error) throw new Error(res.error.message);
    return res.data as string;
  },
  async removeStudent(sb: SupabaseClient, classId: string, studentId: string) {
    must(await sb.from("students").delete().eq("class_id", classId).eq("student_id", studentId));
  },
  async joinClass(sb: SupabaseClient, code: string): Promise<string> {
    const res = await sb.rpc("join_class", { p_code: code });
    if (res.error) throw new Error(res.error.message);
    return res.data as string;
  },
  async assignment(sb: SupabaseClient, a: Assignment) {
    must(await sb.from("assignments").upsert({
      id: a.id, class_id: a.classId, teacher_id: a.teacherId, type: a.type, title: a.title, description: a.description,
      topic_id: a.topicId ?? null, quiz_id: a.quizId ?? null, due_date: a.dueDate, created_at: a.createdAt,
    }));
  },
  async deleteAssignment(sb: SupabaseClient, id: string) {
    must(await sb.from("assignments").delete().eq("id", id));
  },
  async submission(sb: SupabaseClient, s: Submission) {
    must(await sb.from("submissions").upsert({
      id: s.id, assignment_id: s.assignmentId, student_id: s.studentId, content: s.content, status: s.status,
      score: s.score ?? null, feedback: s.feedback ?? null, submitted_at: s.submittedAt,
    }));
  },
  async quiz(sb: SupabaseClient, q: CustomQuiz) {
    must(await sb.from("quizzes").upsert({ id: q.id, teacher_id: q.teacherId, title: q.title, grade: q.grade, topic_id: q.topicId ?? null, created_at: q.createdAt }));
    must(await sb.from("questions").delete().eq("quiz_id", q.id));
    if (q.questions.length)
      must(await sb.from("questions").insert(q.questions.map((x, i) => ({ id: x.id, quiz_id: q.id, ord: i, type: x.type, payload: x }))));
  },
  async deleteQuiz(sb: SupabaseClient, id: string) {
    must(await sb.from("quizzes").delete().eq("id", id));
  },
  async topic(sb: SupabaseClient, userId: string, t: Topic, custom: boolean) {
    must(await sb.from("topics").upsert({ id: t.id, grade: t.grade, ord: t.order, title: t.title, section: t.section, is_custom: custom, created_by: userId, updated_at: new Date().toISOString() }));
    must(await sb.from("lessons").upsert({ topic_id: t.id, summary: t.summary, objectives: t.objectives, key_terms: t.keyTerms, facts: t.facts, updated_by: userId, updated_at: new Date().toISOString() }, { onConflict: "topic_id" }));
  },
  async deleteTopic(sb: SupabaseClient, id: string) {
    must(await sb.from("topics").delete().eq("id", id));
  },
  async role(sb: SupabaseClient, userId: string, role: UserProfile["role"]) {
    must(await sb.from("profiles").update({ role }).eq("id", userId));
  },
};
