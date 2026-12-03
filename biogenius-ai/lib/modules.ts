import { BookOpenCheck, ClipboardList, Dna, FlaskConical, Gamepad2, GraduationCap, Leaf, LibraryBig, LineChart, Microscope, PersonStanding, Sprout } from "lucide-react";
import type { ModuleInfo } from "@/components/module-card";

export const MODULES: ModuleInfo[] = [
  { href: "/bio-class", title: "BIO CLASS", subtitle: "7–11 сынып", icon: GraduationCap, from: "#3B82F6", to: "#1D4ED8", bullets: ["58 тақырып", "Оқу мақсаттары", "Тақырыптық тесттер"] },
  { href: "/human-360", title: "HUMAN 360", subtitle: "Адам ағзасын зертте", icon: PersonStanding, from: "#8B7CFF", to: "#6D28D9", bullets: ["3D модель", "10 мүшелер жүйесі"] },
  { href: "/bio-lab", title: "BIO LAB", subtitle: "Виртуалды зертхана", icon: FlaskConical, from: "#20C997", to: "#059669", bullets: ["7 тәжірибе", "Деректер кестесі"] },
  { href: "/genetic-code", title: "GENETIC CODE", subtitle: "Генетиканы аш", icon: Dna, from: "#35C6E8", to: "#0284C7", bullets: ["Пеннет торы", "ДНҚ → белок"] },
  { href: "/eco-world", title: "ECO WORLD", subtitle: "Табиғатты сақта", icon: Leaf, from: "#22C55E", to: "#15803D", bullets: ["Қоректік тізбек", "Қызыл кітап"] },
  { href: "/micro-world", title: "MICRO WORLD", subtitle: "Микроәлемді зертте", icon: Microscope, from: "#A855F7", to: "#7E22CE", bullets: ["Жасушалар", "Вирустар, бактериялар"] },
  { href: "/bio-quest", title: "BIO QUEST", subtitle: "Білімдік ойындар", icon: Gamepad2, from: "#F59E0B", to: "#D97706", bullets: ["5 ойын", "Бейджтер"] },
  { href: "/bio-quiz", title: "BIO QUIZ", subtitle: "Білімді тексер", icon: BookOpenCheck, from: "#06B6D4", to: "#0E7490", bullets: ["6 сұрақ түрі", "Таймер"] },
  { href: "/bio-atlas", title: "BIO ATLAS", subtitle: "Биологиялық энциклопедия", icon: LibraryBig, from: "#EC4899", to: "#BE185D" },
  { href: "/bio-research", title: "BIO RESEARCH", subtitle: "Ғылыми жоба", icon: Sprout, from: "#84CC16", to: "#4D7C0F" },
  { href: "/bio-progress", title: "BIO PROGRESS", subtitle: "Үлгерім статистикасы", icon: LineChart, from: "#38BDF8", to: "#1E40AF" },
  { href: "/teacher", title: "TEACHER CABINET", subtitle: "Мұғалім кабинеті", icon: ClipboardList, from: "#C084FC", to: "#7C3AED" },
];
