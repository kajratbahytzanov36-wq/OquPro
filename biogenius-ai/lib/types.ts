// ─── BIOGENIUS AI: ортақ типтер ────────────────────────────────────

export type Role = "student" | "teacher" | "admin";
export type Grade = 7 | 8 | 9 | 10 | 11;
export const GRADES: Grade[] = [7, 8, 9, 10, 11];
export type Lang = "kk" | "ru" | "en";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  grade: Grade;
  school?: string;
  avatarHue: number;
  createdAt: string;
}

export interface LocalUser extends UserProfile {
  passwordHash: string;
}

// ─── Оқу мазмұны ──────────────────────────────────────────────────
export interface KeyTerm {
  term: string;
  def: string;
}

export interface Topic {
  id: string;
  grade: Grade;
  order: number;
  title: string;
  section: string;
  summary: string[];
  objectives: string[];
  keyTerms: KeyTerm[];
  facts: string[];
  questions: Question[];
  custom?: boolean;
}

// ─── Сұрақ түрлері ────────────────────────────────────────────────
interface QBase {
  id: string;
  prompt: string;
  explanation: string;
  topicId?: string;
  grade?: Grade;
}
export interface McqQuestion extends QBase {
  type: "mcq";
  options: string[];
  answer: number;
}
export interface TfQuestion extends QBase {
  type: "tf";
  answer: boolean;
}
export interface MatchQuestion extends QBase {
  type: "match";
  pairs: { left: string; right: string }[];
}
export interface ImageQuestion extends QBase {
  type: "image";
  figure: FigureId;
  options: string[];
  answer: number;
}
export interface FillQuestion extends QBase {
  type: "fill";
  /** "___" белгісі бос орындарды білдіреді */
  text: string;
  /** әр бос орын үшін қабылданатын жауап нұсқалары */
  blanks: string[][];
}
export interface ShortQuestion extends QBase {
  type: "short";
  keywords: string[][];
  minKeywords: number;
  sample: string;
}
export type Question =
  | McqQuestion
  | TfQuestion
  | MatchQuestion
  | ImageQuestion
  | FillQuestion
  | ShortQuestion;
export type QuestionType = Question["type"];

export type FigureId =
  | "animal-cell"
  | "plant-cell"
  | "heart"
  | "neuron"
  | "dna"
  | "mitochondrion"
  | "chloroplast"
  | "bacterium"
  | "virus"
  | "lungs";

export type AnswerValue =
  | number
  | boolean
  | string
  | string[]
  | Record<string, string>
  | null;

export interface GradedAnswer {
  questionId: string;
  correct: boolean;
  /** 0..1 ішінара балл */
  score: number;
  given: AnswerValue;
}

// ─── Пайдаланушы деректері ────────────────────────────────────────
export type PointSource = "lesson" | "quiz" | "lab" | "challenge" | "research";

export interface PointEntry {
  /** бірегей кілт — қайталап марапаттауға жол бермейді */
  key: string;
  source: PointSource;
  points: number;
  label: string;
  at: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  grade?: Grade;
  topicIds: string[];
  score: number;
  total: number;
  percent: number;
  durationSec: number;
  at: string;
  topicBreakdown: Record<string, { correct: number; total: number }>;
}

export interface LabResult {
  id: string;
  labId: string;
  labTitle: string;
  rows: Record<string, string | number>[];
  conclusion: string;
  at: string;
}

export interface ResearchRow {
  id: string;
  variable: string;
  value: string;
  unit: string;
  note: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  question: string;
  hypothesis: string;
  objectives: string;
  methodology: string;
  data: ResearchRow[];
  results: string;
  conclusion: string;
  status: "draft" | "completed";
  createdAt: string;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  kind: "lesson" | "quiz" | "lab" | "research" | "quest" | "challenge" | "ai" | "system";
  text: string;
  at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: string;
  mode?: "live" | "demo";
}

export interface StudentData {
  completedLessons: string[];
  points: PointEntry[];
  quizAttempts: QuizAttempt[];
  labResults: LabResult[];
  research: ResearchProject[];
  activity: ActivityItem[];
  chat: ChatMessage[];
  questProgress: Record<string, number>;
  flags: Record<string, boolean>;
}

// ─── Мұғалім ──────────────────────────────────────────────────────
export interface ClassRoom {
  id: string;
  name: string;
  grade: Grade;
  teacherId: string;
  joinCode: string;
  studentIds: string[];
  createdAt: string;
}

export type AssignmentType = "lesson" | "quiz" | "homework";

export interface Assignment {
  id: string;
  classId: string;
  teacherId: string;
  type: AssignmentType;
  title: string;
  description: string;
  topicId?: string;
  quizId?: string;
  dueDate: string;
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  content: string;
  submittedAt: string;
  status: "submitted" | "graded";
  score?: number;
  feedback?: string;
}

export interface CustomQuiz {
  id: string;
  teacherId: string;
  title: string;
  grade: Grade;
  topicId?: string;
  questions: Question[];
  createdAt: string;
}

export interface TopicOverride {
  title?: string;
  summary?: string[];
  objectives?: string[];
}

export interface DB {
  version: 1;
  users: LocalUser[];
  sessionUserId: string | null;
  data: Record<string, StudentData>;
  classes: ClassRoom[];
  assignments: Assignment[];
  submissions: Submission[];
  quizzes: CustomQuiz[];
  topicOverrides: Record<string, TopicOverride>;
  customTopics: Topic[];
  lang: Lang;
}
