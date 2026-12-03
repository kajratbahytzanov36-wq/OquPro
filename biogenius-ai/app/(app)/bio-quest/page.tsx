"use client";
import { useState } from "react";
import { ArrowLeft, Award, Gamepad2, Lock, Play, Star, Trophy } from "lucide-react";
import { QUESTS, type QuestGame } from "@/data/quests";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, PageHeader, ProgressBar } from "@/components/ui";
import { Icon } from "@/components/icon";
import { QuizRunner } from "@/components/quiz-runner";

export default function BioQuestPage() {
  const { data, completeQuestLevel } = useStore();
  const [game, setGame] = useState<QuestGame | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [phase, setPhase] = useState<"story" | "play">("story");
  const [last, setLast] = useState<{ passed: boolean; score: number; total: number } | null>(null);
  const progress = (id: string) => data.questProgress[id] ?? 0;
  const badges = QUESTS.filter((q) => progress(q.id) >= q.levels.length);

  if (game && level !== null) {
    const L = game.levels[level];
    const need = Math.ceil((L.questions.length * 2) / 3);
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => { setLevel(null); setLast(null); }} className="mb-4 inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink"><ArrowLeft className="h-4 w-4" /> {game.title}</button>
        <div className="mb-4 rounded-3xl border border-white/10 p-6" style={{ background: `linear-gradient(135deg, ${game.color}30, #0B1220 70%)` }}>
          <Badge color={game.color}>{level + 1}-деңгей</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink">{L.title}</h1>
        </div>
        {phase === "story" ? (
          <Card className="space-y-4">
            <p className="text-lg leading-relaxed text-ink-2">📜 {L.story}</p>
            <p className="text-sm text-ink-4">{L.questions.length} тапсырма · өту үшін кемінде {need} дұрыс жауап · сыйлық +40 BIO POINTS</p>
            <Button size="lg" onClick={() => setPhase("play")}><Play className="h-4 w-4" /> Бастау</Button>
          </Card>
        ) : (
          <Card>
            {last && (
              <div className={cn("mb-4 rounded-xl border p-3 text-sm", last.passed ? "border-brand/40 bg-brand/10 text-brand" : "border-amber-400/40 bg-amber-400/10 text-amber-200")}>
                {last.passed ? (level + 1 < game.levels.length ? `Деңгей өтілді! ${level + 2}-деңгей ашылды.` : `Ойын аяқталды! «${game.badge}» белгісін алдыңыз 🏅`) : `${last.score}/${last.total} — деңгейден өту үшін ${need} дұрыс жауап керек. Қайта көріңіз!`}
              </div>
            )}
            <QuizRunner
              key={`${game.id}-${level}`}
              questions={L.questions}
              title={L.title}
              rewardNote={`Өту шарты: кемінде ${need} дұрыс жауап.`}
              onExit={() => { setLevel(null); setLast(null); }}
              onComplete={(o) => {
                const passed = o.score >= need;
                setLast({ passed, score: o.score, total: o.total });
                if (passed) return completeQuestLevel(game.id, level, `${game.title} — ${L.title}`);
              }}
            />
            {last?.passed && level + 1 < game.levels.length && (
              <Button className="mt-4" onClick={() => { setLevel(level + 1); setPhase("story"); setLast(null); }}>Келесі деңгей →</Button>
            )}
          </Card>
        )}
      </div>
    );
  }

  if (game) {
    const p = progress(game.id);
    return (
      <div className="mx-auto max-w-4xl">
        <button onClick={() => setGame(null)} className="mb-4 inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink"><ArrowLeft className="h-4 w-4" /> BIO QUEST</button>
        <div className="mb-6 flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-2xl" style={{ background: `${game.color}22`, color: game.color }}><Icon name={game.icon} className="h-8 w-8" /></div>
          <div>
            <h1 className="font-display text-3xl font-bold text-ink">{game.title}</h1>
            <p className="text-ink-3">{game.subtitle}</p>
          </div>
        </div>
        <div className="space-y-3">
          {game.levels.map((L, i) => {
            const done = i < p;
            const locked = i > p;
            return (
              <Card key={L.title} className={cn("flex items-center gap-4", locked && "opacity-50")}>
                <div className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-full font-display text-lg font-bold", done ? "bg-brand text-bg" : locked ? "bg-white/5 text-ink-4" : "bg-cyan/20 text-cyan")}>
                  {locked ? <Lock className="h-5 w-5" /> : done ? <Star className="h-5 w-5" /> : i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{i + 1}-деңгей: {L.title}</p>
                  <p className="line-clamp-1 text-sm text-ink-3">{L.story}</p>
                </div>
                <Button variant={done ? "secondary" : "primary"} disabled={locked} onClick={() => { setLevel(i); setPhase("story"); setLast(null); }}>
                  {locked ? "Құлыптаулы" : done ? "Қайталау" : "Ойнау"}
                </Button>
              </Card>
            );
          })}
        </div>
        {p >= game.levels.length && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
            <Award className="h-8 w-8 text-amber-300" />
            <p className="text-ink">Белгі алынды: <b>{game.badge}</b></p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="BIO QUEST" subtitle="Білімдік ойындар: деңгейлерден өтіп, белгілер мен BIO POINTS жинаңыз (әр деңгей +40)" icon={<Gamepad2 className="h-7 w-7" />} color="#F5B940" />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Trophy className="h-5 w-5 text-amber-300" />
        <span className="text-sm text-ink-3">Белгілер:</span>
        {badges.length === 0 ? <span className="text-sm text-ink-4">әзірге жоқ — бір ойынның барлық деңгейін өтіңіз</span> : badges.map((b) => <Badge key={b.id} color={b.color}>🏅 {b.badge}</Badge>)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {QUESTS.map((q) => {
          const p = progress(q.id);
          return (
            <button key={q.id} onClick={() => setGame(q)} className="group rounded-2xl border border-line bg-card/70 p-5 text-left transition hover:-translate-y-0.5 hover:border-white/25">
              <div className="flex items-start justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: `${q.color}22`, color: q.color }}><Icon name={q.icon} className="h-6 w-6" /></div>
                <span className="text-sm text-ink-4">{p} / {q.levels.length}</span>
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-ink group-hover:text-brand">{q.title}</h2>
              <p className="mt-1 text-sm text-ink-3">{q.subtitle}</p>
              <ProgressBar className="mt-4" value={(p / q.levels.length) * 100} color={q.color} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
