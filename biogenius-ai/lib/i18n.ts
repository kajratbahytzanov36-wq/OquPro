"use client";
// ─── Локализация ─────────────────────────────────────────────────
// Негізгі тіл — қазақ. Орыс және ағылшын тілдері интерфейс элементтері
// үшін дайындалған; оқу мазмұнын аудару үшін data/ файлдарына
// тиісті тілдік нұсқаларды қосу жеткілікті (архитектура дайын).

import { useStore } from "./store";
import type { Lang } from "./types";

const dict = {
  "nav.dashboard": { kk: "Басты бет", ru: "Главная", en: "Dashboard" },
  "nav.ai": { kk: "BIO AI мұғалім", ru: "BIO AI учитель", en: "BIO AI Teacher" },
  "nav.class": { kk: "BIO CLASS", ru: "BIO CLASS", en: "BIO CLASS" },
  "nav.human": { kk: "HUMAN 360", ru: "HUMAN 360", en: "HUMAN 360" },
  "nav.lab": { kk: "BIO LAB", ru: "BIO LAB", en: "BIO LAB" },
  "nav.genetic": { kk: "GENETIC CODE", ru: "GENETIC CODE", en: "GENETIC CODE" },
  "nav.eco": { kk: "ECO WORLD", ru: "ECO WORLD", en: "ECO WORLD" },
  "nav.micro": { kk: "MICRO WORLD", ru: "MICRO WORLD", en: "MICRO WORLD" },
  "nav.quest": { kk: "BIO QUEST", ru: "BIO QUEST", en: "BIO QUEST" },
  "nav.quiz": { kk: "BIO QUIZ", ru: "BIO QUIZ", en: "BIO QUIZ" },
  "nav.atlas": { kk: "BIO ATLAS", ru: "BIO ATLAS", en: "BIO ATLAS" },
  "nav.research": { kk: "BIO RESEARCH", ru: "BIO RESEARCH", en: "BIO RESEARCH" },
  "nav.progress": { kk: "BIO PROGRESS", ru: "BIO PROGRESS", en: "BIO PROGRESS" },
  "nav.teacher": { kk: "Мұғалім кабинеті", ru: "Кабинет учителя", en: "Teacher Cabinet" },
  "nav.settings": { kk: "Параметрлер", ru: "Настройки", en: "Settings" },
  "nav.admin": { kk: "Әкімші панелі", ru: "Панель админа", en: "Admin panel" },
  "common.search": { kk: "Іздеу...", ru: "Поиск...", en: "Search..." },
  "common.logout": { kk: "Шығу", ru: "Выйти", en: "Log out" },
  "common.save": { kk: "Сақтау", ru: "Сохранить", en: "Save" },
  "common.start": { kk: "Бастау", ru: "Начать", en: "Start" },
  "common.continue": { kk: "Жалғастыру", ru: "Продолжить", en: "Continue" },
  "common.points": { kk: "BIO POINTS", ru: "BIO POINTS", en: "BIO POINTS" },
  "common.lessons": { kk: "Сабақтар", ru: "Уроки", en: "Lessons" },
  "common.achievements": { kk: "Жетістіктер", ru: "Достижения", en: "Achievements" },
  "common.grade": { kk: "сынып", ru: "класс", en: "grade" },
  "role.student": { kk: "Оқушы", ru: "Ученик", en: "Student" },
  "role.teacher": { kk: "Мұғалім", ru: "Учитель", en: "Teacher" },
  "role.admin": { kk: "Әкімші", ru: "Администратор", en: "Administrator" },
  "tagline": { kk: "Біл. Зертте. Тәжірибе жаса. Дәлелде.", ru: "Знай. Исследуй. Экспериментируй. Доказывай.", en: "Know. Explore. Experiment. Prove." },
  "dash.welcome": { kk: "Қош келдің", ru: "Добро пожаловать", en: "Welcome back" },
  "dash.progress": { kk: "Менің прогресім", ru: "Мой прогресс", en: "My progress" },
  "dash.daily": { kk: "Күндік тапсырма", ru: "Задание дня", en: "Daily challenge" },
  "dash.recommended": { kk: "Ұсынылған сабақтар", ru: "Рекомендуемые уроки", en: "Recommended lessons" },
  "dash.activity": { kk: "Соңғы белсенділік", ru: "Последняя активность", en: "Recent activity" },
  "settings.language": { kk: "Интерфейс тілі", ru: "Язык интерфейса", en: "Interface language" },
} as const;

export type DictKey = keyof typeof dict;

export function translate(key: DictKey, lang: Lang): string {
  return dict[key]?.[lang] ?? dict[key]?.kk ?? key;
}

export function useT() {
  const { db } = useStore();
  return (key: DictKey) => translate(key, db.lang);
}

export const LANGS: { id: Lang; label: string }[] = [
  { id: "kk", label: "Қазақша" },
  { id: "ru", label: "Русский" },
  { id: "en", label: "English" },
];
