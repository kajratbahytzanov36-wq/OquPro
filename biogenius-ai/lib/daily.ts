import type { Grade, Question, Topic } from "./types";
import { seededRandom, shuffle, todayKey } from "./utils";

/** Күн сайын әр сынып үшін тұрақты 3 сұрақ */
export function dailyChallenge(topics: Topic[], grade: Grade, date = new Date()): { key: string; topic: Topic; questions: Question[] } {
  const day = todayKey(date);
  const rnd = seededRandom(`${day}:${grade}`);
  const pool = topics.filter((t) => t.grade === grade && t.questions.length >= 2);
  const topic = pool[Math.floor(rnd() * pool.length)] ?? topics[0];
  const questions = shuffle(topic.questions, rnd).slice(0, 3);
  return { key: `daily:${day}`, topic, questions };
}
