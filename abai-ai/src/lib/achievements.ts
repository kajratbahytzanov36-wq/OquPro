import { local } from './storage';
export interface Stats {
  chats: number;
  tests: number;
  perfectTests: number;
  qaraRead: number[];
  poemsRead: string[];
  lessonsDone: string[];
  essays: number;
  creative: number;
  analyses: number;
  quizBest: number;
  museum: boolean;
  dictionary: number;
}

export const emptyStats = (): Stats => ({
  chats: 0, tests: 0, perfectTests: 0, qaraRead: [], poemsRead: [], lessonsDone: [], essays: 0,
  creative: 0, analyses: 0, quizBest: 0, museum: false, dictionary: 0,
});

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon атауы
  check: (s: Stats, points: number) => boolean;
  progress?: (s: Stats, points: number) => [number, number];
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-step', title: 'Алғашқы қадам', description: 'Платформаға тіркелдің', icon: 'Footprints', check: () => true },
  { id: 'first-chat', title: 'Абаймен танысу', description: 'Абайға алғашқы сұрағыңды қойдың', icon: 'MessageCircle', check: (s) => s.chats >= 1 },
  { id: 'chat-20', title: 'Сұхбаткер', description: 'Абайға 20 сұрақ қойдың', icon: 'MessagesSquare', check: (s) => s.chats >= 20, progress: (s) => [s.chats, 20] },
  { id: 'first-test', title: 'Сынақтың басы', description: 'Алғашқы тестті тапсырдың', icon: 'ClipboardCheck', check: (s) => s.tests >= 1 },
  { id: 'perfect', title: 'Мінсіз нәтиже', description: 'Тестті 100% орындадың', icon: 'Target', check: (s) => s.perfectTests >= 1 },
  { id: 'tests-10', title: 'Тынымсыз ізденуші', description: '10 тест тапсырдың', icon: 'Medal', check: (s) => s.tests >= 10, progress: (s) => [s.tests, 10] },
  { id: 'qara-10', title: 'Қара сөз оқырманы', description: '10 қара сөзді оқыдың', icon: 'BookOpen', check: (s) => s.qaraRead.length >= 10, progress: (s) => [s.qaraRead.length, 10] },
  { id: 'qara-45', title: 'Ғақлия білгірі', description: '45 қара сөздің барлығын оқыдың', icon: 'Library', check: (s) => s.qaraRead.length >= 45, progress: (s) => [s.qaraRead.length, 45] },
  { id: 'poems-5', title: 'Өлең сүйер қауым', description: '5 өлеңмен таныстың', icon: 'Feather', check: (s) => s.poemsRead.length >= 5, progress: (s) => [s.poemsRead.length, 5] },
  { id: 'lessons-5', title: 'Сабақ шебері', description: '5 сабақты толық аяқтадың', icon: 'GraduationCap', check: (s) => s.lessonsDone.length >= 5, progress: (s) => [s.lessonsDone.length, 5] },
  { id: 'poet', title: 'Жас ақын', description: 'Шығармашылық жұмыс жаздың', icon: 'PenTool', check: (s) => s.creative >= 1 },
  { id: 'essayist', title: 'Эссеші', description: 'Эссе жазып, бағаладың', icon: 'FileText', check: (s) => s.essays >= 1 },
  { id: 'analyst', title: 'Талдаушы', description: 'Өлеңге талдау жасадың', icon: 'Microscope', check: (s) => s.analyses >= 1 },
  { id: 'quiz-master', title: 'Викторина шебері', description: 'Викторинада 80%-дан жоғары нәтиже', icon: 'Trophy', check: (s) => s.quizBest >= 80 },
  { id: 'museum', title: 'Мұражай қонағы', description: 'Әдеби мұражайды аралап шықтың', icon: 'Landmark', check: (s) => s.museum },
  { id: 'dictionary', title: 'Термин білгірі', description: 'Сөздіктегі 15 терминмен таныстың', icon: 'BookMarked', check: (s) => s.dictionary >= 15, progress: (s) => [s.dictionary, 15] },
  { id: 'points-500', title: 'Білім жұлдызы', description: '500 ұпай жинадың', icon: 'Star', check: (_s, p) => p >= 500, progress: (_s, p) => [p, 500] },
  { id: 'points-1500', title: 'Абай шәкірті', description: '1500 ұпай жинадың', icon: 'Crown', check: (_s, p) => p >= 1500, progress: (_s, p) => [p, 1500] },
];

export function levelFromPoints(points: number) {
  const levels = [
    { min: 0, name: 'Жас талап' },
    { min: 100, name: 'Ізденуші' },
    { min: 300, name: 'Оқырман' },
    { min: 600, name: 'Білімпаз' },
    { min: 1000, name: 'Ойшыл' },
    { min: 1500, name: 'Абай шәкірті' },
    { min: 2500, name: 'Дана' },
  ];
  let i = 0;
  while (i + 1 < levels.length && points >= levels[i + 1].min) i++;
  const next = levels[i + 1];
  return { level: i + 1, name: levels[i].name, next: next?.min ?? null, current: levels[i].min };
}

const statsKey = (userId: string) => `abai:stats:${userId}`;
export function loadStats(userId: string): Stats {
  try {
    const raw = local.getItem(statsKey(userId));
    return raw ? { ...emptyStats(), ...JSON.parse(raw) } : emptyStats();
  } catch {
    return emptyStats();
  }
}
export function saveStats(userId: string, s: Stats) {
  try { local.setItem(statsKey(userId), JSON.stringify(s)); } catch { /* noop */ }
}
