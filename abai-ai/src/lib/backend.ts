/**
 * Деректер қабаты. Екі іске асыру бар:
 *  - LocalBackend  — браузердің localStorage-ы (демо / офлайн режим, сервер қажет емес);
 *  - SupabaseBackend — PostgreSQL + Supabase Auth (VITE_SUPABASE_URL берілсе автоматты қосылады).
 * Компоненттер тек `db` объектісімен жұмыс істейді, сондықтан базаны ауыстыру оңай.
 */
import { supabase } from './supabase';
import type { Assignment, ClassRoom, Essay, Profile, Result, Role, TestDef } from './types';
import { classCode, now, sha256, uid } from './util';
import { local } from './storage';

export interface SignUpInput { email: string; password: string; name: string; role: Role; grade: number | null }

export interface Backend {
  mode: 'local' | 'supabase';
  getSession(): Promise<Profile | null>;
  signUp(input: SignUpInput): Promise<Profile>;
  signIn(email: string, password: string): Promise<Profile>;
  signOut(): Promise<void>;
  updateProfile(id: string, patch: Partial<Pick<Profile, 'name' | 'grade' | 'points' | 'achievements'>>): Promise<Profile>;

  createClass(teacherId: string, name: string, grade: number): Promise<ClassRoom>;
  deleteClass(id: string): Promise<void>;
  listTeacherClasses(teacherId: string): Promise<ClassRoom[]>;
  listStudentClasses(studentId: string): Promise<ClassRoom[]>;
  joinClassByCode(studentId: string, code: string): Promise<ClassRoom>;
  addStudentByEmail(classId: string, email: string): Promise<Profile>;
  removeStudent(classId: string, studentId: string): Promise<void>;
  listClassStudents(classId: string): Promise<Profile[]>;

  createAssignment(a: Omit<Assignment, 'id' | 'createdAt'>): Promise<Assignment>;
  deleteAssignment(id: string): Promise<void>;
  listAssignments(classIds: string[]): Promise<Assignment[]>;

  saveCustomTest(t: TestDef): Promise<TestDef>;
  deleteCustomTest(id: string): Promise<void>;
  listCustomTests(authorId: string): Promise<TestDef[]>;
  getCustomTest(id: string): Promise<TestDef | null>;

  saveResult(r: Omit<Result, 'id' | 'createdAt'>): Promise<Result>;
  listResults(userIds: string[]): Promise<Result[]>;

  saveEssay(e: Omit<Essay, 'id' | 'createdAt'>): Promise<Essay>;
  listEssays(userId: string): Promise<Essay[]>;
}

/* ───────────────────────── LocalBackend ───────────────────────── */

type LocalUser = Profile & { passwordHash: string };
const K = {
  users: 'abai:users', session: 'abai:session', classes: 'abai:classes', members: 'abai:members',
  assignments: 'abai:assignments', tests: 'abai:tests', results: 'abai:results', essays: 'abai:essays',
};

function read<T>(key: string, def: T): T {
  try {
    const v = local.getItem(key);
    return v ? (JSON.parse(v) as T) : def;
  } catch {
    return def;
  }
}
function write(key: string, value: unknown) {
  try {
    local.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage write failed', e);
  }
}
const strip = (u: LocalUser): Profile => {
  const { passwordHash: _ph, ...p } = u;
  return p;
};

class LocalBackend implements Backend {
  mode = 'local' as const;

  async getSession() {
    const id = read<string | null>(K.session, null);
    const u = read<LocalUser[]>(K.users, []).find((x) => x.id === id);
    return u ? strip(u) : null;
  }
  async signUp(input: SignUpInput) {
    const users = read<LocalUser[]>(K.users, []);
    const email = input.email.trim().toLowerCase();
    if (users.some((u) => u.email === email)) throw new Error('Бұл email бойынша тіркелгі бар');
    const user: LocalUser = {
      id: uid(), email, name: input.name.trim(), role: input.role, grade: input.grade,
      points: 0, achievements: [], createdAt: now(), passwordHash: await sha256(input.password),
    };
    write(K.users, [...users, user]);
    write(K.session, user.id);
    return strip(user);
  }
  async signIn(email: string, password: string) {
    const users = read<LocalUser[]>(K.users, []);
    const u = users.find((x) => x.email === email.trim().toLowerCase());
    if (!u || u.passwordHash !== (await sha256(password))) throw new Error('Email немесе құпиясөз қате');
    write(K.session, u.id);
    return strip(u);
  }
  async signOut() {
    local.removeItem(K.session);
  }
  async updateProfile(id: string, patch: Partial<Profile>) {
    const users = read<LocalUser[]>(K.users, []);
    const i = users.findIndex((u) => u.id === id);
    if (i < 0) throw new Error('Пайдаланушы табылмады');
    users[i] = { ...users[i], ...patch };
    write(K.users, users);
    return strip(users[i]);
  }

  async createClass(teacherId: string, name: string, grade: number) {
    const c: ClassRoom = { id: uid(), teacherId, name, grade, code: classCode(), createdAt: now() };
    write(K.classes, [...read<ClassRoom[]>(K.classes, []), c]);
    return c;
  }
  async deleteClass(id: string) {
    write(K.classes, read<ClassRoom[]>(K.classes, []).filter((c) => c.id !== id));
    write(K.members, read<{ classId: string; studentId: string }[]>(K.members, []).filter((m) => m.classId !== id));
    write(K.assignments, read<Assignment[]>(K.assignments, []).filter((a) => a.classId !== id));
  }
  async listTeacherClasses(teacherId: string) {
    return read<ClassRoom[]>(K.classes, []).filter((c) => c.teacherId === teacherId);
  }
  async listStudentClasses(studentId: string) {
    const ids = read<{ classId: string; studentId: string }[]>(K.members, []).filter((m) => m.studentId === studentId).map((m) => m.classId);
    return read<ClassRoom[]>(K.classes, []).filter((c) => ids.includes(c.id));
  }
  private addMember(classId: string, studentId: string) {
    const members = read<{ classId: string; studentId: string }[]>(K.members, []);
    if (!members.some((m) => m.classId === classId && m.studentId === studentId)) {
      write(K.members, [...members, { classId, studentId }]);
    }
  }
  async joinClassByCode(studentId: string, code: string) {
    const c = read<ClassRoom[]>(K.classes, []).find((x) => x.code === code.trim().toUpperCase());
    if (!c) throw new Error('Мұндай кодпен сынып табылмады');
    this.addMember(c.id, studentId);
    return c;
  }
  async addStudentByEmail(classId: string, email: string) {
    const u = read<LocalUser[]>(K.users, []).find((x) => x.email === email.trim().toLowerCase());
    if (!u) throw new Error('Бұл email-мен тіркелген оқушы табылмады');
    if (u.role !== 'student') throw new Error('Бұл пайдаланушы оқушы емес');
    this.addMember(classId, u.id);
    return strip(u);
  }
  async removeStudent(classId: string, studentId: string) {
    write(K.members, read<{ classId: string; studentId: string }[]>(K.members, []).filter((m) => !(m.classId === classId && m.studentId === studentId)));
  }
  async listClassStudents(classId: string) {
    const ids = read<{ classId: string; studentId: string }[]>(K.members, []).filter((m) => m.classId === classId).map((m) => m.studentId);
    return read<LocalUser[]>(K.users, []).filter((u) => ids.includes(u.id)).map(strip);
  }

  async createAssignment(a: Omit<Assignment, 'id' | 'createdAt'>) {
    const full: Assignment = { ...a, id: uid(), createdAt: now() };
    write(K.assignments, [...read<Assignment[]>(K.assignments, []), full]);
    return full;
  }
  async deleteAssignment(id: string) {
    write(K.assignments, read<Assignment[]>(K.assignments, []).filter((a) => a.id !== id));
  }
  async listAssignments(classIds: string[]) {
    return read<Assignment[]>(K.assignments, []).filter((a) => classIds.includes(a.classId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveCustomTest(t: TestDef) {
    const tests = read<TestDef[]>(K.tests, []);
    const full = { ...t, id: t.id || uid(), createdAt: t.createdAt || now() };
    write(K.tests, [...tests.filter((x) => x.id !== full.id), full]);
    return full;
  }
  async deleteCustomTest(id: string) {
    write(K.tests, read<TestDef[]>(K.tests, []).filter((t) => t.id !== id));
  }
  async listCustomTests(authorId: string) {
    return read<TestDef[]>(K.tests, []).filter((t) => t.authorId === authorId);
  }
  async getCustomTest(id: string) {
    return read<TestDef[]>(K.tests, []).find((t) => t.id === id) || null;
  }

  async saveResult(r: Omit<Result, 'id' | 'createdAt'>) {
    const full: Result = { ...r, id: uid(), createdAt: now() };
    write(K.results, [...read<Result[]>(K.results, []), full]);
    return full;
  }
  async listResults(userIds: string[]) {
    return read<Result[]>(K.results, []).filter((r) => userIds.includes(r.userId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveEssay(e: Omit<Essay, 'id' | 'createdAt'>) {
    const full: Essay = { ...e, id: uid(), createdAt: now() };
    write(K.essays, [...read<Essay[]>(K.essays, []), full]);
    return full;
  }
  async listEssays(userId: string) {
    return read<Essay[]>(K.essays, []).filter((e) => e.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

/* ───────────────────────── SupabaseBackend ───────────────────────── */
/* Кесте құрылымы: supabase/schema.sql */

/* eslint-disable @typescript-eslint/no-explicit-any */
const mapProfile = (r: any): Profile => ({
  id: r.id, email: r.email, name: r.name, role: r.role, grade: r.grade, points: r.points ?? 0,
  achievements: r.achievements ?? [], createdAt: r.created_at,
});
const mapClass = (r: any): ClassRoom => ({ id: r.id, teacherId: r.teacher_id, name: r.name, grade: r.grade, code: r.code, createdAt: r.created_at });
const mapAssignment = (r: any): Assignment => ({
  id: r.id, classId: r.class_id, teacherId: r.teacher_id, title: r.title, kind: r.kind, refId: r.ref_id,
  note: r.note ?? undefined, dueDate: r.due_date, createdAt: r.created_at,
});
const mapTest = (r: any): TestDef => ({
  id: r.id, title: r.title, description: r.description ?? undefined, category: r.category, grade: r.grade ?? undefined,
  timeLimitSec: r.time_limit_sec ?? undefined, questions: r.questions, authorId: r.author_id, createdAt: r.created_at,
});
const mapResult = (r: any): Result => ({
  id: r.id, userId: r.user_id, testId: r.test_id, testTitle: r.test_title, category: r.category, score: r.score,
  maxScore: r.max_score, percent: r.percent, durationSec: r.duration_sec, assignmentId: r.assignment_id, createdAt: r.created_at,
});
const mapEssay = (r: any): Essay => ({
  id: r.id, userId: r.user_id, kind: r.kind, title: r.title, content: r.content, feedback: r.feedback, createdAt: r.created_at,
});

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

class SupabaseBackend implements Backend {
  mode = 'supabase' as const;
  private get sb() {
    return supabase!;
  }
  private async profile(id: string) {
    const row = check(await this.sb.from('profiles').select('*').eq('id', id).single());
    return mapProfile(row);
  }
  async getSession() {
    const { data } = await this.sb.auth.getSession();
    if (!data.session) return null;
    try {
      return await this.profile(data.session.user.id);
    } catch {
      return null;
    }
  }
  async signUp(input: SignUpInput) {
    const { data, error } = await this.sb.auth.signUp({
      email: input.email.trim(), password: input.password,
      options: { data: { name: input.name, role: input.role, grade: input.grade } },
    });
    if (error) throw new Error(error.message);
    if (!data.session) throw new Error('Тіркелу сәтті! Email-ге келген сілтеме арқылы растап, кейін кіріңіз.');
    return this.profile(data.user!.id);
  }
  async signIn(email: string, password: string) {
    const { data, error } = await this.sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error('Email немесе құпиясөз қате');
    return this.profile(data.user.id);
  }
  async signOut() {
    await this.sb.auth.signOut();
  }
  async updateProfile(id: string, patch: Partial<Profile>) {
    const row = check(await this.sb.from('profiles').update(patch).eq('id', id).select('*').single());
    return mapProfile(row);
  }

  async createClass(teacherId: string, name: string, grade: number) {
    const row = check(await this.sb.from('classes').insert({ teacher_id: teacherId, name, grade, code: classCode() }).select('*').single());
    return mapClass(row);
  }
  async deleteClass(id: string) {
    check(await this.sb.from('classes').delete().eq('id', id));
  }
  async listTeacherClasses(teacherId: string) {
    return (check(await this.sb.from('classes').select('*').eq('teacher_id', teacherId).order('created_at')) as any[]).map(mapClass);
  }
  async listStudentClasses(studentId: string) {
    const rows = check(await this.sb.from('class_members').select('classes(*)').eq('student_id', studentId)) as any[];
    return rows.map((r) => mapClass(r.classes)).filter(Boolean);
  }
  async joinClassByCode(_studentId: string, code: string) {
    const row = check(await this.sb.rpc('join_class', { class_code: code.trim().toUpperCase() }));
    return mapClass(row);
  }
  async addStudentByEmail(classId: string, email: string) {
    const row = check(await this.sb.rpc('add_student_by_email', { p_class_id: classId, p_email: email.trim().toLowerCase() }));
    return mapProfile(row);
  }
  async removeStudent(classId: string, studentId: string) {
    check(await this.sb.from('class_members').delete().eq('class_id', classId).eq('student_id', studentId));
  }
  async listClassStudents(classId: string) {
    const rows = check(await this.sb.from('class_members').select('profiles(*)').eq('class_id', classId)) as any[];
    return rows.map((r) => mapProfile(r.profiles));
  }

  async createAssignment(a: Omit<Assignment, 'id' | 'createdAt'>) {
    const row = check(await this.sb.from('assignments').insert({
      class_id: a.classId, teacher_id: a.teacherId, title: a.title, kind: a.kind, ref_id: a.refId, note: a.note ?? null, due_date: a.dueDate ?? null,
    }).select('*').single());
    return mapAssignment(row);
  }
  async deleteAssignment(id: string) {
    check(await this.sb.from('assignments').delete().eq('id', id));
  }
  async listAssignments(classIds: string[]) {
    if (!classIds.length) return [];
    return (check(await this.sb.from('assignments').select('*').in('class_id', classIds).order('created_at', { ascending: false })) as any[]).map(mapAssignment);
  }

  async saveCustomTest(t: TestDef) {
    const payload = {
      title: t.title, description: t.description ?? null, category: t.category, grade: t.grade ?? null,
      time_limit_sec: t.timeLimitSec ?? null, questions: t.questions, author_id: t.authorId,
    };
    const q = t.id && !t.id.startsWith('new')
      ? this.sb.from('custom_tests').update(payload).eq('id', t.id)
      : this.sb.from('custom_tests').insert(payload);
    return mapTest(check(await q.select('*').single()));
  }
  async deleteCustomTest(id: string) {
    check(await this.sb.from('custom_tests').delete().eq('id', id));
  }
  async listCustomTests(authorId: string) {
    return (check(await this.sb.from('custom_tests').select('*').eq('author_id', authorId).order('created_at', { ascending: false })) as any[]).map(mapTest);
  }
  async getCustomTest(id: string) {
    const { data } = await this.sb.from('custom_tests').select('*').eq('id', id).maybeSingle();
    return data ? mapTest(data) : null;
  }

  async saveResult(r: Omit<Result, 'id' | 'createdAt'>) {
    const row = check(await this.sb.from('results').insert({
      user_id: r.userId, test_id: r.testId, test_title: r.testTitle, category: r.category, score: r.score,
      max_score: r.maxScore, percent: r.percent, duration_sec: r.durationSec, assignment_id: r.assignmentId ?? null,
    }).select('*').single());
    return mapResult(row);
  }
  async listResults(userIds: string[]) {
    if (!userIds.length) return [];
    return (check(await this.sb.from('results').select('*').in('user_id', userIds).order('created_at', { ascending: false })) as any[]).map(mapResult);
  }

  async saveEssay(e: Omit<Essay, 'id' | 'createdAt'>) {
    const row = check(await this.sb.from('essays').insert({
      user_id: e.userId, kind: e.kind, title: e.title, content: e.content, feedback: e.feedback ?? null,
    }).select('*').single());
    return mapEssay(row);
  }
  async listEssays(userId: string) {
    return (check(await this.sb.from('essays').select('*').eq('user_id', userId).order('created_at', { ascending: false })) as any[]).map(mapEssay);
  }
}

export const db: Backend = supabase ? new SupabaseBackend() : new LocalBackend();
