import type { PointEntry, PointSource, StudentData } from "./types";

export const POINT_VALUES: Record<PointSource, number> = {
  lesson: 10,
  quiz: 20,
  lab: 30,
  challenge: 40,
  research: 100,
};

export const LEVELS = [
  { id: "starter", name: "BIO STARTER", min: 0, color: "#94A3B8" },
  { id: "explorer", name: "BIO EXPLORER", min: 150, color: "#35C6E8" },
  { id: "expert", name: "BIO EXPERT", min: 400, color: "#20C997" },
  { id: "genius", name: "BIO GENIUS", min: 800, color: "#8B7CFF" },
  { id: "master", name: "BIO MASTER", min: 1500, color: "#F5B940" },
] as const;

export type Level = (typeof LEVELS)[number];

export function totalPoints(entries: PointEntry[]): number {
  return entries.reduce((s, e) => s + e.points, 0);
}

export function levelFor(points: number): { level: Level; next: Level | null; progress: number } {
  let idx = 0;
  LEVELS.forEach((l, i) => {
    if (points >= l.min) idx = i;
  });
  const level = LEVELS[idx];
  const next = LEVELS[idx + 1] ?? null;
  const progress = next ? (points - level.min) / (next.min - level.min) : 1;
  return { level, next, progress: Math.max(0, Math.min(1, progress)) };
}

/**
 * Ұпай беру. Кілт бұрын тіркелген болса — ештеңе өзгермейді (қайталап алуға тыйым).
 * Таза функция: жаңа ledger немесе null қайтарады.
 */
export function tryAward(
  ledger: PointEntry[],
  key: string,
  source: PointSource,
  label: string,
  at = new Date().toISOString(),
): PointEntry[] | null {
  if (ledger.some((e) => e.key === key)) return null;
  return [...ledger, { key, source, points: POINT_VALUES[source], label, at }];
}

// ─── Жетістіктер (күйден есептеледі, қолдан берілмейді) ─────────
export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  check: (d: StudentData) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-lesson", title: "Алғашқы қадам", desc: "Алғашқы сабақты аяқта", icon: "BookOpen", check: (d) => d.completedLessons.length >= 1 },
  { id: "ten-lessons", title: "Білім жолында", desc: "10 сабақ аяқта", icon: "Library", check: (d) => d.completedLessons.length >= 10 },
  { id: "first-quiz", title: "Тест батыры", desc: "Алғашқы тестті тапсыр", icon: "ClipboardCheck", check: (d) => d.quizAttempts.length >= 1 },
  { id: "perfect", title: "Мінсіз нәтиже", desc: "Тесттен 100% жина", icon: "Target", check: (d) => d.quizAttempts.some((a) => a.percent === 100) },
  { id: "first-lab", title: "Жас зерттеуші", desc: "Алғашқы зертханалық жұмыс", icon: "FlaskConical", check: (d) => d.labResults.length >= 1 },
  { id: "all-labs", title: "Зертхана шебері", desc: "7 зертхананың бәрін орында", icon: "Microscope", check: (d) => new Set(d.labResults.map((l) => l.labId)).size >= 7 },
  { id: "researcher", title: "Ғалым", desc: "Ғылыми жобаны аяқта", icon: "Lightbulb", check: (d) => d.research.some((r) => r.status === "completed") },
  { id: "geneticist", title: "Генетик", desc: "Пеннет торын құр", icon: "Dna", check: (d) => !!d.flags.punnett },
  { id: "ecologist", title: "Эколог", desc: "Дұрыс қоректік тізбек құрастыр", icon: "Leaf", check: (d) => !!d.flags.foodchain },
  { id: "quester", title: "Квест чемпионы", desc: "Бір ойынның барлық деңгейін өт", icon: "Trophy", check: (d) => Object.values(d.questProgress).some((v) => v >= 3) },
  { id: "curious", title: "Сұрақшыл", desc: "BIO AI-ға 5 сұрақ қой", icon: "Bot", check: (d) => d.chat.filter((m) => m.role === "user").length >= 5 },
  { id: "points-500", title: "500 ұпай", desc: "500 BIO POINTS жина", icon: "Star", check: (d) => totalPoints(d.points) >= 500 },
];

export function earnedAchievements(d: StudentData): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.check(d));
}
