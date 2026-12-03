import { topics } from "./content";
export const classNames = ["1 класс", "2 класс", "3 класс", "4 класс"];
export const subjects = [
  { slug: "math", name: "Математика", emoji: "🔢", description: "Числа, вычисления, задачи и геометрия.", color: "bg-blue-50" },
  { slug: "russian", name: "Русский язык", emoji: "🔤", description: "Звуки, буквы, слова и грамотная речь.", color: "bg-rose-50" },
  { slug: "reading", name: "Литературное чтение", emoji: "📚", description: "Сказки, рассказы и пересказ.", color: "bg-amber-50" },
  { slug: "world", name: "Познание мира", emoji: "🌿", description: "Природа, человек, общество и экология.", color: "bg-emerald-50" },
  { slug: "creative", name: "Творчество", emoji: "🎨", description: "Цвет, форма и творческие проекты.", color: "bg-purple-50" },
  { slug: "pe", name: "Физическая культура", emoji: "⚽", description: "Движение, здоровье и координация.", color: "bg-orange-50" },
  { slug: "digital", name: "Цифровая грамотность", emoji: "💻", description: "Алгоритмы, логика и безопасность.", color: "bg-cyan-50" },
];
export const subjectBySlug = Object.fromEntries(subjects.map(s => [s.slug, s]));
export const lessons = Object.fromEntries(Object.entries(topics).map(([k, list]) => [k, list.map(t => [t.title, t.desc])]));
export const gradeTitles = ["Первые шаги в мире знаний", "Закрепляем и открываем новое", "Учимся исследовать и рассуждать", "Применяем знания и готовимся к новому этапу"];
export const games = [
  { id: "memory", emoji: "🧠", title: "Найди пару", skill: "Память и внимание" },
  { id: "order", emoji: "🧩", title: "Собери по порядку", skill: "Логика и последовательность" },
  { id: "mathquest", emoji: "🔢", title: "Математический квест", skill: "Счёт и вычисления" },
  { id: "words", emoji: "🔤", title: "Словесная лаборатория", skill: "Слова и грамотность" },
  { id: "explorer", emoji: "🌱", title: "Юный исследователь", skill: "Наблюдение и классификация" },
  { id: "emotions", emoji: "😊", title: "Мир эмоций", skill: "Общение и эмоциональный интеллект" },
];
export const lessonTitle = key => { const [s, n] = key.split(":"); return topics[s]?.[+n]?.title || key; };
