"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, Lightbulb, Pencil, Plus, Presentation, Save, Trash2, Trophy, X } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStore } from "@/lib/store";
import type { ResearchProject, ResearchRow } from "@/lib/types";
import { fieldErrors, researchCompleteSchema, researchSchema } from "@/lib/validation";
import { AXIS, GRID, SERIES, TOOLTIP } from "@/lib/chart";
import { formatDate, nowIso, uid } from "@/lib/utils";
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { useConfirm } from "@/components/confirm";

const blank = (): ResearchProject => ({
  id: uid(), title: "", question: "", hypothesis: "", objectives: "", methodology: "",
  data: [], results: "", conclusion: "", status: "draft", createdAt: nowIso(), updatedAt: nowIso(),
});
const EXAMPLES = [
  "Жарық түсінің бұршақ өскінінің өсуіне әсері",
  "Әртүрлі сусындардағы қант мөлшері және тіс эмальіне әсері",
  "Мектеп ауласындағы қыналар — ауа тазалығының биоиндикаторы",
  "Тұздың пияз тамырының өсуіне әсері",
];

function numericRows(rows: ResearchRow[]) {
  return rows.map((r) => ({ name: r.variable || "—", value: Number(String(r.value).replace(",", ".")), unit: r.unit })).filter((r) => Number.isFinite(r.value));
}

function DataChart({ rows }: { rows: ResearchRow[] }) {
  const d = numericRows(rows);
  if (d.length < 2) return null;
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <BarChart data={d} margin={{ top: 8, right: 8, left: -8, bottom: 8 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="name" {...AXIS} interval={0} fontSize={11} />
          <YAxis {...AXIS} />
          <Tooltip {...TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.04)" }} formatter={(v, _n, p) => [`${v} ${(p.payload as { unit: string }).unit}`, "Мәні"]} />
          <Bar dataKey="value" fill={SERIES[1]} radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Editor({ initial, onClose }: { initial: ResearchProject; onClose: () => void }) {
  const { saveResearch } = useStore();
  const [p, setP] = useState(initial);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const set = <K extends keyof ResearchProject>(k: K, v: ResearchProject[K]) => setP({ ...p, [k]: v });
  const setRow = (id: string, patch: Partial<ResearchRow>) => set("data", p.data.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const save = (complete: boolean) => {
    const r = (complete ? researchCompleteSchema : researchSchema).safeParse(p);
    if (!r.success) return setErrs(fieldErrors(r.error));
    if (complete && p.data.filter((d) => d.variable.trim() && d.value.trim()).length < 2) return setErrs({ data: "Аяқтау үшін кемінде 2 толтырылған деректер жолы қажет" });
    setErrs({});
    saveResearch({ ...p, ...r.data, data: p.data.filter((d) => d.variable.trim() || d.value.trim()), status: complete ? "completed" : p.status });
    onClose();
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-ink">{initial.title ? "Жобаны өңдеу" : "Жаңа ғылыми жоба"}</h2>
        <button onClick={onClose} className="text-ink-4 hover:text-ink" aria-label="Жабу"><X className="h-5 w-5" /></button>
      </div>
      {!p.title && (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-xs text-ink-4">Идеялар:</span>
          {EXAMPLES.map((e) => <button key={e} onClick={() => set("title", e)} className="rounded-lg border border-line px-2 py-0.5 text-xs text-ink-3 hover:text-ink">{e}</button>)}
        </div>
      )}
      <Field label="1. Тақырып" error={errs.title}><Input value={p.title} onChange={(e) => set("title", e.target.value)} maxLength={150} /></Field>
      <Field label="2. Зерттеу сұрағы" error={errs.question} hint="Мысалы: Жарық түсі өскіннің өсу жылдамдығына қалай әсер етеді?"><Textarea value={p.question} onChange={(e) => set("question", e.target.value)} /></Field>
      <Field label="3. Гипотеза (болжам)" error={errs.hypothesis} hint="«Егер ..., онда ..., себебі ...» түрінде жазыңыз"><Textarea value={p.hypothesis} onChange={(e) => set("hypothesis", e.target.value)} /></Field>
      <Field label="4. Мақсаттар" error={errs.objectives}><Textarea value={p.objectives} onChange={(e) => set("objectives", e.target.value)} /></Field>
      <Field label="5. Әдістеме" error={errs.methodology} hint="Тәуелсіз, тәуелді және бақыланатын айнымалыларды, құралдарды, қадамдарды жазыңыз"><Textarea value={p.methodology} onChange={(e) => set("methodology", e.target.value)} className="min-h-[110px]" /></Field>

      <div>
        <p className="mb-2 text-sm font-medium text-ink-2">6. Деректер кестесі</p>
        <div className="space-y-2">
          {p.data.map((r) => (
            <div key={r.id} className="grid grid-cols-[1fr_90px_70px_32px] gap-2 sm:grid-cols-[1fr_110px_80px_1fr_32px]">
              <Input value={r.variable} onChange={(e) => setRow(r.id, { variable: e.target.value })} placeholder="Айнымалы / нұсқа" aria-label="Айнымалы" />
              <Input value={r.value} onChange={(e) => setRow(r.id, { value: e.target.value })} placeholder="Мәні" aria-label="Мәні" />
              <Input value={r.unit} onChange={(e) => setRow(r.id, { unit: e.target.value })} placeholder="Бірлік" aria-label="Бірлік" />
              <Input value={r.note} onChange={(e) => setRow(r.id, { note: e.target.value })} placeholder="Ескерту" aria-label="Ескерту" className="hidden sm:block" />
              <button onClick={() => set("data", p.data.filter((x) => x.id !== r.id))} className="grid place-items-center text-ink-4 hover:text-red-400" aria-label="Жолды өшіру"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        <Button size="sm" variant="secondary" className="mt-2" onClick={() => set("data", [...p.data, { id: uid(), variable: "", value: "", unit: "", note: "" }])}><Plus className="h-4 w-4" /> Жол қосу</Button>
        {errs.data && <p className="mt-1 text-xs text-red-300">{errs.data}</p>}
        <div className="mt-3"><DataChart rows={p.data} /></div>
      </div>

      <Field label="7. Нәтижелер" error={errs.results}><Textarea value={p.results} onChange={(e) => set("results", e.target.value)} /></Field>
      <Field label="8. Қорытынды" error={errs.conclusion} hint="Гипотеза расталды ма? Қандай қателіктер болуы мүмкін?"><Textarea value={p.conclusion} onChange={(e) => set("conclusion", e.target.value)} /></Field>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Button variant="ghost" onClick={onClose}>Болдырмау</Button>
        <Button variant="secondary" onClick={() => save(false)}><Save className="h-4 w-4" /> Жобаны сақтау</Button>
        <Button onClick={() => save(true)}><Trophy className="h-4 w-4" /> {p.status === "completed" ? "Сақтау (аяқталған)" : "Аяқтау (+100)"}</Button>
      </div>
    </Card>
  );
}

function Slideshow({ p, onClose }: { p: ResearchProject; onClose: () => void }) {
  const [i, setI] = useState(0);
  const slides: { title: string; body: React.ReactNode }[] = [
    { title: p.title, body: <p className="text-xl text-ink-3">Ғылыми жоба · BIOGENIUS AI · {formatDate(p.updatedAt)}</p> },
    { title: "Зерттеу сұрағы мен гипотеза", body: <div className="space-y-6 text-2xl text-ink-2"><p>❓ {p.question}</p><p>💡 {p.hypothesis}</p></div> },
    { title: "Мақсаттар", body: <p className="whitespace-pre-wrap text-2xl text-ink-2">{p.objectives}</p> },
    { title: "Әдістеме", body: <p className="whitespace-pre-wrap text-xl text-ink-2">{p.methodology}</p> },
    {
      title: "Деректер", body: (
        <div className="space-y-4">
          <table className="mx-auto text-lg text-ink-2"><tbody>{p.data.map((r) => <tr key={r.id} className="border-b border-line/50"><td className="py-1 pr-6">{r.variable}</td><td className="pr-2 text-right font-semibold text-ink">{r.value}</td><td className="pr-6">{r.unit}</td><td className="text-ink-4">{r.note}</td></tr>)}</tbody></table>
          <DataChart rows={p.data} />
        </div>
      ),
    },
    { title: "Нәтижелер", body: <p className="whitespace-pre-wrap text-2xl text-ink-2">{p.results || "—"}</p> },
    { title: "Қорытынды", body: <p className="whitespace-pre-wrap text-2xl text-ink-2">{p.conclusion || "—"}</p> },
  ];
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") setI((x) => Math.min(slides.length - 1, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [slides.length, onClose]);
  const s = slides[i];
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-bg" role="dialog" aria-label="Презентация">
      <div className="flex items-center justify-between p-4">
        <span className="text-sm text-ink-4">{i + 1} / {slides.length}</span>
        <button onClick={onClose} className="rounded-lg p-2 text-ink-3 hover:bg-white/10 hover:text-ink" aria-label="Презентацияны жабу"><X className="h-5 w-5" /></button>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 text-center sm:px-16">
        <h2 className="mb-8 bg-gradient-to-r from-brand via-cyan to-violet bg-clip-text font-display text-3xl font-bold text-transparent sm:text-5xl">{s.title}</h2>
        <div className="w-full max-w-4xl">{s.body}</div>
      </div>
      <div className="flex items-center justify-center gap-3 p-6">
        <Button variant="secondary" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft className="h-4 w-4" /></Button>
        <div className="flex gap-1.5">{slides.map((_, k) => <button key={k} onClick={() => setI(k)} className={`h-2 rounded-full transition-all ${k === i ? "w-6 bg-brand" : "w-2 bg-white/20"}`} aria-label={`${k + 1}-слайд`} />)}</div>
        <Button variant="secondary" disabled={i === slides.length - 1} onClick={() => setI(i + 1)}><ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

export default function BioResearchPage() {
  const ask = useConfirm();
  const { data, deleteResearch } = useStore();
  const [editing, setEditing] = useState<ResearchProject | null>(null);
  const [show, setShow] = useState<ResearchProject | null>(null);
  const list = [...data.research].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div>
      <PageHeader title="BIO RESEARCH" subtitle="Ғылыми жоба: сұрақ → гипотеза → әдістеме → деректер → нәтиже → қорытынды. Аяқталған жоба +100 BIO POINTS." icon={<Lightbulb className="h-7 w-7" />} color="#F5B940"
        actions={!editing && <Button onClick={() => setEditing(blank())}><Plus className="h-4 w-4" /> Жаңа жоба</Button>} />
      {editing ? (
        <div className="mx-auto max-w-4xl"><Editor key={editing.id} initial={editing} onClose={() => setEditing(null)} /></div>
      ) : list.length === 0 ? (
        <EmptyState icon={<FileText className="h-8 w-8" />} title="Әзірге жоба жоқ" text="Алғашқы ғылыми жобаңызды бастаңыз: тақырып таңдап, гипотеза құрып, деректер жинаңыз." action={<Button onClick={() => setEditing(blank())}><Plus className="h-4 w-4" /> Жоба бастау</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((p) => (
            <Card key={p.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-ink">{p.title}</h2>
                {p.status === "completed" ? <Badge color="#20C997">Аяқталған</Badge> : <Badge color="#F5B940">Жоба</Badge>}
              </div>
              <p className="mt-1 text-xs text-ink-4">Жаңартылды: {formatDate(p.updatedAt, true)} · {p.data.length} деректер жолы</p>
              <p className="mt-3 line-clamp-2 flex-1 text-sm text-ink-3">💡 {p.hypothesis}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /> Өңдеу</Button>
                <Button size="sm" variant="secondary" onClick={() => setShow(p)}><Presentation className="h-4 w-4" /> Презентация</Button>
                <Button size="sm" variant="ghost" onClick={() => ask(`«${p.title}» жобасын өшіресіз бе?`, () => deleteResearch(p.id))}><Trash2 className="h-4 w-4" /> Өшіру</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      {show && <Slideshow p={show} onClose={() => setShow(null)} />}
    </div>
  );
}
