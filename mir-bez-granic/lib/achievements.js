import { topics } from "./content";
import { games } from "./data";

const totalLessons = Object.values(topics).reduce((s, l) => s + l.length, 0);

export function stats(progress) {
  const L = progress.lessons || {};
  const keys = Object.keys(L);
  const stars = keys.reduce((s, k) => s + (L[k].stars || 0), 0);
  const subjectsTried = new Set(keys.map(k => k.split(":")[0])).size;
  const mathCorrect = keys.filter(k => k.startsWith("math:")).reduce((s, k) => s + (L[k].correct || 0), 0);
  const avg = keys.length ? Math.round(keys.reduce((s, k) => s + L[k].best, 0) / keys.length * 100) : 0;
  const days = new Set((progress.history || []).map(h => new Date(h.t).toDateString())).size;
  const weekAgo = Date.now() - 7 * 864e5;
  const weekLessons = new Set((progress.history || []).filter(h => h.kind === "lesson" && h.t > weekAgo).map(h => h.key)).size;
  return { done: keys.length, total: totalLessons, stars, subjectsTried, mathCorrect, avg, days, weekLessons, minutes: Math.round((progress.seconds || 0) / 60), gamesPlayed: Object.keys(progress.games || {}).length };
}

export function achievements(progress, works = []) {
  const s = stats(progress);
  const L = progress.lessons || {};
  const readingDone = (topics.reading || []).filter((_, i) => L[`reading:${i}`]).length;
  const has3 = Object.values(L).some(l => l.stars >= 3) ? 1 : 0;
  const list = [
    ["first", "🌟", "Первый шаг", "Пройди первый урок", s.done, 1],
    ["five", "📘", "Ученик-исследователь", "Пройди 5 разных уроков", s.done, 5],
    ["star3", "⭐", "Отличник", "Получи 3 звезды за урок", has3, 1],
    ["stars15", "🌠", "Звездопад", "Собери 15 звёзд", s.stars, 15],
    ["math10", "🔢", "Друг чисел", "Реши верно 10 математических заданий", s.mathCorrect, 10],
    ["reader", "📚", "Любознательный читатель", "Пройди все уроки чтения", readingDone, (topics.reading || []).length],
    ["explorer", "🧭", "Путешественник", "Попробуй уроки во всех 7 предметах", s.subjectsTried, 7],
    ["retry", "💪", "Не сдаюсь", "Попробуй ещё раз после ошибки", progress.retries || 0, 1],
    ["creator", "🎨", "Творец", "Сохрани работу в портфолио", works.length, 1],
    ["gamer", "🎮", "Игрок", "Сыграй в любую игру", s.gamesPlayed, 1],
    ["allgames", "🏆", "Чемпион игр", "Сыграй во все 6 игр", s.gamesPlayed, games.length],
    ["miro", "🤖", "Друг МИРО", "Задай МИРО 3 вопроса", progress.miro || 0, 3],
    ["days3", "📅", "Учусь регулярно", "Занимайся в 3 разных дня", s.days, 3],
    ["all", "👑", "Знаток", "Пройди все уроки платформы", s.done, s.total],
  ];
  return list.map(([id, emoji, title, desc, cur, target]) => ({ id, emoji, title, desc, cur: Math.min(cur, target), target, done: cur >= target }));
}
