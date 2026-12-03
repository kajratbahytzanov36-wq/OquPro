import type { Answer, Question } from './types';

export const normalize = (s: string) =>
  s.toLowerCase().replace(/ё/g, 'е').replace(/[«»"'.,!?;:()–—-]/g, ' ').replace(/\s+/g, ' ').trim();

export interface QuestionGrade { score: number; correct: boolean; detail?: string }

export function gradeQuestion(q: Question, a: Answer): QuestionGrade {
  switch (q.type) {
    case 'single': {
      const ok = a === q.answer;
      return { score: ok ? 1 : 0, correct: ok };
    }
    case 'truefalse': {
      const ok = a === q.answer;
      return { score: ok ? 1 : 0, correct: ok };
    }
    case 'multiple': {
      const sel = Array.isArray(a) ? (a as number[]) : [];
      const right = sel.filter((i) => q.answers.includes(i)).length;
      const wrong = sel.length - right;
      const score = Math.max(0, (right - wrong) / q.answers.length);
      return { score, correct: score === 1 && sel.length === q.answers.length };
    }
    case 'match': {
      const sel = Array.isArray(a) ? (a as number[]) : [];
      const right = q.left.filter((_, i) => sel[i] === i).length;
      const score = right / q.left.length;
      return { score, correct: score === 1, detail: `${right}/${q.left.length} сәйкес` };
    }
    case 'fill': {
      const v = normalize(String(a ?? ''));
      const ok = v.length > 0 && q.answers.some((ans) => normalize(ans) === v);
      return { score: ok ? 1 : 0, correct: ok };
    }
    case 'text': {
      const v = normalize(String(a ?? ''));
      const words = v.split(' ').filter(Boolean).length;
      const found = q.keywords.filter((k) => v.includes(normalize(k)));
      const need = Math.max(1, Math.ceil(q.keywords.length * 0.6));
      let score = Math.min(1, found.length / need);
      if (q.minWords && words < q.minWords) score *= words / q.minWords;
      score = Math.round(score * 100) / 100;
      return {
        score,
        correct: score >= 0.99,
        detail: `Табылған негізгі ұғымдар: ${found.length ? found.join(', ') : 'жоқ'}${q.minWords ? ` · сөз саны: ${words}/${q.minWords}` : ''}`,
      };
    }
  }
}

export function gradeTest(questions: Question[], answers: Answer[]) {
  const per = questions.map((q, i) => gradeQuestion(q, answers[i] ?? null));
  const score = Math.round(per.reduce((s, g) => s + g.score, 0) * 100) / 100;
  const max = questions.length;
  return { per, score, max, percent: max ? Math.round((score / max) * 100) : 0 };
}

export function gradeLabel(percent: number) {
  if (percent >= 85) return { mark: 5, text: 'Өте жақсы', color: 'text-emerald-400' };
  if (percent >= 65) return { mark: 4, text: 'Жақсы', color: 'text-gold' };
  if (percent >= 40) return { mark: 3, text: 'Қанағаттанарлық', color: 'text-amber-400' };
  return { mark: 2, text: 'Қайталау қажет', color: 'text-rose-400' };
}

export const questionTypeLabel: Record<Question['type'], string> = {
  single: 'Бір дұрыс жауап',
  multiple: 'Бірнеше дұрыс жауап',
  match: 'Сәйкестендіру',
  fill: 'Бос орынды толтыру',
  truefalse: 'Дұрыс / Бұрыс',
  text: 'Мәтінді талдау',
};
