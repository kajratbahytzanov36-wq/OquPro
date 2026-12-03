"use client";
// ─── BIOGENIUS AI: қолданба күйі ─────────────────────────────────
// Демо режим: барлық деректер браузердің localStorage-інде.
// Supabase режимі: аутентификация Supabase арқылы, деректер дерекқорға
// синхрондалады (lib/supabase/sync.ts), localStorage — тек кэш.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { TOPICS } from "@/data/curriculum";
import { earnedAchievements, tryAward } from "./points";
import { createSeedDb, DEMO_IDS, emptyStudentData } from "./seed";
import { getSupabase, isSupabaseConfigured } from "./supabase/client";
import { pullAll, push } from "./supabase/sync";
import type {
  ActivityItem, Assignment, PointEntry, ChatMessage, ClassRoom, CustomQuiz, DB, Grade, LabResult, Lang, LocalUser, PointSource,
  QuizAttempt, ResearchProject, Role, StudentData, Submission, Topic, TopicOverride, UserProfile,
} from "./types";
import { nowIso, uid } from "./utils";

const STORAGE_KEY = "biogenius.db.v1";

export type Mode = "demo" | "supabase";
export type Result = { ok: true } | { ok: false; error: string };
export interface Toast {
  id: string;
  text: string;
  tone: "success" | "info" | "error" | "points";
}

async function hashPassword(pw: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`biogenius:${pw}`));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function loadDb(): DB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DB;
      if (parsed?.version === 1 && Array.isArray(parsed.users)) return parsed;
    }
  } catch {
    /* бүлінген кэш — қайта құрамыз */
  }
  return createSeedDb();
}

function saveDb(db: DB) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    /* жад толы немесе жеке режим */
  }
}

export function mergeTopics(db: Pick<DB, "topicOverrides" | "customTopics">): Topic[] {
  const base = TOPICS.map((t) => {
    const o = db.topicOverrides[t.id];
    return o ? { ...t, title: o.title ?? t.title, summary: o.summary ?? t.summary, objectives: o.objectives ?? t.objectives } : t;
  });
  return [...base, ...db.customTopics];
}

interface StoreApi {
  ready: boolean;
  mode: Mode;
  db: DB;
  user: UserProfile | null;
  data: StudentData;
  topics: Topic[];
  toasts: Toast[];
  toast: (text: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: string) => void;
  // аутентификация
  login: (email: string, password: string) => Promise<Result>;
  register: (p: { fullName: string; email: string; password: string; role: "student" | "teacher"; grade: Grade; school?: string }) => Promise<Result>;
  demoLogin: (role: Role) => void;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<UserProfile, "fullName" | "grade" | "school" | "avatarHue">>) => void;
  setLang: (l: Lang) => void;
  resetDemo: () => void;
  // оқушы
  completeLesson: (topicId: string, title: string) => boolean;
  recordQuiz: (a: Omit<QuizAttempt, "id" | "at">) => { awarded: boolean };
  recordLab: (l: Omit<LabResult, "id" | "at">) => { awarded: boolean };
  saveResearch: (r: ResearchProject) => { awarded: boolean };
  deleteResearch: (id: string) => void;
  completeQuestLevel: (gameId: string, level: number, title: string) => { awarded: boolean };
  claimChallenge: (key: string, label: string) => { awarded: boolean };
  setFlag: (flag: string) => void;
  addChat: (m: Omit<ChatMessage, "id" | "at">) => ChatMessage;
  clearChat: () => void;
  joinClass: (code: string) => Promise<Result>;
  submitAssignment: (assignmentId: string, content: string) => void;
  // мұғалім
  createClass: (name: string, grade: Grade) => ClassRoom;
  deleteClass: (id: string) => void;
  addStudent: (classId: string, p: { fullName?: string; email: string }) => Promise<Result>;
  removeStudent: (classId: string, studentId: string) => void;
  createAssignment: (a: Omit<Assignment, "id" | "createdAt" | "teacherId">) => void;
  deleteAssignment: (id: string) => void;
  gradeSubmission: (id: string, score: number, feedback: string) => void;
  saveQuiz: (q: Omit<CustomQuiz, "teacherId" | "createdAt"> & { createdAt?: string }) => void;
  deleteQuiz: (id: string) => void;
  saveTopicOverride: (topicId: string, o: TopicOverride) => void;
  addCustomTopic: (t: Omit<Topic, "id" | "questions" | "custom">) => void;
  deleteCustomTopic: (id: string) => void;
  // әкімші
  setUserRole: (userId: string, role: Role) => void;
}

const Ctx = createContext<StoreApi | null>(null);

function genCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const mode: Mode = isSupabaseConfigured() ? "supabase" : "demo";
  const [db, setDb] = useState<DB>(() => createSeedDb());
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dbRef = useRef(db);
  /** Барлық өзгерістер осы арқылы — бір оқиға ішіндегі тізбекті өзгерістер жоғалмайды */
  const update = useCallback((fn: (d: DB) => DB) => {
    const next = fn(dbRef.current);
    dbRef.current = next;
    setDb(next);
  }, []);

  const toast = useCallback((text: string, tone: Toast["tone"] = "info") => {
    const id = uid();
    setToasts((t) => [...t.slice(-3), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);
  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  /** Қашықтағы жазу — қате болса хабарлайды, интерфейсті бұғаттамайды */
  const remote = useCallback(
    (fn: (sb: NonNullable<ReturnType<typeof getSupabase>>) => Promise<unknown>) => {
      const sb = getSupabase();
      if (!sb) return;
      fn(sb).catch((e: Error) => {
        console.error("[supabase]", e);
        toast(`Дерекқорға сақтау қатесі: ${e.message}`, "error");
      });
    },
    [toast],
  );

  // Жүктеу
  useEffect(() => {
    const local = loadDb();
    update(() => local);
    setReady(mode === "demo");
    if (mode !== "supabase") return;
    const sb = getSupabase()!;
    const sync = async (userId: string | null) => {
      if (!userId) {
        update((d) => ({ ...d, sessionUserId: null }));
        setReady(true);
        return;
      }
      try {
        const remoteDb = await pullAll(sb, userId);
        update((d) => ({ ...d, ...remoteDb, lang: d.lang }));
      } catch (e) {
        toast(`Деректерді жүктеу қатесі: ${(e as Error).message}`, "error");
      }
      setReady(true);
    };
    sb.auth.getSession().then(({ data }) => sync(data.session?.user.id ?? null));
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") sync(session?.user.id ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [mode, toast, update]);

  useEffect(() => {
    if (ready) saveDb(db);
  }, [db, ready]);

  const user = useMemo<UserProfile | null>(() => {
    const u = db.users.find((x) => x.id === db.sessionUserId);
    if (!u) return null;
    const { passwordHash: _p, ...profile } = u;
    void _p;
    return profile;
  }, [db.users, db.sessionUserId]);

  const data = useMemo(() => (user ? db.data[user.id] ?? emptyStudentData() : emptyStudentData()), [db.data, user]);
  const topics = useMemo(() => mergeTopics(db), [db]);

  /** Ағымдағы пайдаланушы деректерін өзгерту (жетістіктерді де тексереді) */
  const mutateMe = useCallback(
    (fn: (d: StudentData) => StudentData) => {
      const me = dbRef.current.sessionUserId;
      if (!me) return;
      const cur = dbRef.current.data[me] ?? emptyStudentData();
      const next = fn(cur);
      if (next === cur) return;
      update((prev) => ({ ...prev, data: { ...prev.data, [me]: next } }));
      const before = new Set(earnedAchievements(cur).map((a) => a.id));
      const fresh = earnedAchievements(next).filter((a) => !before.has(a.id));
      if (fresh.length) {
        fresh.forEach((a) => toast(`🏆 Жаңа жетістік: ${a.title}`, "success"));
        remote((sb) => push.achievements(sb, me, fresh.map((a) => a.id)));
      }
    },
    [remote, toast, update],
  );

  const activity = (kind: ActivityItem["kind"], text: string): ActivityItem => ({ id: uid(), kind, text, at: nowIso() });

  /** Ұпай беру + белсенділік. Кілт бұрын болса — ұпай берілмейді, false қайтарады. */
  const award = useCallback(
    (key: string, source: PointSource, label: string, kind: ActivityItem["kind"], extra?: (d: StudentData) => StudentData): boolean => {
      const me = dbRef.current.sessionUserId;
      if (!me) return false;
      let entry: PointEntry | null = null;
      mutateMe((d) => {
        let next = extra ? extra(d) : d;
        const ledger = tryAward(next.points, key, source, label);
        if (ledger) {
          entry = ledger[ledger.length - 1];
          next = { ...next, points: ledger };
        }
        return { ...next, activity: [activity(kind, label), ...next.activity].slice(0, 50) };
      });
      const e = entry as PointEntry | null;
      if (e) {
        toast(`+${e.points} BIO POINTS · ${label}`, "points");
        remote((sb) => push.points(sb, me, e));
      }
      return Boolean(e);
    },
    [mutateMe, remote, toast],
  );

  const syncState = useCallback(() => {
    const me = dbRef.current.sessionUserId;
    if (!me) return;
    setTimeout(() => remote((sb) => push.state(sb, me, dbRef.current.data[me] ?? emptyStudentData())), 0);
  }, [remote]);

  // ─── Аутентификация ──────────────────────────────────────────
  const login = useCallback(
    async (email: string, password: string): Promise<Result> => {
      const em = email.trim().toLowerCase();
      if (mode === "supabase") {
        const { error } = await getSupabase()!.auth.signInWithPassword({ email: em, password });
        if (error) return { ok: false, error: error.message === "Invalid login credentials" ? "Email немесе құпиясөз қате" : error.message };
        return { ok: true };
      }
      const u = dbRef.current.users.find((x) => x.email.toLowerCase() === em);
      if (!u || u.passwordHash !== (await hashPassword(password))) return { ok: false, error: "Email немесе құпиясөз қате" };
      update((d) => ({ ...d, sessionUserId: u.id }));
      return { ok: true };
    },
    [mode],
  );

  const register: StoreApi["register"] = useCallback(
    async (p) => {
      const em = p.email.trim().toLowerCase();
      if (mode === "supabase") {
        const { data: res, error } = await getSupabase()!.auth.signUp({
          email: em,
          password: p.password,
          options: { data: { full_name: p.fullName, role: p.role, grade: String(p.grade), school: p.school ?? "" } },
        });
        if (error) return { ok: false, error: error.message };
        if (!res.session) return { ok: false, error: "Тіркелу сәтті! Email-ге жіберілген сілтеме арқылы растап, кейін кіріңіз." };
        return { ok: true };
      }
      if (dbRef.current.users.some((x) => x.email.toLowerCase() === em)) return { ok: false, error: "Бұл email бұрын тіркелген" };
      const nu: LocalUser = {
        id: uid(), email: em, fullName: p.fullName.trim(), role: p.role, grade: p.grade, school: p.school,
        avatarHue: Math.floor(Math.random() * 360), createdAt: nowIso(), passwordHash: await hashPassword(p.password),
      };
      update((d) => ({ ...d, users: [...d.users, nu], data: { ...d.data, [nu.id]: emptyStudentData() }, sessionUserId: nu.id }));
      return { ok: true };
    },
    [mode],
  );

  const demoLogin = useCallback((role: Role) => {
    const target = role === "teacher" ? DEMO_IDS.teacher : role === "admin" ? DEMO_IDS.admin : DEMO_IDS.student;
    update((d) => (d.users.some((u) => u.id === target) ? { ...d, sessionUserId: target } : { ...createSeedDb(), sessionUserId: target }));
  }, []);

  const logout = useCallback(async () => {
    if (mode === "supabase") await getSupabase()!.auth.signOut();
    update((d) => ({ ...d, sessionUserId: null }));
  }, [mode]);

  const updateProfile: StoreApi["updateProfile"] = useCallback(
    (patch) => {
      const me = dbRef.current.sessionUserId;
      if (!me) return;
      update((d) => ({ ...d, users: d.users.map((u) => (u.id === me ? { ...u, ...patch } : u)) }));
      const u = dbRef.current.users.find((x) => x.id === me);
      if (u) remote((sb) => push.profile(sb, { ...u, ...patch }));
      toast("Профиль сақталды", "success");
    },
    [remote, toast],
  );

  const setLang = useCallback((l: Lang) => update((d) => ({ ...d, lang: l })), []);
  const resetDemo = useCallback(() => {
    const fresh = createSeedDb();
    update(() => ({ ...fresh, sessionUserId: null }));
    toast("Демо деректер бастапқы күйге келтірілді", "info");
  }, [toast]);

  // ─── Оқушы әрекеттері ─────────────────────────────────────────
  const completeLesson = useCallback(
    (topicId: string, title: string) => {
      const me = dbRef.current.sessionUserId;
      const done = me ? dbRef.current.data[me]?.completedLessons.includes(topicId) : true;
      const awarded = award(`lesson:${topicId}`, "lesson", `Сабақ: ${title}`, "lesson", (d) =>
        d.completedLessons.includes(topicId) ? d : { ...d, completedLessons: [...d.completedLessons, topicId] },
      );
      if (me && !done) remote((sb) => push.lesson(sb, me, topicId));
      return awarded;
    },
    [award, remote],
  );

  const recordQuiz: StoreApi["recordQuiz"] = useCallback(
    (a) => {
      const me = dbRef.current.sessionUserId;
      const attempt: QuizAttempt = { ...a, id: uid(), at: nowIso() };
      const awarded = award(`quiz:${a.quizId}`, "quiz", `Тест: ${a.quizTitle}`, "quiz", (d) => ({ ...d, quizAttempts: [...d.quizAttempts, attempt] }));
      if (me) remote((sb) => push.quizAttempt(sb, me, attempt));
      return { awarded };
    },
    [award, remote],
  );

  const recordLab: StoreApi["recordLab"] = useCallback(
    (l) => {
      const me = dbRef.current.sessionUserId;
      const res: LabResult = { ...l, id: uid(), at: nowIso() };
      const awarded = award(`lab:${l.labId}`, "lab", `Зертхана: ${l.labTitle}`, "lab", (d) => ({ ...d, labResults: [...d.labResults, res] }));
      if (me) remote((sb) => push.lab(sb, me, res));
      return { awarded };
    },
    [award, remote],
  );

  const saveResearch: StoreApi["saveResearch"] = useCallback(
    (r) => {
      const me = dbRef.current.sessionUserId;
      const project = { ...r, updatedAt: nowIso() };
      const upsert = (d: StudentData) => ({
        ...d,
        research: d.research.some((x) => x.id === r.id) ? d.research.map((x) => (x.id === r.id ? project : x)) : [...d.research, project],
      });
      let awarded = false;
      if (r.status === "completed") awarded = award(`research:${r.id}`, "research", `Ғылыми жоба: ${r.title}`, "research", upsert);
      else mutateMe(upsert);
      if (me) remote((sb) => push.research(sb, me, project));
      return { awarded };
    },
    [award, mutateMe, remote],
  );

  const deleteResearch = useCallback(
    (id: string) => {
      mutateMe((d) => ({ ...d, research: d.research.filter((x) => x.id !== id) }));
      remote((sb) => push.deleteResearch(sb, id));
    },
    [mutateMe, remote],
  );

  const completeQuestLevel: StoreApi["completeQuestLevel"] = useCallback(
    (gameId, level, title) => {
      const awarded = award(`quest:${gameId}:${level}`, "challenge", `BIO QUEST: ${title}`, "quest", (d) => ({
        ...d,
        questProgress: { ...d.questProgress, [gameId]: Math.max(d.questProgress[gameId] ?? 0, level + 1) },
      }));
      syncState();
      return { awarded };
    },
    [award, syncState],
  );

  const claimChallenge: StoreApi["claimChallenge"] = useCallback(
    (key, label) => {
      const awarded = award(key, "challenge", label, "challenge");
      syncState();
      return { awarded };
    },
    [award, syncState],
  );

  const setFlag = useCallback(
    (flag: string) => {
      const me = dbRef.current.sessionUserId;
      if (!me || dbRef.current.data[me]?.flags[flag]) return;
      mutateMe((d) => ({ ...d, flags: { ...d.flags, [flag]: true } }));
      syncState();
    },
    [mutateMe, syncState],
  );

  const addChat = useCallback(
    (m: Omit<ChatMessage, "id" | "at">) => {
      const me = dbRef.current.sessionUserId;
      const msg: ChatMessage = { ...m, id: uid(), at: nowIso() };
      mutateMe((d) => ({ ...d, chat: [...d.chat, msg].slice(-100) }));
      if (me) remote((sb) => push.chat(sb, me, msg));
      return msg;
    },
    [mutateMe, remote],
  );

  const clearChat = useCallback(() => {
    const me = dbRef.current.sessionUserId;
    mutateMe((d) => ({ ...d, chat: [] }));
    if (me) remote((sb) => push.clearChat(sb, me));
  }, [mutateMe, remote]);

  const joinClass = useCallback(
    async (code: string): Promise<Result> => {
      const me = dbRef.current.sessionUserId;
      if (!me) return { ok: false, error: "Алдымен кіріңіз" };
      const c = code.trim().toUpperCase();
      if (mode === "supabase") {
        try {
          await push.joinClass(getSupabase()!, c);
          const remoteDb = await pullAll(getSupabase()!, me);
          update((d) => ({ ...d, ...remoteDb, lang: d.lang }));
          return { ok: true };
        } catch (e) {
          return { ok: false, error: (e as Error).message };
        }
      }
      const klass = dbRef.current.classes.find((x) => x.joinCode === c);
      if (!klass) return { ok: false, error: "Сынып коды табылмады" };
      if (klass.studentIds.includes(me)) return { ok: false, error: "Сіз бұл сыныпта барсыз" };
      update((d) => ({ ...d, classes: d.classes.map((x) => (x.id === klass.id ? { ...x, studentIds: [...x.studentIds, me] } : x)) }));
      return { ok: true };
    },
    [mode],
  );

  const submitAssignment = useCallback(
    (assignmentId: string, content: string) => {
      const me = dbRef.current.sessionUserId;
      if (!me) return;
      const existing = dbRef.current.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === me);
      const sub: Submission = { id: existing?.id ?? uid(), assignmentId, studentId: me, content, submittedAt: nowIso(), status: "submitted" };
      update((d) => ({ ...d, submissions: existing ? d.submissions.map((s) => (s.id === sub.id ? sub : s)) : [...d.submissions, sub] }));
      remote((sb) => push.submission(sb, sub));
      toast("Жұмыс мұғалімге жіберілді", "success");
    },
    [remote, toast],
  );

  // ─── Мұғалім әрекеттері ───────────────────────────────────────
  const createClass = useCallback(
    (name: string, grade: Grade) => {
      const me = dbRef.current.sessionUserId!;
      const c: ClassRoom = { id: uid(), name: name.trim(), grade, teacherId: me, joinCode: genCode(), studentIds: [], createdAt: nowIso() };
      update((d) => ({ ...d, classes: [...d.classes, c] }));
      remote((sb) => push.klass(sb, c));
      toast(`«${c.name}» сыныбы құрылды. Қосылу коды: ${c.joinCode}`, "success");
      return c;
    },
    [remote, toast],
  );

  const deleteClass = useCallback(
    (id: string) => {
      update((d) => ({
        ...d,
        classes: d.classes.filter((c) => c.id !== id),
        assignments: d.assignments.filter((a) => a.classId !== id),
      }));
      remote((sb) => push.deleteClass(sb, id));
    },
    [remote],
  );

  const addStudent: StoreApi["addStudent"] = useCallback(
    async (classId, p) => {
      const em = p.email.trim().toLowerCase();
      if (mode === "supabase") {
        try {
          const sid = await push.addStudentByEmail(getSupabase()!, classId, em);
          const me = dbRef.current.sessionUserId!;
          const remoteDb = await pullAll(getSupabase()!, me);
          update((d) => ({ ...d, ...remoteDb, lang: d.lang }));
          void sid;
          return { ok: true };
        } catch (e) {
          return { ok: false, error: (e as Error).message };
        }
      }
      let student = dbRef.current.users.find((u) => u.email.toLowerCase() === em);
      if (student && student.role !== "student") return { ok: false, error: "Бұл email оқушыға тиесілі емес" };
      const klass = dbRef.current.classes.find((c) => c.id === classId);
      if (!klass) return { ok: false, error: "Сынып табылмады" };
      if (student && klass.studentIds.includes(student.id)) return { ok: false, error: "Оқушы бұл сыныпта бар" };
      let newUser: LocalUser | null = null;
      if (!student) {
        if (!p.fullName?.trim()) return { ok: false, error: "Жаңа оқушының аты-жөнін енгізіңіз" };
        newUser = {
          id: uid(), email: em, fullName: p.fullName.trim(), role: "student", grade: klass.grade, avatarHue: Math.floor(Math.random() * 360),
          createdAt: nowIso(), passwordHash: await hashPassword("demo123"),
        };
        student = newUser;
      }
      const sid = student.id;
      update((d) => ({
        ...d,
        users: newUser ? [...d.users, newUser] : d.users,
        data: newUser ? { ...d.data, [newUser.id]: emptyStudentData() } : d.data,
        classes: d.classes.map((c) => (c.id === classId ? { ...c, studentIds: [...c.studentIds, sid] } : c)),
      }));
      return { ok: true };
    },
    [mode],
  );

  const removeStudent = useCallback(
    (classId: string, studentId: string) => {
      update((d) => ({ ...d, classes: d.classes.map((c) => (c.id === classId ? { ...c, studentIds: c.studentIds.filter((s) => s !== studentId) } : c)) }));
      remote((sb) => push.removeStudent(sb, classId, studentId));
    },
    [remote],
  );

  const createAssignment: StoreApi["createAssignment"] = useCallback(
    (a) => {
      const me = dbRef.current.sessionUserId!;
      const full: Assignment = { ...a, id: uid(), teacherId: me, createdAt: nowIso() };
      update((d) => ({ ...d, assignments: [...d.assignments, full] }));
      remote((sb) => push.assignment(sb, full));
      toast("Тапсырма берілді", "success");
    },
    [remote, toast],
  );

  const deleteAssignment = useCallback(
    (id: string) => {
      update((d) => ({ ...d, assignments: d.assignments.filter((a) => a.id !== id), submissions: d.submissions.filter((s) => s.assignmentId !== id) }));
      remote((sb) => push.deleteAssignment(sb, id));
    },
    [remote],
  );

  const gradeSubmission = useCallback(
    (id: string, score: number, feedback: string) => {
      const s = dbRef.current.submissions.find((x) => x.id === id);
      if (!s) return;
      const next: Submission = { ...s, score, feedback, status: "graded" };
      update((d) => ({ ...d, submissions: d.submissions.map((x) => (x.id === id ? next : x)) }));
      remote((sb) => push.submission(sb, next));
      toast("Баға қойылды", "success");
    },
    [remote, toast],
  );

  const saveQuiz: StoreApi["saveQuiz"] = useCallback(
    (q) => {
      const me = dbRef.current.sessionUserId!;
      const full: CustomQuiz = { ...q, teacherId: me, createdAt: q.createdAt ?? nowIso() };
      update((d) => ({ ...d, quizzes: d.quizzes.some((x) => x.id === q.id) ? d.quizzes.map((x) => (x.id === q.id ? full : x)) : [...d.quizzes, full] }));
      remote((sb) => push.quiz(sb, full));
      toast("Тест сақталды", "success");
    },
    [remote, toast],
  );

  const deleteQuiz = useCallback(
    (id: string) => {
      update((d) => ({ ...d, quizzes: d.quizzes.filter((q) => q.id !== id) }));
      remote((sb) => push.deleteQuiz(sb, id));
    },
    [remote],
  );

  const saveTopicOverride = useCallback(
    (topicId: string, o: TopicOverride) => {
      const me = dbRef.current.sessionUserId!;
      const isCustom = dbRef.current.customTopics.some((t) => t.id === topicId);
      update((d) =>
        isCustom
          ? { ...d, customTopics: d.customTopics.map((t) => (t.id === topicId ? { ...t, ...o } as Topic : t)) }
          : { ...d, topicOverrides: { ...d.topicOverrides, [topicId]: { ...d.topicOverrides[topicId], ...o } } },
      );
      const base = mergeTopics(dbRef.current).find((t) => t.id === topicId);
      if (base) remote((sb) => push.topic(sb, me, { ...base, ...o } as Topic, isCustom));
      toast("Тақырып жаңартылды", "success");
    },
    [remote, toast],
  );

  const addCustomTopic: StoreApi["addCustomTopic"] = useCallback(
    (t) => {
      const me = dbRef.current.sessionUserId!;
      const topic: Topic = { ...t, id: `custom-${uid().slice(0, 8)}`, questions: [], custom: true };
      update((d) => ({ ...d, customTopics: [...d.customTopics, topic] }));
      remote((sb) => push.topic(sb, me, topic, true));
      toast("Жаңа тақырып қосылды", "success");
    },
    [remote, toast],
  );

  const deleteCustomTopic = useCallback(
    (id: string) => {
      update((d) => ({ ...d, customTopics: d.customTopics.filter((t) => t.id !== id) }));
      remote((sb) => push.deleteTopic(sb, id));
    },
    [remote],
  );

  const setUserRole = useCallback(
    (userId: string, role: Role) => {
      update((d) => ({ ...d, users: d.users.map((u) => (u.id === userId ? { ...u, role } : u)) }));
      remote((sb) => push.role(sb, userId, role));
      toast("Рөл өзгертілді", "success");
    },
    [remote, toast],
  );

  const api: StoreApi = {
    ready, mode, db, user, data, topics, toasts, toast, dismissToast,
    login, register, demoLogin, logout, updateProfile, setLang, resetDemo,
    completeLesson, recordQuiz, recordLab, saveResearch, deleteResearch, completeQuestLevel, claimChallenge, setFlag,
    addChat, clearChat, joinClass, submitAssignment,
    createClass, deleteClass, addStudent, removeStudent, createAssignment, deleteAssignment, gradeSubmission,
    saveQuiz, deleteQuiz, saveTopicOverride, addCustomTopic, deleteCustomTopic, setUserRole,
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
