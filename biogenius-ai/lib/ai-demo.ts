// ─── BIO AI демо-ассистенті ──────────────────────────────────────
// ANTHROPIC_API_KEY берілмегенде қолданылады. Жауаптар платформаның
// өз оқу мазмұнынан (BIO CLASS, BIO ATLAS) құрастырылады — бұл нақты
// жасанды интеллект ЕМЕС, интерфейсте солай белгіленеді.

import { TOPICS } from "@/data/curriculum";
import { ATLAS } from "@/data/atlas";
import type { Grade, Topic } from "./types";
import { normalizeText } from "./utils";

function stems(text: string): string[] {
  return normalizeText(text)
    .split(" ")
    .filter((w) => w.length >= 3)
    .map((w) => (w.length > 6 ? w.slice(0, 6) : w));
}

function scoreText(query: string[], text: string, weight: number): number {
  const target = stems(text);
  let s = 0;
  for (const q of query) if (target.some((t) => t.startsWith(q) || q.startsWith(t))) s += weight;
  return s;
}

export function findBestTopic(message: string, grade?: Grade): Topic | null {
  const q = stems(message);
  if (!q.length) return null;
  let best: Topic | null = null;
  let bestScore = 0;
  for (const t of TOPICS) {
    let s = scoreText(q, t.title, 5) + scoreText(q, t.keyTerms.map((k) => k.term).join(" "), 3) + scoreText(q, t.summary.join(" "), 0.4);
    if (grade && t.grade === grade) s *= 1.15;
    if (s > bestScore) {
      bestScore = s;
      best = t;
    }
  }
  return bestScore >= 3 ? best : null;
}

const GREET = /^(сәлем|салем|привет|hello|hi|қайырлы|ассалау)/i;
const PRACTICE = /(сұрақ(тар)? құрастыр|сұрақ(тар)? дайында|сұрақтар бер|тест құрастыр|жаттығу|практика|сұрақ қой|тексер мені|сұрақ бер)/i;
const WRONG = /(қате|неге дұрыс емес|түсіндір.*жауап|жауабым)/i;

export function demoAnswer(message: string, grade: Grade = 8): string {
  const msg = message.trim();
  if (!msg) return "Сұрағыңызды жазыңыз 🙂";
  if (GREET.test(msg) && msg.length < 40)
    return `Сәлем! Мен — BIO AI мұғалімімін (демо режим). ${grade}-сынып деңгейінде түсіндіремін.\n\nМаған мысалы былай жазыңыз:\n• «Фотосинтез дегеніміз не?»\n• «Митоз бен мейоздың айырмашылығы»\n• «Генетика бойынша сұрақтар құрастыр»`;

  const topic = findBestTopic(msg, grade);

  if (PRACTICE.test(msg)) {
    const t = topic ?? TOPICS.filter((x) => x.grade === grade)[0];
    const qs = t.questions.slice(0, 3);
    const lines = qs.map((q, i) => {
      if (q.type === "mcq") return `**${i + 1}. ${q.prompt}**\n${q.options.map((o, j) => `   ${String.fromCharCode(65 + j)}) ${o}`).join("\n")}`;
      if (q.type === "tf") return `**${i + 1}. Ақиқат па, жалған ба?** ${q.prompt}`;
      return `**${i + 1}. ${q.prompt}**`;
    });
    const answers = qs.map((q, i) => {
      if (q.type === "mcq") return `${i + 1} — ${String.fromCharCode(65 + q.answer)}: ${q.explanation}`;
      if (q.type === "tf") return `${i + 1} — ${q.answer ? "Ақиқат" : "Жалған"}: ${q.explanation}`;
      return `${i + 1} — ${q.explanation}`;
    });
    return `📝 **«${t.title}»** тақырыбы бойынша жаттығу сұрақтары:\n\n${lines.join("\n\n")}\n\n<details>Жауаптар:\n${answers.join("\n")}</details>\n\nТолық тестті BIO QUIZ бөлімінде тапсыра аласыз.`;
  }

  if (topic) {
    const simple = grade <= 8;
    const intro = WRONG.test(msg)
      ? `Жауабыңызды бірге талдайық. Бұл сұрақ **«${topic.title}»** тақырыбына қатысты.\n\n`
      : `📘 **${topic.title}** (${topic.grade}-сынып, «${topic.section}» бөлімі)\n\n`;
    const body = simple ? topic.summary[0] : topic.summary.join("\n\n");
    const terms = topic.keyTerms
      .slice(0, simple ? 2 : 4)
      .map((k) => `• **${k.term}** — ${k.def}`)
      .join("\n");
    const fact = topic.facts[0] ? `\n\n💡 Қызық дерек: ${topic.facts[0]}` : "";
    const check = topic.questions[0];
    const checkLine =
      check && check.type === "mcq"
        ? `\n\n🧠 Өзіңді тексер: ${check.prompt} (${check.options.join(" / ")})`
        : check && check.type === "tf"
          ? `\n\n🧠 Өзіңді тексер: «${check.prompt}» — ақиқат па, жалған ба?`
          : "";
    return `${intro}${body}\n\n**Негізгі ұғымдар:**\n${terms}${fact}${checkLine}`;
  }

  const atlasHit = ATLAS.find((a) => normalizeText(msg).includes(normalizeText(a.kazakhName).slice(0, 5)));
  if (atlasHit)
    return `🔬 **${atlasHit.kazakhName}** (*${atlasHit.scientificName}*)\n\n${atlasHit.definition}\n\n**Құрылысы:** ${atlasHit.structure}\n**Қызметі:** ${atlasHit.function}`;

  return `Бұл сұраққа демо режимде дайын жауап таппадым. Демо-ассистент тек платформадағы оқу материалдары негізінде жауап береді.\n\nБылай сұрап көріңіз:\n• нақты ұғымды атаңыз (мысалы, «осмос», «Мендель заңдары», «жүрек»);\n• «... бойынша сұрақтар құрастыр» деп жазыңыз.\n\nТолық AI мүмкіндігі үшін әкімші серверде ANTHROPIC_API_KEY орнатуы керек.`;
}
