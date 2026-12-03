"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Calculator, Dna, Grid3x3, Network, Shuffle, Sprout, Zap } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  AMINO_KK, cleanDna, complementDna, cross, fractionString, gcContent, hardyWeinberg, parseGenotype, probabilityOfGenotype, transcribe, translate,
} from "@/lib/genetics";
import { useStore } from "@/lib/store";
import { AXIS, GRID, SERIES, TOOLTIP } from "@/lib/chart";
import { cn, round } from "@/lib/utils";
import { Badge, Button, Card, Field, Input, PageHeader, Tabs } from "@/components/ui";
import { With3D } from "@/components/three/webgl";
import { DnaFigure } from "@/components/figures";

const DnaHelix3D = dynamic(() => import("@/components/three/dna-helix"), { ssr: false });

type Tab = "dna" | "punnett" | "prob" | "pedigree" | "mendel" | "karyo";

// ─── ДНҚ құралдары ───────────────────────────────────────────────
function DnaTools() {
  const [raw, setRaw] = useState("TACATGGCCTTAGGCTAA");
  const [mutated, setMutated] = useState<number | null>(null);
  const dna = cleanDna(raw);
  const comp = complementDna(dna);
  const mrna = transcribe(dna);
  const tr = translate(mrna);
  const invalid = raw.toUpperCase().replace(/\s/g, "").length !== dna.length;

  const randomSeq = () => {
    const b = "ATGC";
    let s = "ATG";
    for (let i = 0; i < 15; i++) s += b[Math.floor(Math.random() * 4)];
    setRaw(s + ["TAA", "TAG", "TGA"][Math.floor(Math.random() * 3)]);
    setMutated(null);
  };
  const mutate = () => {
    if (dna.length < 4) return;
    const i = Math.floor(Math.random() * dna.length);
    const choices = "ATGC".replace(dna[i], "");
    setRaw(dna.slice(0, i) + choices[Math.floor(Math.random() * 3)] + dna.slice(i + 1));
    setMutated(i);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <Card className="!p-0">
        <div className="h-[420px]">
          <With3D fallback={<DnaFigure className="mx-auto h-full" />}>
            <DnaHelix3D sequence={dna} interactive speed={0.3} />
          </With3D>
        </div>
        <p className="border-t border-line p-3 text-xs text-ink-4">A–T (2 сутектік байланыс) · G–C (3 сутектік байланыс). Тышқанмен айналдырыңыз.</p>
      </Card>
      <Card className="space-y-4">
        <Field label="ДНҚ-ның кодтаушы тізбегі (5'→3')" error={invalid ? "Тек A, T, G, C әріптері есепке алынады — басқа таңбалар алынып тасталды" : undefined}>
          <Input value={raw} onChange={(e) => { setRaw(e.target.value); setMutated(null); }} className="font-mono tracking-wider" maxLength={120} />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={randomSeq}><Shuffle className="h-4 w-4" /> Кездейсоқ ген</Button>
          <Button size="sm" variant="secondary" onClick={mutate} disabled={dna.length < 4}><Zap className="h-4 w-4" /> Нүктелік мутация</Button>
        </div>
        <div className="space-y-2 font-mono text-sm">
          <Seq label="ДНҚ 5'→3'" seq={dna} mark={mutated} color="text-brand" />
          <Seq label="Комплементар 3'→5'" seq={comp} color="text-violet" />
          <Seq label="мРНҚ 5'→3'" seq={mrna} mark={mutated} color="text-cyan" />
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <Badge color="#20C997">Ұзындығы: {dna.length} нг</Badge>
          <Badge color="#35C6E8">GC: {round(gcContent(dna), 1)}%</Badge>
          <Badge color="#8B7CFF">Кодон: {Math.floor(mrna.length / 3)}</Badge>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-ink-2">Трансляция (алғашқы AUG старт-кодонынан)</p>
          {tr.start < 0 ? <p className="text-sm text-amber-300">мРНҚ-да AUG старт-кодоны жоқ — трансляция басталмайды.</p> : (
            <>
              <div className="flex flex-wrap gap-1.5">
                {tr.codons.map((c, i) => (
                  <div key={i} className={cn("rounded-lg border px-2 py-1 text-center", c.amino === "STOP" ? "border-red-400/40 bg-red-400/10" : "border-line bg-bg2")}>
                    <p className="font-mono text-xs text-cyan">{c.codon}</p>
                    <p className="text-xs font-semibold text-ink">{c.amino}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-sm text-ink-2">Пептид: <b className="text-ink">{tr.protein.map((a) => AMINO_KK[a] ?? a).join(" – ") || "—"}</b></p>
              {!tr.stopped && <p className="text-xs text-amber-300">Стоп-кодон (UAA, UAG, UGA) табылмады.</p>}
            </>
          )}
          {mutated !== null && <p className="mt-2 text-xs text-ink-3">{mutated + 1}-нуклеотид өзгерді. Ақуыз өзгерсе — миссенс/нонсенс мутация, өзгермесе — үнсіз (синонимдік) мутация.</p>}
        </div>
      </Card>
    </div>
  );
}
function Seq({ label, seq, color, mark }: { label: string; seq: string; color: string; mark?: number | null }) {
  return (
    <div>
      <p className="text-xs text-ink-4">{label}</p>
      <p className={cn("break-all tracking-[0.2em]", color)}>
        {seq.split("").map((c, i) => <span key={i} className={cn(mark === i && "rounded bg-amber-400 px-0.5 text-bg", i % 3 === 2 && "mr-1")}>{c}</span>)}
      </p>
    </div>
  );
}

// ─── Пеннет торы ─────────────────────────────────────────────────
const CELL_COLORS = ["#17A884", "#8B7CFF", "#C98A1E", "#E0559B", "#35C6E8", "#94A3B8", "#F59E0B", "#64748B"];
function Punnett() {
  const { setFlag } = useStore();
  const [a, setA] = useState("Aa");
  const [b, setB] = useState("Aa");
  const [res, setRes] = useState<ReturnType<typeof cross> | null>(() => cross(parseGenotype("Aa").loci, parseGenotype("Aa").loci));
  const [err, setErr] = useState<string | null>(null);
  const run = () => {
    const p1 = parseGenotype(a), p2 = parseGenotype(b);
    if (!p1.ok) return setErr(`1-ата-ана: ${p1.error}`);
    if (!p2.ok) return setErr(`2-ата-ана: ${p2.error}`);
    if (p1.loci.length !== p2.loci.length) return setErr("Ата-аналардың гендер саны бірдей болуы керек");
    if (p1.loci.map((l) => l[0].toLowerCase()).join() !== p2.loci.map((l) => l[0].toLowerCase()).join()) return setErr("Екі ата-анада бірдей гендер (әріптер) болуы керек");
    setErr(null);
    setRes(cross(p1.loci, p2.loci));
    setFlag("punnett");
  };
  const phenoColor = (g: string) => {
    if (!res) return "#64748B";
    const key = g.match(/../g)!.map((p) => (p[0] === p[0].toUpperCase() ? p[0].toUpperCase() + "_" : p)).join("");
    return CELL_COLORS[res.phenotypes.findIndex((p) => p.phenotype === key) % CELL_COLORS.length];
  };
  const describe = (ph: string) => ph.match(/../g)!.map((p) => p.endsWith("_") ? `${p[0]} — доминантты` : `${p[0].toLowerCase()} — рецессивті`).join(", ");
  return (
    <div className="space-y-5">
      <Card>
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr_auto]">
          <Field label="♀ Аналық генотип"><Input value={a} onChange={(e) => setA(e.target.value)} className="font-mono" placeholder="AaBb" /></Field>
          <span className="pb-3 text-center text-xl text-ink-3">×</span>
          <Field label="♂ Аталық генотип"><Input value={b} onChange={(e) => setB(e.target.value)} className="font-mono" placeholder="AaBb" /></Field>
          <Button onClick={run} size="lg"><Grid3x3 className="h-4 w-4" /> Құру</Button>
        </div>
        {err && <p className="mt-2 text-sm text-red-300">{err}</p>}
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {[["Aa", "Aa", "Моногибридті"], ["Aa", "aa", "Талдаушы"], ["AaBb", "AaBb", "Дигибридті"], ["AaBbCc", "AaBbCc", "Тригибридті"]].map(([x, y, l]) => (
            <button key={l} onClick={() => { setA(x); setB(y); }} className="rounded-lg border border-line px-2 py-1 text-ink-3 hover:text-ink">{l}: {x} × {y}</button>
          ))}
        </div>
      </Card>
      {res && (
        <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
          <Card className="overflow-x-auto">
            <table className="mx-auto border-separate border-spacing-1 font-mono text-sm">
              <thead><tr><th className="p-2 text-ink-4">♀ \ ♂</th>{res.gametes2.map((g) => <th key={g} className="rounded-lg bg-violet/20 px-3 py-2 text-violet">{g}</th>)}</tr></thead>
              <tbody>
                {res.grid.map((row, i) => (
                  <tr key={i}>
                    <th className="rounded-lg bg-brand/20 px-3 py-2 text-brand">{res.gametes1[i]}</th>
                    {row.map((g, j) => <td key={j} className="rounded-lg px-3 py-2 text-center font-semibold text-white" style={{ background: `${phenoColor(g)}cc` }}>{g}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card className="space-y-4">
            <div>
              <p className="text-sm text-ink-3">Генотип бойынша ажырау</p>
              <p className="font-mono text-lg font-semibold text-ink">{res.genotypeRatio}</p>
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-sm">
                {res.genotypes.map((g) => <li key={g.genotype} className="flex justify-between font-mono text-ink-2"><span>{g.genotype}</span><span>{fractionString(g.fraction)}</span></li>)}
              </ul>
            </div>
            <div>
              <p className="text-sm text-ink-3">Фенотип бойынша ажырау</p>
              <p className="font-mono text-lg font-semibold text-ink">{res.phenotypeRatio}</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {res.phenotypes.map((p, i) => (
                  <li key={p.phenotype} className="flex items-start gap-2 text-ink-2">
                    <span className="mt-1 h-3 w-3 shrink-0 rounded" style={{ background: CELL_COLORS[i % CELL_COLORS.length] }} />
                    <span className="flex-1"><span className="font-mono text-ink">{p.phenotype}</span> <span className="text-xs text-ink-4">({describe(p.phenotype)})</span></span>
                    <span className="font-mono">{fractionString(p.fraction)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── Ықтималдық ──────────────────────────────────────────────────
function Probability() {
  const [p1, setP1] = useState("AaBb");
  const [p2, setP2] = useState("Aabb");
  const [target, setTarget] = useState("aabb");
  const [q2, setQ2] = useState(0.04);
  const a = parseGenotype(p1), b = parseGenotype(p2);
  const prob = a.ok && b.ok && a.loci.length === b.loci.length ? probabilityOfGenotype(a.loci, b.loci, target) : NaN;
  const hw = hardyWeinberg(q2);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="space-y-4">
        <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink"><Calculator className="h-5 w-5 text-cyan" /> Генотип ықтималдығы</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="1-ата-ана" error={!a.ok ? a.error : undefined}><Input value={p1} onChange={(e) => setP1(e.target.value)} className="font-mono" /></Field>
          <Field label="2-ата-ана" error={!b.ok ? b.error : undefined}><Input value={p2} onChange={(e) => setP2(e.target.value)} className="font-mono" /></Field>
        </div>
        <Field label="Іздейтін ұрпақ генотипі"><Input value={target} onChange={(e) => setTarget(e.target.value)} className="font-mono" /></Field>
        <div className="rounded-xl bg-bg2 p-4 text-center">
          <p className="text-xs text-ink-4">P({target})</p>
          <p className="font-display text-3xl font-bold text-brand">{Number.isFinite(prob) ? fractionString(prob) : "—"}</p>
          {Number.isFinite(prob) ? <p className="text-sm text-ink-3">= {round(prob * 100, 2)}%</p> : <p className="text-xs text-ink-4">Генотиптерді тексеріңіз (гендер саны мен әріптері бірдей болуы керек)</p>}
        </div>
        <p className="text-xs text-ink-4">Тәуелсіз гендер үшін көбейту ережесі қолданылады: P(AaBb) = P(Aa) × P(Bb).</p>
      </Card>
      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-ink">Харди–Вайнберг заңы</h3>
        <label className="block">
          <span className="mb-1 flex justify-between text-sm"><span className="text-ink-2">Рецессивті фенотип жиілігі (q²)</span><b className="text-ink">{q2}</b></span>
          <input type="range" min={0.001} max={0.5} step={0.001} value={q2} onChange={(e) => setQ2(Number(e.target.value))} className="w-full accent-brand" />
        </label>
        <div className="grid grid-cols-2 gap-2 text-center text-sm">
          <div className="rounded-xl bg-bg2 p-3"><p className="text-ink-4">p (A)</p><p className="text-xl font-bold text-ink">{round(hw.p, 3)}</p></div>
          <div className="rounded-xl bg-bg2 p-3"><p className="text-ink-4">q (a)</p><p className="text-xl font-bold text-ink">{round(hw.q, 3)}</p></div>
        </div>
        <div className="space-y-2">
          {([["AA (p²)", hw.AA, SERIES[0]], ["Aa (2pq) — тасымалдаушылар", hw.Aa, SERIES[1]], ["aa (q²)", hw.aa, SERIES[2]]] as const).map(([l, v, c]) => (
            <div key={l}>
              <div className="flex justify-between text-sm text-ink-2"><span>{l}</span><span className="tabular-nums">{round(v * 100, 1)}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${v * 100}%`, background: c }} /></div>
            </div>
          ))}
        </div>
        <p className="text-xs text-ink-4">p + q = 1 және p² + 2pq + q² = 1. Шарттары: үлкен популяция, кездейсоқ шағылысу, мутация, миграция және сұрыпталу жоқ.</p>
      </Card>
    </div>
  );
}

// ─── Шежіре (родословная) ────────────────────────────────────────
interface PNode { id: string; x: number; y: number; male: boolean; affected: boolean; carrier?: boolean }
interface Pedigree { title: string; nodes: PNode[]; couples: [string, string, string[]][]; question: string; options: string[]; answer: number; explanation: string }
const PEDIGREES: Pedigree[] = [
  {
    title: "Альбинизм отбасында",
    nodes: [{ id: "a", x: 120, y: 40, male: true, affected: false }, { id: "b", x: 220, y: 40, male: false, affected: false }, { id: "c", x: 80, y: 140, male: true, affected: false }, { id: "d", x: 170, y: 140, male: false, affected: true }, { id: "e", x: 260, y: 140, male: true, affected: false }],
    couples: [["a", "b", ["c", "d", "e"]]],
    question: "Сау ата-анадан ауру қыз туды. Белгі қалай тұқым қуалайды?",
    options: ["Аутосомды-доминантты", "Аутосомды-рецессивті", "X-тіркескен доминантты", "Y-тіркескен"],
    answer: 1, explanation: "Белгі сау ата-анада білінбей, ұрпақта шықты → рецессивті. Ауру қыздың әкесі сау, демек X-тіркескен рецессивті емес → аутосомды-рецессивті. Ата-ана екеуі де Aa.",
  },
  {
    title: "Гемофилия отбасында",
    nodes: [{ id: "a", x: 120, y: 40, male: true, affected: false }, { id: "b", x: 220, y: 40, male: false, affected: false, carrier: true }, { id: "c", x: 60, y: 140, male: true, affected: true }, { id: "d", x: 140, y: 140, male: false, affected: false }, { id: "e", x: 220, y: 140, male: true, affected: false }, { id: "f", x: 300, y: 140, male: false, affected: false }],
    couples: [["a", "b", ["c", "d", "e", "f"]]],
    question: "Тек ұлдар ауырады, аналары сау тасымалдаушы. Анасының генотипі қандай?",
    options: ["XᴴXᴴ", "XᴴXʰ", "XʰXʰ", "XᴴY"],
    answer: 1, explanation: "Гемофилия X-тіркескен рецессивті белгі. Ұлы ауру болса, ол Xʰ-ны анасынан алды → ана XᴴXʰ (тасымалдаушы).",
  },
  {
    title: "Полидактилия (саусақ көптігі)",
    nodes: [{ id: "a", x: 120, y: 40, male: true, affected: true }, { id: "b", x: 220, y: 40, male: false, affected: false }, { id: "c", x: 80, y: 140, male: false, affected: true }, { id: "d", x: 170, y: 140, male: true, affected: false }, { id: "e", x: 260, y: 140, male: true, affected: true }],
    couples: [["a", "b", ["c", "d", "e"]]],
    question: "Белгі әр ұрпақта кездеседі, ұлдар мен қыздарда бірдей. Тұқым қуалау типі:",
    options: ["Аутосомды-доминантты", "Аутосомды-рецессивті", "X-тіркескен рецессивті", "Митохондриялық"],
    answer: 0, explanation: "Белгі ұрпақ аттамай, екі жынысқа бірдей беріледі, ауру әкеден қызға да, ұлға да өтті → аутосомды-доминантты (әке Aa, ана aa → 1:1).",
  },
];
function PedigreeSvg({ p }: { p: Pedigree }) {
  const n = (id: string) => p.nodes.find((x) => x.id === id)!;
  return (
    <svg viewBox="0 0 360 190" className="mx-auto w-full max-w-md">
      {p.couples.map(([m, f, kids], i) => {
        const a = n(m), b = n(f);
        const midX = (a.x + b.x) / 2;
        const xs = kids.map((k) => n(k).x);
        return (
          <g key={i} stroke="#94A3B8" strokeWidth="2">
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
            <line x1={midX} y1={a.y} x2={midX} y2={110} />
            <line x1={Math.min(...xs)} y1={110} x2={Math.max(...xs)} y2={110} />
            {kids.map((k) => <line key={k} x1={n(k).x} y1={110} x2={n(k).x} y2={n(k).y - 16} />)}
          </g>
        );
      })}
      {p.nodes.map((x) => {
        const fill = x.affected ? "#E0559B" : "#0B1220";
        return (
          <g key={x.id}>
            {x.male ? <rect x={x.x - 16} y={x.y - 16} width="32" height="32" fill={fill} stroke="#F8FAFC" strokeWidth="2" /> : <circle cx={x.x} cy={x.y} r="16" fill={fill} stroke="#F8FAFC" strokeWidth="2" />}
            {x.carrier && <circle cx={x.x} cy={x.y} r="5" fill="#F8FAFC" />}
          </g>
        );
      })}
    </svg>
  );
}
function PedigreeTab() {
  const { recordQuiz } = useStore();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<(number | null)[]>(PEDIGREES.map(() => null));
  const p = PEDIGREES[i];
  const choice = picked[i];
  const answeredAll = picked.every((x) => x !== null);
  const score = picked.filter((x, k) => x === PEDIGREES[k].answer).length;
  const choose = (o: number) => {
    if (choice !== null) return;
    const next = picked.map((x, k) => (k === i ? o : x));
    setPicked(next);
    if (next.every((x) => x !== null)) {
      const s = next.filter((x, k) => x === PEDIGREES[k].answer).length;
      recordQuiz({ quizId: "genetics:pedigree", quizTitle: "Шежірені талдау", grade: 9, topicIds: [], score: s, total: PEDIGREES.length, percent: Math.round((s / PEDIGREES.length) * 100), durationSec: 0, topicBreakdown: {} });
    }
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink">{i + 1}. {p.title}</h3>
          <span className="text-sm text-ink-4">{i + 1} / {PEDIGREES.length}</span>
        </div>
        <div className="rounded-2xl bg-bg2 p-4"><PedigreeSvg p={p} /></div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-3">
          <span className="flex items-center gap-1"><span className="h-3 w-3 border border-white" /> Ер</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full border border-white" /> Әйел</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 bg-[#E0559B]" /> Белгісі бар</span>
          <span className="flex items-center gap-1"><span className="grid h-3 w-3 place-items-center rounded-full border border-white"><span className="h-1 w-1 rounded-full bg-white" /></span> Тасымалдаушы</span>
        </div>
      </Card>
      <Card className="space-y-3">
        <p className="font-medium text-ink">{p.question}</p>
        {p.options.map((o, k) => (
          <button key={o} onClick={() => choose(k)} disabled={choice !== null}
            className={cn("w-full rounded-xl border px-3 py-2 text-left text-sm transition", choice === null ? "border-line text-ink-2 hover:border-cyan/50" : k === p.answer ? "border-brand bg-brand/15 text-ink" : k === choice ? "border-red-400 bg-red-400/10 text-ink" : "border-line text-ink-4")}>
            {o}
          </button>
        ))}
        {choice !== null && <p className="rounded-xl bg-white/5 p-3 text-sm text-ink-2">{p.explanation}</p>}
        <div className="flex justify-between gap-2 pt-1">
          <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>← Алдыңғы</Button>
          {i < PEDIGREES.length - 1 ? <Button size="sm" onClick={() => setI(i + 1)}>Келесі →</Button> : answeredAll && <Badge color="#20C997">Нәтиже: {score} / {PEDIGREES.length}</Badge>}
        </div>
      </Card>
    </div>
  );
}

// ─── Мендель ─────────────────────────────────────────────────────
const MENDEL = [
  { trait: "Тұқым пішіні", dom: "Тегіс", rec: "Бұдыр", d: 5474, r: 1850 },
  { trait: "Тұқым түсі", dom: "Сары", rec: "Жасыл", d: 6022, r: 2001 },
  { trait: "Гүл түсі", dom: "Күлгін", rec: "Ақ", d: 705, r: 224 },
  { trait: "Бұршаққап пішіні", dom: "Толық", rec: "Буылтық", d: 882, r: 299 },
  { trait: "Бұршаққап түсі", dom: "Жасыл", rec: "Сары", d: 428, r: 152 },
  { trait: "Гүлдің орналасуы", dom: "Қолтықта", rec: "Ұшында", d: 651, r: 207 },
  { trait: "Сабақ биіктігі", dom: "Ұзын", rec: "Аласа", d: 787, r: 277 },
];
function Mendel() {
  const [n, setN] = useState(200);
  const [sim, setSim] = useState<{ d: number; r: number } | null>(null);
  const run = () => {
    let d = 0;
    for (let i = 0; i < n; i++) {
      const a = Math.random() < 0.5, b = Math.random() < 0.5; // Aa × Aa: әр ата-анадан A түсу ықтималдығы 1/2
      if (a || b) d++;
    }
    setSim({ d, r: n - d });
  };
  const chart = useMemo(() => MENDEL.map((m) => ({ trait: m.trait, ratio: round(m.d / m.r, 2) })), []);
  return (
    <div className="space-y-5">
      <Card className="overflow-x-auto">
        <h3 className="mb-3 font-display text-lg font-semibold text-ink">Мендельдің бұршақпен тәжірибесі (F₂ нәтижелері, 1865)</h3>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-line text-left text-ink-3"><th className="py-2 pr-3">Белгі</th><th className="pr-3">Доминантты</th><th className="pr-3">Рецессивті</th><th className="pr-3 text-right">F₂ дом.</th><th className="pr-3 text-right">F₂ рец.</th><th className="text-right">Қатынас</th></tr></thead>
          <tbody>
            {MENDEL.map((m) => (
              <tr key={m.trait} className="border-b border-line/50 text-ink-2">
                <td className="py-2 pr-3 text-ink">{m.trait}</td><td className="pr-3">{m.dom}</td><td className="pr-3">{m.rec}</td>
                <td className="pr-3 text-right tabular-nums">{m.d}</td><td className="pr-3 text-right tabular-nums">{m.r}</td><td className="text-right font-semibold tabular-nums text-brand">{round(m.d / m.r, 2)} : 1</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <p className="mb-2 text-sm font-medium text-ink-2">Әр белгі бойынша F₂ ажырау қатынасы (күтілетін мән — 3)</p>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={chart} margin={{ top: 8, right: 8, left: -10, bottom: 40 }}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="trait" {...AXIS} angle={-30} textAnchor="end" interval={0} fontSize={10} />
                <YAxis {...AXIS} domain={[0, 4]} />
                <Tooltip {...TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.04)" }} formatter={(v) => [`${v} : 1`, "Қатынас"]} />
                <Bar dataKey="ratio" fill={SERIES[0]} radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="space-y-4">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink"><Sprout className="h-5 w-5 text-brand" /> Тәжірибені өзіңіз қайталаңыз</h3>
          <p className="text-sm text-ink-3">Aa × Aa будандастыру: компьютер кездейсоқ гаметаларды біріктіреді.</p>
          <label className="block">
            <span className="mb-1 flex justify-between text-sm"><span className="text-ink-2">Ұрпақ саны</span><b className="text-ink">{n}</b></span>
            <input type="range" min={10} max={5000} step={10} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-brand" />
          </label>
          <Button onClick={run}><Shuffle className="h-4 w-4" /> Будандастыру</Button>
          {sim && (
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-bg2 p-3"><p className="text-xs text-ink-4">Доминантты</p><p className="text-xl font-bold text-ink">{sim.d}</p></div>
              <div className="rounded-xl bg-bg2 p-3"><p className="text-xs text-ink-4">Рецессивті</p><p className="text-xl font-bold text-ink">{sim.r}</p></div>
              <div className="rounded-xl bg-bg2 p-3"><p className="text-xs text-ink-4">Қатынас</p><p className="text-xl font-bold text-brand">{sim.r ? round(sim.d / sim.r, 2) : "∞"} : 1</p></div>
            </div>
          )}
          <p className="text-xs text-ink-4">Ұрпақ саны көбейген сайын қатынас 3 : 1-ге жақындайды — бұл ықтималдық заңдылығы.</p>
        </Card>
      </div>
    </div>
  );
}

// ─── Кариотип ────────────────────────────────────────────────────
const SPECIES = [
  { name: "Адам", n2: 46 }, { name: "Шимпанзе", n2: 48 }, { name: "Ит", n2: 78 }, { name: "Мысық", n2: 38 }, { name: "Жылқы", n2: 64 },
  { name: "Жеміс шыбыны (дрозофила)", n2: 8 }, { name: "Маса", n2: 6 }, { name: "Тұқы балық", n2: 104 }, { name: "Картоп", n2: 48 },
  { name: "Жұмсақ бидай", n2: 42 }, { name: "Бұршақ", n2: 14 }, { name: "Пияз", n2: 16 },
];
function Karyotype() {
  const [male, setMale] = useState(false);
  const [trisomy, setTrisomy] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const pairs = Array.from({ length: 22 }, (_, i) => ({ n: i + 1, len: 100 - i * 3.3 }));
  const count = 46 + (trisomy ? 1 : 0);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button size="sm" variant={!male ? "primary" : "secondary"} onClick={() => setMale(false)}>Әйел (XX)</Button>
          <Button size="sm" variant={male ? "primary" : "secondary"} onClick={() => setMale(true)}>Ер (XY)</Button>
          <Button size="sm" variant={trisomy ? "primary" : "ghost"} onClick={() => setTrisomy(!trisomy)}>21-хромосома трисомиясы</Button>
          <Badge color={trisomy ? "#E0559B" : "#20C997"}>{count} хромосома</Badge>
        </div>
        <div className="grid grid-cols-6 gap-3 sm:grid-cols-8 md:grid-cols-12">
          {pairs.map((p) => {
            const copies = p.n === 21 && trisomy ? 3 : 2;
            return (
              <button key={p.n} onClick={() => setSel(p.n)} className={cn("flex flex-col items-center rounded-lg p-1", sel === p.n && "bg-white/10")}>
                <div className="flex h-20 items-end gap-0.5">
                  {Array.from({ length: copies }, (_, k) => <span key={k} className="w-2 rounded-full" style={{ height: `${p.len * 0.8}%`, background: `repeating-linear-gradient(#8B7CFF 0 5px, #35C6E8 5px 8px)` }} />)}
                </div>
                <span className={cn("text-[10px]", copies === 3 ? "font-bold text-pink-400" : "text-ink-4")}>{p.n}</span>
              </button>
            );
          })}
          <button onClick={() => setSel(23)} className={cn("flex flex-col items-center rounded-lg p-1", sel === 23 && "bg-white/10")}>
            <div className="flex h-20 items-end gap-0.5">
              <span className="w-2 rounded-full bg-pink-400" style={{ height: "62%" }} />
              {male ? <span className="w-2 rounded-full bg-sky-400" style={{ height: "22%" }} /> : <span className="w-2 rounded-full bg-pink-400" style={{ height: "62%" }} />}
            </div>
            <span className="text-[10px] text-ink-4">{male ? "XY" : "XX"}</span>
          </button>
        </div>
        <p className="mt-4 text-sm text-ink-2">
          {sel === null ? "Хромосома жұбын басыңыз." : sel === 23 ? "Жыныс хромосомалары: әйелде XX, ерде XY. Ұрпақтың жынысын аталық гамета (X немесе Y) анықтайды." : sel === 21 && trisomy ? "21-жұпта үш хромосома — Даун синдромы. Мейоз кезінде хромосомалардың ажырамауынан туындайды." : `${sel}-жұп: аутосомалар. Біреуі анадан, біреуі әкеден келген гомологты хромосомалар.`}
        </p>
      </Card>
      <Card>
        <h3 className="mb-3 font-display text-lg font-semibold text-ink">Түрлердегі хромосома саны (2n)</h3>
        <ul className="space-y-1.5 text-sm">
          {SPECIES.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              <span className="w-40 shrink-0 truncate text-ink-2">{s.name}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet" style={{ width: `${(s.n2 / 104) * 100}%` }} /></div>
              <span className="w-8 text-right font-semibold tabular-nums text-ink">{s.n2}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-4">Хромосома саны ағзаның күрделілігін көрсетпейді: тұқы балықта адамнан екі есе көп.</p>
      </Card>
    </div>
  );
}

export default function GeneticCodePage() {
  const [tab, setTab] = useState<Tab>("dna");
  return (
    <div>
      <PageHeader title="GENETIC CODE" subtitle="ДНҚ құрылымы, транскрипция мен трансляция, Пеннет торы, ықтималдық, шежіре, Мендель заңдары, кариотип" icon={<Dna className="h-7 w-7" />} color="#8B7CFF" />
      <Tabs className="mb-5" value={tab} onChange={setTab} tabs={[
        { id: "dna", label: "ДНҚ → Ақуыз", icon: <Dna className="h-4 w-4" /> },
        { id: "punnett", label: "Пеннет торы", icon: <Grid3x3 className="h-4 w-4" /> },
        { id: "prob", label: "Ықтималдық", icon: <Calculator className="h-4 w-4" /> },
        { id: "pedigree", label: "Шежіре", icon: <Network className="h-4 w-4" /> },
        { id: "mendel", label: "Мендель", icon: <Sprout className="h-4 w-4" /> },
        { id: "karyo", label: "Кариотип", icon: <Zap className="h-4 w-4" /> },
      ]} />
      {tab === "dna" && <DnaTools />}
      {tab === "punnett" && <Punnett />}
      {tab === "prob" && <Probability />}
      {tab === "pedigree" && <PedigreeTab />}
      {tab === "mendel" && <Mendel />}
      {tab === "karyo" && <Karyotype />}
    </div>
  );
}
