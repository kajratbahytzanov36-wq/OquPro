// ─── BIO AI мұғалімі: серверлік эндпоинт ─────────────────────────
// API кілті тек серверде оқылады (process.env), браузерге берілмейді.
import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { z } from "zod";
import { demoAnswer } from "@/lib/ai-demo";
import type { Grade } from "@/lib/types";

export const runtime = "nodejs";

const BodySchema = z.object({
  grade: z.number().int().min(7).max(11).default(8),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(40),
});

const FALLBACK_CAPABLE = new Set(["claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-5", "claude-opus-5"]);

function systemPrompt(grade: number): string {
  return `Сен — BIOGENIUS AI платформасындағы «BIO AI мұғалімі», Қазақстан мектептеріндегі ${grade}-сынып оқушысына биологияны түсіндіретін мейірімді мұғалімсің.

Ережелер:
- Әрқашан қазақ тілінде жауап бер (оқушы басқа тілде сұраса да, қысқаша сол тілде түсіндіріп, қазақша терминдерді көрсет).
- Түсіндіруді ${grade}-сынып деңгейіне бейімде: ${grade <= 8 ? "қарапайым сөздер, күнделікті өмірден мысалдар, қысқа сөйлемдер" : "ғылыми терминдер, механизмдер, формулалар мен теңдеулер"}.
- Қазақстанның жаңартылған білім беру мазмұнындағы биология бағдарламасына сай бол; Қазақстан табиғатынан мысал келтір.
- Жауапты 120–250 сөзбен шектеп, құрылымды жаз: қысқа түсініктеме, негізгі ұғымдар (тізім), бір тексеру сұрағы.
- Оқушы «сұрақ құрастыр» десе — 3–5 тест сұрағын жауаптарымен бірге бер.
- Оқушы қате жауабын түсіндіруді сұраса — неге қате екенін және дұрыс ойлау жолын көрсет, оқушыны айыптама.
- Ғылыми тұрғыдан дәл бол. Білмесең — білмейтініңді айт. Медициналық диагноз қойма, дәрігерге кеңес алуды ұсын.
- Формат: **қалың** мәтін және «• » тізімдері ғана.`;
}

// Қарапайым жад ішіндегі шектеу (бір IP — минутына 20 сұрау)
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 20;
}

export async function GET() {
  return NextResponse.json({ mode: process.env.ANTHROPIC_API_KEY ? "live" : "demo" });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) return NextResponse.json({ error: "Тым көп сұрау. Бір минуттан кейін қайталаңыз." }, { status: 429 });

  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Сұрау пішімі қате." }, { status: 400 });
  }

  const last = body.messages[body.messages.length - 1];
  if (last.role !== "user") return NextResponse.json({ error: "Соңғы хабарлама оқушыдан болуы керек." }, { status: 400 });

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ mode: "demo", content: demoAnswer(last.content, body.grade as Grade) });
  }

  const model = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
  const client = new Anthropic();
  // Хабарламалар user-тен басталуы тиіс
  const firstUser = body.messages.findIndex((m) => m.role === "user");
  const messages = body.messages.slice(firstUser).map((m) => ({ role: m.role, content: m.content }));

  try {
    const response = await client.beta.messages.create({
      model,
      max_tokens: 8000,
      system: systemPrompt(body.grade),
      output_config: { effort: "low" },
      messages,
      ...(FALLBACK_CAPABLE.has(model) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    });
    if (response.stop_reason === "refusal") {
      return NextResponse.json({ mode: "live", content: "Кешіріңіз, бұл сұраққа жауап бере алмаймын. Биология тақырыбындағы басқа сұрақ қойып көріңіз." });
    }
    const text = response.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return NextResponse.json({ mode: "live", content: text || "Жауап бос келді, қайталап көріңіз." });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError)
      return NextResponse.json({ error: "AI кілті жарамсыз. Әкімшіге хабарласыңыз." }, { status: 502 });
    if (error instanceof Anthropic.RateLimitError)
      return NextResponse.json({ error: "AI қызметі бос емес, біраздан соң қайталаңыз." }, { status: 503 });
    if (error instanceof Anthropic.APIError)
      return NextResponse.json({ error: `AI қызметінің қатесі (${error.status ?? "?"}).` }, { status: 502 });
    return NextResponse.json({ error: "AI қызметіне қосылу мүмкін болмады." }, { status: 502 });
  }
}
