"use client";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { QUESTION_TYPE_LABEL } from "@/lib/quiz";
import { GRADES, type CustomQuiz, type Grade, type Question } from "@/lib/types";
import { uid } from "@/lib/utils";
import { Badge, Button, Card, Field, Input, Select, Textarea } from "@/components/ui";

type Draft = Pick<CustomQuiz, "id" | "title" | "grade" | "topicId" | "questions"> & { createdAt?: string };

function newQuestion(type: "mcq" | "tf" | "short", grade: Grade, topicId?: string): Question {
  const base = { id: uid(), prompt: "", explanation: "", grade, topicId };
  if (type === "mcq") return { ...base, type, options: ["", "", "", ""], answer: 0 };
  if (type === "tf") return { ...base, type, answer: true };
  return { ...base, type, keywords: [[""]], minKeywords: 1, sample: "" };
}

function validate(q: Question): string | null {
  if (q.prompt.trim().length < 5) return "Сұрақ мәтіні тым қысқа";
  if (q.type === "mcq" && q.options.some((o) => !o.trim())) return "Барлық жауап нұсқаларын толтырыңыз";
  if (q.type === "short" && !q.keywords.flat().some((k) => k.trim())) return "Кемінде бір кілт сөз керек";
  return null;
}

export function QuizBuilder({ initial, onDone }: { initial?: CustomQuiz; onDone: () => void }) {
  const { topics, saveQuiz } = useStore();
  const [d, setD] = useState<Draft>(initial ?? { id: uid(), title: "", grade: 8, topicId: undefined, questions: [] });
  const [bankTopic, setBankTopic] = useState(initial?.topicId ?? "");
  const [err, setErr] = useState<string | null>(null);
  const gradeTopics = topics.filter((t) => t.grade === d.grade);
  const bank = useMemo(() => topics.find((t) => t.id === bankTopic)?.questions ?? [], [topics, bankTopic]);

  const setQ = (id: string, next: Question) => setD({ ...d, questions: d.questions.map((q) => (q.id === id ? next : q)) });
  const move = (i: number, dir: -1 | 1) => {
    const qs = [...d.questions];
    const j = i + dir;
    if (j < 0 || j >= qs.length) return;
    [qs[i], qs[j]] = [qs[j], qs[i]];
    setD({ ...d, questions: qs });
  };
  const save = () => {
    if (d.title.trim().length < 3) return setErr("Тест атауын жазыңыз (кемінде 3 таңба)");
    if (!d.questions.length) return setErr("Кемінде бір сұрақ қосыңыз");
    for (const [i, q] of d.questions.entries()) {
      const e = validate(q);
      if (e) return setErr(`${i + 1}-сұрақ: ${e}`);
    }
    setErr(null);
    saveQuiz({ ...d, title: d.title.trim() });
    onDone();
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <Card className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_140px_1fr]">
          <Field label="Тест атауы"><Input value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} placeholder="Мысалы: Жасуша — бақылау тесті" /></Field>
          <Field label="Сынып"><Select value={d.grade} onChange={(e) => setD({ ...d, grade: Number(e.target.value) as Grade, topicId: undefined })}>{GRADES.map((g) => <option key={g} value={g}>{g}-сынып</option>)}</Select></Field>
          <Field label="Тақырып (міндетті емес)"><Select value={d.topicId ?? ""} onChange={(e) => setD({ ...d, topicId: e.target.value || undefined })}><option value="">—</option>{gradeTopics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</Select></Field>
        </div>

        {d.questions.length === 0 && <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-3">Сұрақ қосыңыз немесе оң жақтағы банктен таңдаңыз.</p>}
        {d.questions.map((q, i) => (
          <div key={q.id} className="rounded-2xl border border-line bg-bg2 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <Badge color="#35C6E8">{i + 1}. {QUESTION_TYPE_LABEL[q.type]}</Badge>
              <div className="flex gap-1">
                <button onClick={() => move(i, -1)} className="rounded p-1 text-ink-4 hover:text-ink" aria-label="Жоғары"><ArrowUp className="h-4 w-4" /></button>
                <button onClick={() => move(i, 1)} className="rounded p-1 text-ink-4 hover:text-ink" aria-label="Төмен"><ArrowDown className="h-4 w-4" /></button>
                <button onClick={() => setD({ ...d, questions: d.questions.filter((x) => x.id !== q.id) })} className="rounded p-1 text-ink-4 hover:text-red-400" aria-label="Сұрақты өшіру"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            {q.type === "mcq" || q.type === "tf" || q.type === "short" ? (
              <div className="space-y-3">
                <Textarea value={q.prompt} onChange={(e) => setQ(q.id, { ...q, prompt: e.target.value })} placeholder="Сұрақ мәтіні" className="min-h-[60px]" aria-label="Сұрақ мәтіні" />
                {q.type === "mcq" && (
                  <div className="space-y-2">
                    {q.options.map((o, k) => (
                      <label key={k} className="flex items-center gap-2">
                        <input type="radio" name={`ans-${q.id}`} checked={q.answer === k} onChange={() => setQ(q.id, { ...q, answer: k })} className="accent-brand" aria-label={`${k + 1}-нұсқа дұрыс`} />
                        <Input value={o} onChange={(e) => setQ(q.id, { ...q, options: q.options.map((x, j) => (j === k ? e.target.value : x)) })} placeholder={`${String.fromCharCode(65 + k)} нұсқасы`} />
                      </label>
                    ))}
                    <p className="text-xs text-ink-4">Дұрыс жауапты дөңгелекшемен белгілеңіз.</p>
                  </div>
                )}
                {q.type === "tf" && (
                  <div className="flex gap-2">
                    {[true, false].map((v) => <Button key={String(v)} size="sm" variant={q.answer === v ? "primary" : "secondary"} onClick={() => setQ(q.id, { ...q, answer: v })}>{v ? "Ақиқат" : "Жалған"}</Button>)}
                  </div>
                )}
                {q.type === "short" && (
                  <div className="space-y-2">
                    <Input value={q.keywords.map((k) => k.join("/")).join(", ")} onChange={(e) => setQ(q.id, { ...q, keywords: e.target.value.split(",").map((g) => g.split("/").map((s) => s.trim())) })} placeholder="Кілт сөздер: оттек/O2, глюкоза" />
                    <p className="text-xs text-ink-4">Үтірмен бөлінген кілт сөздер тобы; синонимдерді «/» арқылы жазыңыз.</p>
                    <div className="grid grid-cols-[1fr_140px] gap-2">
                      <Input value={q.sample} onChange={(e) => setQ(q.id, { ...q, sample: e.target.value })} placeholder="Үлгі жауап" />
                      <Input type="number" min={1} max={Math.max(1, q.keywords.length)} value={q.minKeywords} onChange={(e) => setQ(q.id, { ...q, minKeywords: Math.max(1, Number(e.target.value)) })} aria-label="Ең аз кілт сөз саны" />
                    </div>
                  </div>
                )}
                <Input value={q.explanation} onChange={(e) => setQ(q.id, { ...q, explanation: e.target.value })} placeholder="Түсіндірме (жауаптан кейін көрсетіледі)" />
              </div>
            ) : (
              <p className="text-sm text-ink-2">{q.prompt} <span className="text-xs text-ink-4">(банктен алынған, өзгертілмейді)</span></p>
            )}
          </div>
        ))}

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setD({ ...d, questions: [...d.questions, newQuestion("mcq", d.grade, d.topicId)] })}><Plus className="h-4 w-4" /> Көп таңдаулы</Button>
          <Button size="sm" variant="secondary" onClick={() => setD({ ...d, questions: [...d.questions, newQuestion("tf", d.grade, d.topicId)] })}><Plus className="h-4 w-4" /> Ақиқат/Жалған</Button>
          <Button size="sm" variant="secondary" onClick={() => setD({ ...d, questions: [...d.questions, newQuestion("short", d.grade, d.topicId)] })}><Plus className="h-4 w-4" /> Қысқа жауап</Button>
        </div>
        {err && <p className="text-sm text-red-300">{err}</p>}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="ghost" onClick={onDone}>Болдырмау</Button>
          <Button onClick={save}><Save className="h-4 w-4" /> Тестті сақтау ({d.questions.length})</Button>
        </div>
      </Card>

      <Card className="h-fit space-y-3">
        <h3 className="font-semibold text-ink">Сұрақтар банкі</h3>
        <Select value={bankTopic} onChange={(e) => setBankTopic(e.target.value)} aria-label="Банк тақырыбы">
          <option value="">Тақырыпты таңдаңыз</option>
          {topics.map((t) => <option key={t.id} value={t.id}>{t.grade}-сын. · {t.title}</option>)}
        </Select>
        {bankTopic && bank.length === 0 && <p className="text-sm text-ink-3">Бұл тақырыпта дайын сұрақ жоқ.</p>}
        <ul className="max-h-[480px] space-y-2 overflow-y-auto">
          {bank.map((q) => {
            const added = d.questions.some((x) => x.id === q.id);
            return (
              <li key={q.id} className="rounded-xl border border-line p-2 text-sm">
                <p className="text-ink-2">{q.prompt}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs text-ink-4">{QUESTION_TYPE_LABEL[q.type]}</span>
                  <Button size="sm" variant={added ? "ghost" : "secondary"} disabled={added} onClick={() => setD({ ...d, questions: [...d.questions, q] })}>{added ? "Қосылды" : "Қосу"}</Button>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
