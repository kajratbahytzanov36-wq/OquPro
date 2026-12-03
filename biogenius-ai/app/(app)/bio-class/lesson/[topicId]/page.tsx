"use client";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, ClipboardList, FlaskConical, Lightbulb, PencilLine, RotateCw, Target } from "lucide-react";
import { useStore } from "@/lib/store";
import { GRADE_META } from "@/data/curriculum";
import { LABS } from "@/data/labs";
import type { Question } from "@/lib/types";
import { Badge, Button, Card, Field, Input, LinkButton, Modal, Tabs, Textarea } from "@/components/ui";
import { QuizRunner } from "@/components/quiz-runner";
import { cn } from "@/lib/utils";

function Flashcards({ terms }: { terms: { term: string; def: string }[] }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  if (!terms.length) return <p className="text-sm text-ink-3">Бұл сабақта негізгі ұғымдар жоқ.</p>;
  const t = terms[i];
  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={() => setFlip((f) => !f)}
        className="relative h-48 w-full max-w-md [perspective:1000px]"
        aria-label="Карточканы аудару"
      >
        <div className={cn("absolute inset-0 rounded-2xl transition-transform duration-500 [transform-style:preserve-3d]", flip && "[transform:rotateY(180deg)]")}>
          <div className="absolute inset-0 grid place-items-center rounded-2xl border border-brand/30 bg-gradient-to-br from-brand/20 to-cyan/10 p-6 [backface-visibility:hidden]">
            <p className="font-display text-2xl font-bold text-ink">{t.term}</p>
            <span className="absolute bottom-3 text-xs text-ink-4">Анықтамасын көру үшін басыңыз</span>
          </div>
          <div className="absolute inset-0 grid place-items-center rounded-2xl border border-violet/30 bg-gradient-to-br from-violet/20 to-indigo-500/10 p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <p className="text-center text-lg text-ink">{t.def}</p>
          </div>
        </div>
      </button>
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => { setI((i - 1 + terms.length) % terms.length); setFlip(false); }}><ArrowLeft className="h-4 w-4" /></Button>
        <span className="text-sm text-ink-3">{i + 1} / {terms.length}</span>
        <Button variant="secondary" size="sm" onClick={() => { setI((i + 1) % terms.length); setFlip(false); }}><ArrowRight className="h-4 w-4" /></Button>
        <Button variant="ghost" size="sm" onClick={() => setFlip((f) => !f)}><RotateCw className="h-4 w-4" /> Аудару</Button>
      </div>
    </div>
  );
}

export default function LessonPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const { topics, data, user, completeLesson, recordQuiz, saveTopicOverride } = useStore();
  const topic = topics.find((t) => t.id === topicId);
  const [tab, setTab] = useState<"learn" | "cards" | "test">("learn");
  const [editOpen, setEditOpen] = useState(false);
  const [edit, setEdit] = useState({ title: "", summary: "", objectives: "" });

  const questions = useMemo<Question[]>(() => {
    if (!topic) return [];
    const qs = [...topic.questions];
    if (topic.keyTerms.length >= 2)
      qs.push({ id: `${topic.id}-match`, type: "match", topicId: topic.id, grade: topic.grade, prompt: "Ұғымды анықтамасымен сәйкестендіріңіз", pairs: topic.keyTerms.slice(0, 4).map((k) => ({ left: k.term, right: k.def })), explanation: "Негізгі ұғымдарды қайталаңыз." });
    return qs;
  }, [topic]);

  if (!topic) {
    if (topics.length) notFound();
    return null;
  }
  const meta = GRADE_META[topic.grade];
  const done = data.completedLessons.includes(topic.id);
  const siblings = topics.filter((t) => t.grade === topic.grade).sort((a, b) => a.order - b.order);
  const idx = siblings.findIndex((t) => t.id === topic.id);
  const nextTopic = siblings[idx + 1];
  const labs = LABS.filter((l) => l.topicId === topic.id);
  const isTeacher = user?.role !== "student";

  return (
    <div className="mx-auto max-w-5xl">
      <Link href={`/bio-class/${topic.grade}`} className="mb-4 inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink"><ArrowLeft className="h-4 w-4" /> {meta.title}</Link>
      <div className="relative mb-6 overflow-hidden rounded-3xl border border-white/10 p-6 sm:p-8" style={{ background: `linear-gradient(135deg, ${meta.color}30, #0B1220 70%)` }}>
        <div className="flex flex-wrap items-center gap-2">
          <Badge color={meta.color}>{topic.grade}-сынып</Badge>
          <Badge color="#94A3B8">{topic.section}</Badge>
          {done && <Badge color="#20C997"><CheckCircle2 className="h-3 w-3" /> Аяқталды</Badge>}
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">{topic.title}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {isTeacher && (
            <Button variant="secondary" size="sm" onClick={() => { setEdit({ title: topic.title, summary: topic.summary.join("\n\n"), objectives: topic.objectives.join("\n") }); setEditOpen(true); }}>
              <PencilLine className="h-4 w-4" /> Тақырыпты өңдеу
            </Button>
          )}
          <LinkButton size="sm" variant="ghost" href={`/ai-teacher?q=${encodeURIComponent(`${topic.title} тақырыбын маған түсіндірші`)}`}><Bot className="h-4 w-4" /> BIO AI-дан сұрау</LinkButton>
        </div>
      </div>

      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "learn", label: "Сабақ", icon: <Lightbulb className="h-4 w-4" /> },
          { id: "cards", label: "Ұғым карточкалары", icon: <RotateCw className="h-4 w-4" /> },
          { id: "test", label: `Тест (${questions.length})`, icon: <ClipboardList className="h-4 w-4" /> },
        ]}
      />

      {tab === "learn" && (
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            <Card>
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink"><Target className="h-5 w-5 text-brand" /> Оқу мақсаттары</h2>
              <ul className="space-y-2">
                {topic.objectives.map((o) => (
                  <li key={o} className="flex gap-2 text-sm text-ink-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{o}</li>
                ))}
              </ul>
            </Card>
            <Card>
              <h2 className="mb-3 font-display text-lg font-semibold text-ink">Теориялық материал</h2>
              <div className="space-y-4 leading-relaxed text-ink-2">
                {topic.summary.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </Card>
            {topic.facts.length > 0 && (
              <div className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-5">
                <p className="mb-1 font-semibold text-amber-200">💡 Қызықты дерек</p>
                {topic.facts.map((f) => <p key={f} className="text-sm text-ink-2">{f}</p>)}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              {done ? (
                <span className="inline-flex items-center gap-2 rounded-xl bg-brand/15 px-4 py-2.5 text-sm font-medium text-brand"><CheckCircle2 className="h-4 w-4" /> Сабақ аяқталды</span>
              ) : (
                <Button size="lg" onClick={() => completeLesson(topic.id, topic.title)}><CheckCircle2 className="h-4 w-4" /> Сабақты аяқтадым (+10)</Button>
              )}
              <Button size="lg" variant="secondary" onClick={() => setTab("test")}>Тестке өту (+20) <ArrowRight className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className="space-y-4">
            <Card>
              <h3 className="mb-3 font-semibold text-ink">Негізгі ұғымдар</h3>
              <dl className="space-y-3">
                {topic.keyTerms.map((k) => (
                  <div key={k.term}>
                    <dt className="text-sm font-semibold text-cyan">{k.term}</dt>
                    <dd className="text-sm text-ink-3">{k.def}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            {labs.length > 0 && (
              <Card>
                <h3 className="mb-3 font-semibold text-ink">Зертханалық жұмыс</h3>
                {labs.map((l) => (
                  <Link key={l.id} href={`/bio-lab/${l.id}`} className="flex items-center gap-2 rounded-lg p-2 text-sm text-ink-2 hover:bg-white/5 hover:text-ink">
                    <FlaskConical className="h-4 w-4 text-brand" /> {l.title}
                  </Link>
                ))}
              </Card>
            )}
            {nextTopic && (
              <Link href={`/bio-class/lesson/${nextTopic.id}`} className="block rounded-2xl border border-line bg-card/60 p-4 hover:border-white/25">
                <p className="text-xs text-ink-4">Келесі сабақ</p>
                <p className="font-semibold text-ink">{nextTopic.title} →</p>
              </Link>
            )}
          </div>
        </div>
      )}

      {tab === "cards" && (
        <Card><Flashcards terms={topic.keyTerms} /></Card>
      )}

      {tab === "test" && (
        <Card>
          <QuizRunner
            key={topic.id}
            questions={questions}
            title={topic.title}
            onComplete={(o) =>
              recordQuiz({
                quizId: `topic:${topic.id}`, quizTitle: topic.title, grade: topic.grade, topicIds: [topic.id],
                score: o.score, total: o.total, percent: o.percent, durationSec: o.durationSec,
                topicBreakdown: { [topic.id]: { correct: o.score, total: o.total } },
              })
            }
          />
        </Card>
      )}

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Тақырыпты өңдеу" wide>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const summary = edit.summary.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
            const objectives = edit.objectives.split("\n").map((s) => s.trim()).filter(Boolean);
            if (edit.title.trim().length < 3 || !summary.length || !objectives.length) return;
            saveTopicOverride(topic.id, { title: edit.title.trim(), summary, objectives });
            setEditOpen(false);
          }}
        >
          <Field label="Атауы" error={edit.title.trim().length < 3 ? "Кемінде 3 таңба" : undefined}>
            <Input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
          </Field>
          <Field label="Оқу мақсаттары (әр жолға бір мақсат, ресми кодтарды қосуға болады)" error={!edit.objectives.trim() ? "Кемінде бір мақсат" : undefined}>
            <Textarea value={edit.objectives} onChange={(e) => setEdit({ ...edit, objectives: e.target.value })} className="min-h-[110px]" />
          </Field>
          <Field label="Теория (абзацтарды бос жолмен бөліңіз)" error={!edit.summary.trim() ? "Мәтін бос болмауы керек" : undefined}>
            <Textarea value={edit.summary} onChange={(e) => setEdit({ ...edit, summary: e.target.value })} className="min-h-[200px]" />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>Болдырмау</Button>
            <Button type="submit">Сақтау</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
