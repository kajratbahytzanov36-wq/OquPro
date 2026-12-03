import type { AnswerValue, GradedAnswer, Question } from "./types";
import { normalizeText } from "./utils";

/** Бір сұрақты тексеру. Барлық баға 0..1 аралығында. */
export function gradeQuestion(q: Question, given: AnswerValue): GradedAnswer {
  let score = 0;
  switch (q.type) {
    case "mcq":
    case "image":
      score = given === q.answer ? 1 : 0;
      break;
    case "tf":
      score = given === q.answer ? 1 : 0;
      break;
    case "match": {
      const map = (given && typeof given === "object" && !Array.isArray(given) ? given : {}) as Record<string, string>;
      const correct = q.pairs.filter((p) => map[p.left] === p.right).length;
      score = q.pairs.length ? correct / q.pairs.length : 0;
      break;
    }
    case "fill": {
      const arr = Array.isArray(given) ? given : [];
      const correct = q.blanks.filter((alts, i) => {
        const g = normalizeText(arr[i] ?? "");
        return g.length > 0 && alts.some((a) => normalizeText(a) === g);
      }).length;
      score = q.blanks.length ? correct / q.blanks.length : 0;
      break;
    }
    case "short": {
      const text = normalizeText(typeof given === "string" ? given : "");
      const hits = q.keywords.filter((group) => group.some((k) => text.includes(normalizeText(k)))).length;
      score = Math.min(1, hits / Math.max(1, q.minKeywords));
      break;
    }
  }
  return { questionId: q.id, correct: score >= 0.999, score, given };
}

export interface QuizResult {
  graded: GradedAnswer[];
  score: number;
  total: number;
  percent: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
}

export function gradeQuiz(questions: Question[], answers: Record<string, AnswerValue>): QuizResult {
  const graded = questions.map((q) => gradeQuestion(q, answers[q.id] ?? null));
  const score = Math.round(graded.reduce((s, g) => s + g.score, 0) * 100) / 100;
  const total = questions.length;
  const topicBreakdown: QuizResult["topicBreakdown"] = {};
  questions.forEach((q, i) => {
    const key = q.topicId ?? "general";
    topicBreakdown[key] ??= { correct: 0, total: 0 };
    topicBreakdown[key].total += 1;
    topicBreakdown[key].correct += graded[i].score;
  });
  return { graded, score, total, percent: total ? Math.round((score / total) * 100) : 0, topicBreakdown };
}

export function isAnswered(q: Question, v: AnswerValue | undefined): boolean {
  if (v === undefined || v === null) return false;
  if (q.type === "fill") return Array.isArray(v) && v.some((x) => String(x).trim().length > 0);
  if (q.type === "short") return typeof v === "string" && v.trim().length > 0;
  if (q.type === "match") return typeof v === "object" && !Array.isArray(v) && Object.keys(v).length > 0;
  return true;
}

export const QUESTION_TYPE_LABEL: Record<Question["type"], string> = {
  mcq: "Көп таңдаулы",
  tf: "Ақиқат / Жалған",
  match: "Сәйкестендіру",
  image: "Суретті анықтау",
  fill: "Бос орынды толтыру",
  short: "Қысқа жауап",
};
