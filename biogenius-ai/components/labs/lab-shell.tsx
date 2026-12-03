"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowLeft, CheckCircle2, ClipboardList, Download, FlaskConical, ListChecks, Trash2, Wrench } from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { LabMeta } from "@/data/labs";
import { useStore } from "@/lib/store";
import { AXIS, GRID, SERIES, TOOLTIP } from "@/lib/chart";
import { downloadFile, formatDate, toCsv } from "@/lib/utils";
import { Badge, Button, Card, Field, Textarea } from "@/components/ui";
import { Icon } from "@/components/icon";

export type Row = Record<string, string | number>;
export interface Column { key: string; label: string }
export interface ChartSpec { x: string; xLabel: string; y: { key: string; label: string }[]; yLabel: string }

export function LabShell({
  lab, columns, rows, setRows, chart, minRows = 3, children, hint,
}: {
  lab: LabMeta;
  columns: Column[];
  rows: Row[];
  setRows: (r: Row[]) => void;
  chart?: ChartSpec;
  minRows?: number;
  children: ReactNode;
  hint?: string;
}) {
  const { data, recordLab } = useStore();
  const [conclusion, setConclusion] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const past = data.labResults.filter((r) => r.labId === lab.id);

  const chartData = chart ? [...rows].sort((a, b) => Number(a[chart.x]) - Number(b[chart.x])) : [];

  const submit = () => {
    if (rows.length < minRows) return setErr(`Кемінде ${minRows} өлшем жазыңыз (қазір ${rows.length}).`);
    if (conclusion.trim().length < 20) return setErr("Қорытынды кемінде 20 таңбадан тұруы керек: нәтижені өз сөзіңізбен түсіндіріңіз.");
    setErr(null);
    recordLab({ labId: lab.id, labTitle: lab.title, rows, conclusion: conclusion.trim() });
    setConclusion("");
  };

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/bio-lab" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink"><ArrowLeft className="h-4 w-4" /> BIO LAB</Link>
      <div className="mb-6 flex flex-wrap items-start gap-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl" style={{ background: `${lab.color}22`, color: lab.color }}><Icon name={lab.icon} className="h-7 w-7" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{lab.title}</h1>
            <Badge color={lab.color}>{lab.grade}</Badge>
            {past.length > 0 && <Badge color="#20C997"><CheckCircle2 className="h-3 w-3" /> Орындалған</Badge>}
          </div>
          <p className="mt-1 text-ink-3">{lab.objective}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <div className="space-y-5">
          <Card>
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-ink"><Wrench className="h-4 w-4 text-cyan" /> Құрал-жабдықтар</h2>
            <ul className="space-y-1 text-sm text-ink-2">{lab.equipment.map((e) => <li key={e}>• {e}</li>)}</ul>
          </Card>
          <Card>
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-ink"><ListChecks className="h-4 w-4 text-brand" /> Жұмыс барысы</h2>
            <ol className="space-y-2 text-sm text-ink-2">
              {lab.steps.map((s, i) => (
                <li key={s} className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-[11px] font-bold text-brand">{i + 1}</span>{s}</li>
              ))}
            </ol>
          </Card>
          <Card>
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-ink"><ClipboardList className="h-4 w-4 text-violet" /> Тапсырылған есептер</h2>
            {past.length === 0 ? <p className="text-sm text-ink-3">Әзірге жоқ. Бірінші тапсыру +30 BIO POINTS береді.</p> : (
              <ul className="space-y-2 text-sm">
                {[...past].reverse().map((p) => (
                  <li key={p.id} className="rounded-lg border border-line p-2">
                    <p className="text-xs text-ink-4">{formatDate(p.at, true)} · {p.rows.length} өлшем</p>
                    <p className="line-clamp-2 text-ink-2">{p.conclusion}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-5">
          <Card>
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink"><FlaskConical className="h-5 w-5 text-brand" /> Тәжірибе</h2>
            {children}
            <p className="mt-4 rounded-lg bg-white/[0.03] px-3 py-2 text-xs text-ink-4">Бұл — оқу симуляциясы: нәтижелер нақты биологиялық заңдылықтарға негізделген модельмен есептеледі, кішкене өлшеу «қателігі» әдейі қосылған.</p>
          </Card>

          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-ink">Нәтижелер кестесі ({rows.length})</h2>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" disabled={!rows.length} onClick={() => downloadFile(`${lab.id}-natizhe.csv`, toCsv(rows.map((r) => Object.fromEntries(columns.map((c) => [c.label, r[c.key]])))))}><Download className="h-4 w-4" /> CSV</Button>
                <Button size="sm" variant="ghost" disabled={!rows.length} onClick={() => setRows([])}><Trash2 className="h-4 w-4" /> Тазалау</Button>
              </div>
            </div>
            {rows.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-3">{hint ?? "Параметрлерді өзгертіп, «Нәтижені жазу» батырмасын басыңыз."}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-line text-left text-ink-3">
                    <th className="py-2 pr-3 font-medium">№</th>
                    {columns.map((c) => <th key={c.key} className="py-2 pr-3 font-medium">{c.label}</th>)}
                    <th />
                  </tr></thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i} className="border-b border-line/50 text-ink-2">
                        <td className="py-2 pr-3 text-ink-4">{i + 1}</td>
                        {columns.map((c) => <td key={c.key} className="py-2 pr-3 tabular-nums">{r[c.key]}</td>)}
                        <td className="text-right"><button onClick={() => setRows(rows.filter((_, j) => j !== i))} className="p-1 text-ink-4 hover:text-red-400" aria-label="Жолды өшіру"><Trash2 className="h-3.5 w-3.5" /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {chart && rows.length >= 2 && (
              <div className="mt-5">
                <p className="mb-2 text-sm font-medium text-ink-2">{chart.y.length === 1 ? chart.y[0].label : chart.yLabel} — {chart.xLabel.toLowerCase()} бойынша</p>
                <div className="h-64">
                  <ResponsiveContainer>
                    <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                      <CartesianGrid stroke={GRID} vertical={false} />
                      <XAxis dataKey={chart.x} type="number" domain={["dataMin", "dataMax"]} {...AXIS} label={{ value: chart.xLabel, position: "insideBottom", offset: -4, fill: "#94A3B8", fontSize: 11 }} />
                      <YAxis {...AXIS} width={44} />
                      <Tooltip {...TOOLTIP} />
                      {chart.y.length > 1 && <Legend wrapperStyle={{ fontSize: 12, color: "#CBD5E1" }} />}
                      {chart.y.map((y, i) => (
                        <Line key={y.key} dataKey={y.key} name={y.label} stroke={SERIES[i]} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: "#17253A", fill: SERIES[i] }} activeDot={{ r: 6 }} isAnimationActive={false} />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 font-display text-lg font-semibold text-ink">Қорытынды</h2>
            <Field label="Нәтижелерді талдап, гипотезаның расталғанын/расталмағанын түсіндіріңіз" error={err ?? undefined}>
              <Textarea value={conclusion} onChange={(e) => setConclusion(e.target.value)} className="min-h-[120px]" placeholder="Мысалы: Шам жақындаған сайын көпіршіктер саны артты, себебі..." />
            </Field>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-ink-4">{conclusion.trim().length} таңба · кемінде {minRows} өлшем қажет</p>
              <Button onClick={submit}><CheckCircle2 className="h-4 w-4" /> Есепті тапсыру {past.length === 0 && "(+30)"}</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/** Сырғытпа + мән */
export function Slider({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-sm"><span className="text-ink-2">{label}</span><b className="tabular-nums text-ink">{value}{unit}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-brand" />
    </label>
  );
}
