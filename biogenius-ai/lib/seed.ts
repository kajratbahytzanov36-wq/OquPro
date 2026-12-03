// ─── Демо деректер (тек демо режимде, браузерде сақталады) ───────
import { TOPICS } from "@/data/curriculum";
import { LABS } from "@/data/labs";
import { POINT_VALUES } from "./points";
import type { CustomQuiz, DB, Grade, LocalUser, PointEntry, QuizAttempt, StudentData } from "./types";
import { seededRandom } from "./utils";

export const DEMO_PASSWORD = "demo123";
/** sha256("biogenius:demo123") */
const DEMO_HASH = "c0a14a3733fa4217a72c2a54acaca9d6c0016d85e9df5e00ad06c4dbef1d2e8f";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const DEMO_IDS = {
  teacher: id(1),
  admin: id(2),
  student: id(10),
  klass: id(100),
};

export function emptyStudentData(): StudentData {
  return { completedLessons: [], points: [], quizAttempts: [], labResults: [], research: [], activity: [], chat: [], questProgress: {}, flags: {} };
}

function daysAgo(d: number, h = 10): string {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(h, (d * 7) % 60, 0, 0);
  return t.toISOString();
}

function user(n: number, fullName: string, email: string, role: LocalUser["role"], grade: Grade, hue: number): LocalUser {
  return { id: id(n), fullName, email, role, grade, school: "№ 25 мектеп-лицей", avatarHue: hue, createdAt: daysAgo(40), passwordHash: DEMO_HASH };
}

function seededProgress(seed: string, grade: Grade, strength: number): StudentData {
  const rnd = seededRandom(seed);
  const data = emptyStudentData();
  const topics = [...TOPICS.filter((t) => t.grade === grade - 1 || t.grade === grade)];
  const count = Math.floor(topics.length * (0.25 + strength * 0.5));
  const points: PointEntry[] = [];
  topics.slice(0, count).forEach((t, i) => {
    const at = daysAgo(30 - Math.floor((i / count) * 28), 9 + (i % 8));
    data.completedLessons.push(t.id);
    points.push({ key: `lesson:${t.id}`, source: "lesson", points: POINT_VALUES.lesson, label: `Сабақ: ${t.title}`, at });
    if (rnd() < 0.7) {
      const total = t.questions.length;
      const correct = Math.max(0, Math.min(total, Math.round(total * (0.35 + strength * 0.55 + (rnd() - 0.5) * 0.4))));
      const attempt: QuizAttempt = {
        id: id(5000 + Math.floor(rnd() * 1e6)),
        quizId: `topic:${t.id}`,
        quizTitle: t.title,
        grade: t.grade,
        topicIds: [t.id],
        score: correct,
        total,
        percent: Math.round((correct / total) * 100),
        durationSec: 40 + Math.floor(rnd() * 120),
        at,
        topicBreakdown: { [t.id]: { correct, total } },
      };
      data.quizAttempts.push(attempt);
      points.push({ key: `quiz:topic:${t.id}`, source: "quiz", points: POINT_VALUES.quiz, label: `Тест: ${t.title}`, at });
    }
  });
  LABS.slice(0, Math.floor(1 + strength * 4)).forEach((l, i) => {
    const at = daysAgo(20 - i * 3, 14);
    data.labResults.push({ id: id(9000 + i + Math.floor(rnd() * 1e5)), labId: l.id, labTitle: l.title, rows: [], conclusion: "Демо: зертханалық жұмыс орындалды.", at });
    points.push({ key: `lab:${l.id}`, source: "lab", points: POINT_VALUES.lab, label: `Зертхана: ${l.title}`, at });
  });
  data.points = points.sort((a, b) => a.at.localeCompare(b.at));
  data.activity = points
    .slice(-6)
    .reverse()
    .map((p, i) => ({ id: id(7000 + i + Math.floor(rnd() * 1e5)), kind: p.source === "lab" ? "lab" : p.source === "quiz" ? "quiz" : "lesson", text: p.label, at: p.at }));
  return data;
}

export function createSeedDb(): DB {
  const teacher = user(1, "Айгүл Нұрланқызы", "teacher@demo.kz", "teacher", 8, 280);
  const admin = user(2, "Жүйе әкімшісі", "admin@demo.kz", "admin", 8, 30);
  const students: [number, string, string, number, number][] = [
    [10, "Алихан Серікұлы", "alihan@demo.kz", 160, 0.55],
    [11, "Айдана Болатқызы", "aidana@demo.kz", 330, 0.85],
    [12, "Нұрсұлтан Ерланұлы", "nursultan@demo.kz", 200, 0.35],
    [13, "Дана Қайратқызы", "dana@demo.kz", 20, 0.7],
    [14, "Ерасыл Мұратұлы", "erasyl@demo.kz", 100, 0.2],
    [15, "Томирис Асқарқызы", "tomiris@demo.kz", 300, 0.6],
  ];
  const users: LocalUser[] = [teacher, admin, ...students.map(([n, name, email, hue]) => user(n, name, email, "student", 8, hue))];
  const data: DB["data"] = {};
  students.forEach(([n, , email, , strength]) => {
    data[id(n)] = seededProgress(email, 8, strength);
  });
  data[teacher.id] = emptyStudentData();
  data[admin.id] = emptyStudentData();
  // Алиханның AI тарихы
  data[DEMO_IDS.student].chat = [];

  const quiz: CustomQuiz = {
    id: id(200),
    teacherId: teacher.id,
    title: "Жүрек және қан айналымы — бақылау тесті",
    grade: 8,
    topicId: "g8-heart",
    createdAt: daysAgo(6),
    questions: [
      { id: id(201), type: "mcq", prompt: "Оттекке бай қан өкпеден жүректің қай бөліміне келеді?", options: ["Оң жүрекше", "Сол жүрекше", "Оң қарынша", "Сол қарынша"], answer: 1, explanation: "Өкпе веналары сол жүрекшеге құяды.", topicId: "g8-heart", grade: 8 },
      { id: id(202), type: "tf", prompt: "Капиллярлардың қабырғасы бір қабат жасушадан тұрады.", answer: true, explanation: "Сондықтан зат алмасу оңай жүреді.", topicId: "g8-heart", grade: 8 },
      { id: id(203), type: "mcq", prompt: "Жүрек қақпақшаларының қызметі:", options: ["Қанды тазарту", "Қанның кері ағуына жол бермеу", "Гормон бөлу", "Оттек сіңіру"], answer: 1, explanation: "Қақпақшалар қанды бір бағытта өткізеді.", topicId: "g8-heart", grade: 8 },
      { id: id(204), type: "fill", prompt: "Бос орынды толтырыңыз", text: "Ең ірі артерия — ___ .", blanks: [["қолқа", "аорта"]], explanation: "Қолқа сол қарыншадан шығады.", topicId: "g8-heart", grade: 8 },
    ],
  };

  const klass = { id: DEMO_IDS.klass, name: "8 «А» сыныбы", grade: 8 as Grade, teacherId: teacher.id, joinCode: "BIO8A1", studentIds: students.map(([n]) => id(n)), createdAt: daysAgo(35) };
  const assignments = [
    { id: id(300), classId: klass.id, teacherId: teacher.id, type: "lesson" as const, title: "Жүрек және қан айналымы", description: "Сабақты оқып, негізгі ұғымдарды үйреніңіз.", topicId: "g8-heart", dueDate: daysAgo(-3).slice(0, 10), createdAt: daysAgo(5) },
    { id: id(301), classId: klass.id, teacherId: teacher.id, type: "quiz" as const, title: quiz.title, description: "Тестті бір рет тапсырыңыз, уақыт — 5 минут.", quizId: quiz.id, dueDate: daysAgo(-5).slice(0, 10), createdAt: daysAgo(4) },
    { id: id(302), classId: klass.id, teacherId: teacher.id, type: "homework" as const, title: "Өз пульсіңді зертте", description: "Тыныштықта, 20 отырып-тұрудан кейін және 2 минут демалғаннан кейін пульсіңді өлшеп, нәтижені және қорытындыны жаз.", dueDate: daysAgo(-2).slice(0, 10), createdAt: daysAgo(3) },
  ];
  const submissions = [
    { id: id(400), assignmentId: id(302), studentId: id(11), content: "Тыныштықта: 74, жүктемеден кейін: 118, 2 минуттан соң: 86. Қорытынды: жүктеме кезінде бұлшықеттерге оттек көп қажет болғандықтан жүрек жиі соғады.", submittedAt: daysAgo(1), status: "graded" as const, score: 10, feedback: "Өте жақсы, қорытынды нақты!" },
    { id: id(401), assignmentId: id(302), studentId: id(13), content: "Тыныштықта 80, жүгіргеннен кейін 124, демалғаннан кейін 90.", submittedAt: daysAgo(1, 18), status: "submitted" as const },
    { id: id(402), assignmentId: id(302), studentId: id(15), content: "72 → 110 → 82. Пульс жүктемеден кейін өсті, демалғанда біртіндеп қалпына келді.", submittedAt: daysAgo(0, 8), status: "submitted" as const },
  ];

  return {
    version: 1,
    users,
    sessionUserId: null,
    data,
    classes: [klass],
    assignments,
    submissions,
    quizzes: [quiz],
    topicOverrides: {},
    customTopics: [],
    lang: "kk",
  };
}
