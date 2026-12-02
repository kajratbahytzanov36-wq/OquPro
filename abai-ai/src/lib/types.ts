export type Role = 'student' | 'teacher';

export interface Profile {
  id: string;
  email: string;
  name: string;
  role: Role;
  grade: number | null;
  points: number;
  achievements: string[];
  createdAt: string;
}

export interface ClassRoom {
  id: string;
  teacherId: string;
  name: string;
  grade: number;
  code: string;
  createdAt: string;
}

export type AssignmentKind = 'lesson' | 'test' | 'custom-test' | 'essay';

export interface Assignment {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  kind: AssignmentKind;
  refId: string; // сабақ/тест ID
  note?: string;
  dueDate?: string | null;
  createdAt: string;
}

export interface QSingle { type: 'single'; q: string; options: string[]; answer: number; explain?: string }
export interface QMultiple { type: 'multiple'; q: string; options: string[]; answers: number[]; explain?: string }
export interface QMatch { type: 'match'; q: string; left: string[]; right: string[]; explain?: string } // left[i] ↔ right[i]
export interface QFill { type: 'fill'; q: string; answers: string[]; explain?: string } // q ішінде ___
export interface QTrueFalse { type: 'truefalse'; q: string; answer: boolean; explain?: string }
export interface QText { type: 'text'; q: string; passage?: string; keywords: string[]; minWords?: number; explain?: string }
export type Question = QSingle | QMultiple | QMatch | QFill | QTrueFalse | QText;
export type QuestionType = Question['type'];

export interface TestDef {
  id: string;
  title: string;
  description?: string;
  category: string;
  grade?: number;
  timeLimitSec?: number;
  questions: Question[];
  authorId?: string;
  createdAt?: string;
}

export type Answer = number | number[] | string | boolean | number[][] | null;

export interface Result {
  id: string;
  userId: string;
  testId: string;
  testTitle: string;
  category: string;
  score: number;
  maxScore: number;
  percent: number;
  durationSec: number;
  assignmentId?: string | null;
  createdAt: string;
}

export interface Essay {
  id: string;
  userId: string;
  kind: 'essay' | 'creative' | 'analysis' | 'text';
  title: string;
  content: string;
  feedback?: Feedback | null;
  createdAt: string;
}

export interface Feedback {
  scores: Record<string, number>;
  strengths: string[];
  improvements: string[];
  corrections: string[];
  summary: string;
  source?: 'ai' | 'offline';
}

export interface Quote { id: string; text: string; source: string; tags: string[] }
