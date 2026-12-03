"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { BookOpen, ClipboardList, Eye, PersonStanding, ScanLine } from "lucide-react";
import { BODY_SYSTEMS } from "@/data/anatomy";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, Modal, PageHeader } from "@/components/ui";
import { With3D } from "@/components/three/webgl";
import { QuizRunner } from "@/components/quiz-runner";
import type { OrganId } from "@/components/three/human-body";

const HumanBody3D = dynamic(() => import("@/components/three/human-body"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-white/5" /> });

/** WebGL жоқ құрылғыларға арналған 2D сызба */
function Body2D({ selected, onSelect }: { selected: OrganId | null; onSelect: (id: OrganId) => void }) {
  const spots: { id: OrganId; x: number; y: number }[] = [
    { id: "brain", x: 100, y: 30 }, { id: "nervous", x: 100, y: 75 }, { id: "lungs", x: 82, y: 110 }, { id: "heart", x: 110, y: 118 },
    { id: "digestive", x: 100, y: 160 }, { id: "urinary", x: 86, y: 185 }, { id: "reproductive", x: 100, y: 215 }, { id: "muscles", x: 140, y: 150 },
    { id: "skeleton", x: 80, y: 290 }, { id: "circulatory", x: 125, y: 290 },
  ];
  return (
    <svg viewBox="0 0 200 380" className="mx-auto h-full max-h-[520px]">
      <g fill="#1E3A5F" stroke="#35C6E8" strokeOpacity="0.4">
        <circle cx="100" cy="35" r="26" /><rect x="90" y="58" width="20" height="14" />
        <path d="M60 75 h80 l10 140 h-100 z" /><rect x="35" y="78" width="20" height="130" rx="10" /><rect x="145" y="78" width="20" height="130" rx="10" />
        <rect x="65" y="215" width="30" height="150" rx="12" /><rect x="105" y="215" width="30" height="150" rx="12" />
      </g>
      {spots.map((s) => {
        const sys = BODY_SYSTEMS.find((b) => b.id === s.id)!;
        return (
          <g key={s.id} role="button" tabIndex={0} aria-label={sys.name} onClick={() => onSelect(s.id)} onKeyDown={(e) => e.key === "Enter" && onSelect(s.id)} className="cursor-pointer">
            <circle cx={s.x} cy={s.y} r={selected === s.id ? 11 : 8} fill={sys.color} stroke="#0B1220" strokeWidth="2" />
          </g>
        );
      })}
    </svg>
  );
}

export default function Human360Page() {
  const { recordQuiz, data } = useStore();
  const [sel, setSel] = useState<OrganId | null>("heart");
  const [xray, setXray] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const sys = BODY_SYSTEMS.find((b) => b.id === sel) ?? null;
  const passed = (id: string) => data.quizAttempts.some((a) => a.quizId === `human360:${id}` && a.percent >= 50);

  return (
    <div>
      <PageHeader title="HUMAN 360" subtitle="Адам ағзасының интерактивті 3D моделі: мүшені басып, құрылысы мен қызметін зерттеңіз" icon={<PersonStanding className="h-7 w-7" />} color="#8B7CFF"
        actions={<Button variant={xray ? "primary" : "secondary"} onClick={() => setXray(!xray)}><ScanLine className="h-4 w-4" /> Рентген режимі</Button>} />
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <Card className="!p-0">
          <div className="relative h-[460px] sm:h-[560px]">
            <With3D fallback={<div className="h-full p-4"><Body2D selected={sel} onSelect={setSel} /></div>}>
              <HumanBody3D selected={sel} onSelect={setSel} xray={xray} />
            </With3D>
            <p className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-bg/70 px-2 py-1 text-xs text-ink-4">Тышқанмен айналдырыңыз · дөңгелекпен үлкейтіңіз · мүшені басыңыз</p>
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-line p-3">
            {BODY_SYSTEMS.map((b) => (
              <button key={b.id} onClick={() => setSel(b.id as OrganId)} className={cn("flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs", sel === b.id ? "border-white/40 bg-white/10 text-ink" : "border-line text-ink-3 hover:text-ink")}>
                <span className="h-2 w-2 rounded-full" style={{ background: b.color }} />{b.name}{passed(b.id) && " ✓"}
              </button>
            ))}
          </div>
        </Card>

        {sys ? (
          <Card className="space-y-4">
            <div>
              <Badge color={sys.color}>{sys.organ}</Badge>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">{sys.name}</h2>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-4">Қызметі</p>
              <p className="text-sm text-ink-2">{sys.function}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-4">Құрылысы</p>
              <p className="text-sm text-ink-2">{sys.description}</p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-4">Негізгі бөліктері</p>
              <div className="flex flex-wrap gap-1.5">{sys.parts.map((p) => <span key={p} className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-ink-2">{p}</span>)}</div>
            </div>
            <div className="rounded-xl border border-amber-400/30 bg-amber-400/[0.07] p-3">
              <p className="mb-1 text-sm font-semibold text-amber-200">💡 Қызықты деректер</p>
              <ul className="space-y-1 text-sm text-ink-2">{sys.facts.map((f) => <li key={f}>• {f}</li>)}</ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setQuizOpen(true)}><ClipboardList className="h-4 w-4" /> Мини-тест ({sys.quiz.length})</Button>
              {sys.lessonId && <Link href={`/bio-class/lesson/${sys.lessonId}`} className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm text-ink-2 hover:text-ink"><BookOpen className="h-4 w-4" /> Сабақ</Link>}
            </div>
          </Card>
        ) : (
          <Card className="grid place-items-center text-center"><Eye className="mb-2 h-8 w-8 text-ink-4" /><p className="text-ink-3">Мүшені таңдаңыз</p></Card>
        )}
      </div>

      {sys && (
        <Modal open={quizOpen} onClose={() => setQuizOpen(false)} title={`${sys.name} — мини-тест`} wide>
          <QuizRunner
            key={sys.id}
            questions={sys.quiz}
            title={sys.name}
            onExit={() => setQuizOpen(false)}
            onComplete={(o) => recordQuiz({ quizId: `human360:${sys.id}`, quizTitle: `HUMAN 360: ${sys.name}`, grade: 8, topicIds: sys.lessonId ? [sys.lessonId] : [], score: o.score, total: o.total, percent: o.percent, durationSec: o.durationSec, topicBreakdown: sys.lessonId ? { [sys.lessonId]: { correct: o.score, total: o.total } } : {} })}
          />
        </Modal>
      )}
    </div>
  );
}
