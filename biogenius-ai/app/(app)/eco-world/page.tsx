"use client";
import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, CloudRain, Landmark, Leaf, Network, RotateCcw, ShieldAlert, Trees, X } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHALLENGES, ECOSYSTEM_PRESETS, FEEDING, ORGANISMS, RED_BOOK, RESERVES, validateChain, type EcoPresetId, type Trophic } from "@/data/eco";
import { ecosystemStatus, simulateEcosystem } from "@/lib/sims";
import { useStore } from "@/lib/store";
import { AXIS, GRID, SERIES, TOOLTIP } from "@/lib/chart";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, PageHeader, Tabs } from "@/components/ui";
import { Icon } from "@/components/icon";

type Tab = "chain" | "web" | "sim" | "bio" | "challenges" | "reserves";
const TROPHIC: Record<Trophic, { label: string; color: string }> = {
  producer: { label: "Продуцент", color: "#20C997" },
  herbivore: { label: "I реттік консумент", color: "#F5B940" },
  carnivore: { label: "Жыртқыш консумент", color: "#F87171" },
  decomposer: { label: "Редуцент", color: "#A78BFA" },
};
const org = (id: string) => ORGANISMS.find((o) => o.id === id)!;

// ─── Қоректік тізбек (drag & drop + басу) ────────────────────────
function ChainBuilder() {
  const { setFlag } = useStore();
  const [chain, setChain] = useState<string[]>([]);
  const [check, setCheck] = useState<ReturnType<typeof validateChain> | null>(null);
  const [over, setOver] = useState(false);
  const add = (id: string, at?: number) => {
    setCheck(null);
    setChain((c) => {
      const without = c.filter((x) => x !== id);
      if (without.length >= 6) return c;
      const pos = at === undefined ? without.length : Math.min(at, without.length);
      return [...without.slice(0, pos), id, ...without.slice(pos)];
    });
  };
  const verify = () => {
    const r = validateChain(chain);
    setCheck(r);
    if (r.ok) setFlag("foodchain");
  };
  const bad = new Set(check?.errors.map((e) => e.index) ?? []);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Card>
          <h3 className="mb-1 font-display text-lg font-semibold text-ink">Қазақстан даласының қоректік тізбегін құрастыр</h3>
          <p className="mb-4 text-sm text-ink-3">Ағзаны төмендегі аймаққа сүйреп апарыңыз немесе жай басыңыз. Тізбек продуценттен басталып, «кімді кім жейді» ретімен жалғасуы керек (3–6 буын).</p>
          <div
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); const id = e.dataTransfer.getData("text/plain"); if (id) add(id); }}
            className={cn("flex min-h-[120px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-4 transition", over ? "border-brand bg-brand/10" : "border-line bg-bg2")}
            aria-label="Қоректік тізбек аймағы"
          >
            {chain.length === 0 && <p className="w-full text-center text-sm text-ink-4">Ағзаларды осында тастаңыз</p>}
            {chain.map((id, i) => {
              const o = org(id);
              return (
                <div key={id} className="flex items-center gap-2">
                  {i > 0 && <span className={cn("text-xl", bad.has(i) ? "text-red-400" : "text-ink-4")}>→</span>}
                  <div draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
                    onDrop={(e) => { e.preventDefault(); e.stopPropagation(); setOver(false); const d = e.dataTransfer.getData("text/plain"); if (d && d !== id) add(d, i); }}
                    onDragOver={(e) => e.preventDefault()}
                    className={cn("relative flex cursor-grab items-center gap-2 rounded-xl border px-3 py-2", bad.has(i) ? "border-red-400 bg-red-400/10" : check?.ok ? "border-brand bg-brand/10" : "border-line bg-card")}>
                    <span className="text-2xl">{o.emoji}</span>
                    <span className="text-sm text-ink">{o.name}</span>
                    <button onClick={() => { setCheck(null); setChain(chain.filter((x) => x !== id)); }} className="ml-1 text-ink-4 hover:text-red-400" aria-label={`${o.name} өшіру`}><X className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button onClick={verify} disabled={chain.length === 0}><CheckCircle2 className="h-4 w-4" /> Тексеру</Button>
            <Button variant="ghost" onClick={() => { setChain([]); setCheck(null); }}><RotateCcw className="h-4 w-4" /> Қайта бастау</Button>
          </div>
          {check && (
            <div className={cn("mt-4 rounded-xl border p-3 text-sm", check.ok ? "border-brand/40 bg-brand/10 text-brand" : "border-red-400/40 bg-red-400/10 text-red-200")}>
              <p className="font-semibold">{check.message}</p>
              {check.errors.map((e, i) => <p key={i} className="mt-1">• {e.message}</p>)}
              {check.ok && <p className="mt-1 text-ink-2">Энергияның тек ~10%-ы келесі деңгейге өтеді, сондықтан тізбектер әдетте қысқа болады.</p>}
            </div>
          )}
        </Card>
        <Card>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            {ORGANISMS.filter((o) => o.trophic !== "decomposer").map((o) => (
              <button key={o.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", o.id)} onClick={() => add(o.id)}
                className={cn("flex flex-col items-center rounded-xl border p-3 text-center transition hover:border-white/30", chain.includes(o.id) ? "border-brand/40 opacity-50" : "border-line")}>
                <span className="text-3xl">{o.emoji}</span>
                <span className="mt-1 text-xs text-ink">{o.name}</span>
                <span className="text-[10px] italic text-ink-4">{o.latin}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
      <Card className="space-y-3 text-sm">
        <h3 className="font-display text-lg font-semibold text-ink">Трофикалық деңгейлер</h3>
        {(Object.keys(TROPHIC) as Trophic[]).map((t) => (
          <div key={t} className="flex gap-2"><span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: TROPHIC[t].color }} /><div><p className="font-medium text-ink">{TROPHIC[t].label}</p><p className="text-ink-3">{{ producer: "Күн энергиясынан органикалық зат түзеді (өсімдіктер).", herbivore: "Өсімдіктермен қоректенеді.", carnivore: "Басқа жануарлармен қоректенеді.", decomposer: "Өлі органикалық заттарды минералды заттарға ыдыратады." }[t]}</p></div></div>
        ))}
        <p className="rounded-lg bg-white/5 p-3 text-ink-3">Мысал: 🌾 Бетеге → 🐿️ Сарышұнақ → 🐍 Сұр жылан → 🦅 Дала қыраны</p>
      </Card>
    </div>
  );
}

// ─── Қоректік тор ────────────────────────────────────────────────
const LAYOUT: Record<string, [number, number]> = {
  betege: [150, 330], zhusan: [330, 330], tulip: [510, 330],
  shegirtke: [80, 240], tyshkan: [220, 240], saryshunak: [360, 240], koyan: [500, 240], akboken: [620, 240],
  kesirtke: [110, 140], zhylan: [280, 140], tulki: [450, 140],
  kaskyr: [580, 50], kyran: [300, 40],
};
function FoodWeb() {
  const [sel, setSel] = useState<string | null>(null);
  const linked = (a: string, b: string) => !sel || a === sel || b === sel;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <Card>
        <svg viewBox="0 0 700 380" className="w-full">
          <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#94A3B8" /></marker></defs>
          {FEEDING.map(([f, e]) => {
            const [x1, y1] = LAYOUT[f], [x2, y2] = LAYOUT[e];
            const d = Math.hypot(x2 - x1, y2 - y1);
            const ex = x2 - ((x2 - x1) / d) * 26, ey = y2 - ((y2 - y1) / d) * 26;
            const sx = x1 + ((x2 - x1) / d) * 26, sy = y1 + ((y2 - y1) / d) * 26;
            return <line key={f + e} x1={sx} y1={sy} x2={ex} y2={ey} stroke={linked(f, e) && sel ? "#35C6E8" : "#94A3B8"} strokeOpacity={linked(f, e) ? 0.8 : 0.08} strokeWidth={linked(f, e) && sel ? 2 : 1.2} markerEnd="url(#arr)" />;
          })}
          {Object.entries(LAYOUT).map(([id, [x, y]]) => {
            const o = org(id);
            const on = !sel || sel === id || FEEDING.some(([f, e]) => (f === sel && e === id) || (e === sel && f === id));
            return (
              <g key={id} onClick={() => setSel(sel === id ? null : id)} className="cursor-pointer" opacity={on ? 1 : 0.25} role="button" tabIndex={0} aria-label={o.name} onKeyDown={(ev) => ev.key === "Enter" && setSel(sel === id ? null : id)}>
                <circle cx={x} cy={y} r="24" fill="#111C2E" stroke={TROPHIC[o.trophic].color} strokeWidth={sel === id ? 3 : 2} />
                <text x={x} y={y + 7} textAnchor="middle" fontSize="20">{o.emoji}</text>
                <text x={x} y={y + 40} textAnchor="middle" fontSize="11" fill="#CBD5E1">{o.name}</text>
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-center text-xs text-ink-4">Көрсеткі «қорек → жеуші» бағытын (энергия ағынын) білдіреді. Ағзаны басып, байланыстарын көріңіз.</p>
      </Card>
      <Card className="space-y-3 text-sm">
        {sel ? (
          <>
            <p className="text-3xl">{org(sel).emoji}</p>
            <h3 className="font-display text-lg font-semibold text-ink">{org(sel).name}</h3>
            <Badge color={TROPHIC[org(sel).trophic].color}>{TROPHIC[org(sel).trophic].label}</Badge>
            <p className="text-ink-3">Қоректенеді: <span className="text-ink-2">{FEEDING.filter(([, e]) => e === sel).map(([f]) => org(f).name).join(", ") || "— (фотосинтез)"}</span></p>
            <p className="text-ink-3">Оны жейді: <span className="text-ink-2">{FEEDING.filter(([f]) => f === sel).map(([, e]) => org(e).name).join(", ") || "— (жоғарғы жыртқыш)"}</span></p>
            <Button size="sm" variant="ghost" onClick={() => setSel(null)}>Барлығын көрсету</Button>
          </>
        ) : (
          <>
            <h3 className="font-display text-lg font-semibold text-ink">Қоректік тор</h3>
            <p className="text-ink-3">Табиғатта қоректік тізбектер бір-бірімен тоғысып, қоректік торды түзеді. Бір түр жойылса, басқалары балама қорекке көше алады — тор неғұрлым күрделі болса, экожүйе соғұрлым тұрақты.</p>
            <p className="text-ink-3">Редуценттер (🦠 бактериялар, 🍄 саңырауқұлақтар) барлық деңгейдегі өлі органикалық затты ыдыратады.</p>
          </>
        )}
      </Card>
    </div>
  );
}

// ─── Экожүйе симуляторы ──────────────────────────────────────────
function Simulator() {
  const [preset, setPreset] = useState<EcoPresetId>("steppe");
  const p = ECOSYSTEM_PRESETS[preset];
  const [start, setStart] = useState({ plants: p.plants as number, herbivores: p.herbivores as number, predators: p.predators as number });
  const [drought, setDrought] = useState(0);
  const [years, setYears] = useState(40);
  const series = useMemo(() => simulateEcosystem(start, years, drought).map((s, i) => ({ year: i, ...s })), [start, years, drought]);
  const status = ecosystemStatus(series);
  const choose = (id: EcoPresetId) => { setPreset(id); const q = ECOSYSTEM_PRESETS[id]; setStart({ plants: q.plants, herbivores: q.herbivores, predators: q.predators }); };
  const charts = [
    { key: "plants", label: "Өсімдіктер (биомасса бірлігі)", color: SERIES[0] },
    { key: "herbivores", label: "Шөпқоректілер (дара)", color: SERIES[2] },
    { key: "predators", label: "Жыртқыштар (дара)", color: SERIES[3] },
  ] as const;
  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(ECOSYSTEM_PRESETS) as EcoPresetId[]).map((k) => (
            <button key={k} onClick={() => choose(k)} className={cn("rounded-lg border px-3 py-1.5 text-sm", preset === k ? "border-brand bg-brand/15 text-ink" : "border-line text-ink-3")}>{ECOSYSTEM_PRESETS[k].name}</button>
          ))}
        </div>
        <p className="text-xs text-ink-4">{p.desc}</p>
        {([["plants", "Өсімдіктер", 50, 1000], ["herbivores", "Шөпқоректілер", 0, 400], ["predators", "Жыртқыштар", 0, 80]] as const).map(([k, l, min, max]) => (
          <label key={k} className="block">
            <span className="mb-1 flex justify-between text-sm"><span className="text-ink-2">{l} (бастапқы)</span><b className="tabular-nums text-ink">{start[k]}</b></span>
            <input type="range" min={min} max={max} value={start[k]} onChange={(e) => setStart({ ...start, [k]: Number(e.target.value) })} className="w-full accent-brand" />
          </label>
        ))}
        <label className="block">
          <span className="mb-1 flex justify-between text-sm"><span className="flex items-center gap-1 text-ink-2"><CloudRain className="h-3.5 w-3.5" /> Құрғақшылық</span><b className="text-ink">{Math.round(drought * 100)}%</b></span>
          <input type="range" min={0} max={1} step={0.05} value={drought} onChange={(e) => setDrought(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block">
          <span className="mb-1 flex justify-between text-sm"><span className="text-ink-2">Модельдеу кезеңі</span><b className="text-ink">{years} жыл</b></span>
          <input type="range" min={10} max={100} step={5} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full accent-brand" />
        </label>
        <div className={cn("flex items-start gap-2 rounded-xl border p-3 text-sm", status.ok ? "border-brand/40 bg-brand/10 text-ink-2" : "border-red-400/40 bg-red-400/10 text-red-200")}>
          {status.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span><b>{status.ok ? "Тұрақты" : "Тұрақсыз"}:</b> {status.text}</span>
        </div>
      </Card>
      <Card className="space-y-4">
        <p className="text-sm text-ink-3">Популяциялар динамикасы («жыртқыш — жемтік» моделі). Әр топтың өз шкаласы бар, сондықтан олар бөлек графиктерде көрсетілген.</p>
        {charts.map((c) => (
          <div key={c.key}>
            <p className="mb-1 flex items-center gap-2 text-sm text-ink-2"><span className="h-0.5 w-4 rounded" style={{ background: c.color }} />{c.label} · соңғы мән: <b className="text-ink">{series[series.length - 1][c.key]}</b></p>
            <div className="h-32">
              <ResponsiveContainer>
                <LineChart data={series} margin={{ top: 4, right: 12, left: 0, bottom: 0 }} syncId="eco">
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="year" {...AXIS} hide={c.key !== "predators"} />
                  <YAxis {...AXIS} width={40} />
                  <Tooltip {...TOOLTIP} labelFormatter={(l) => `${l}-жыл`} />
                  <Line dataKey={c.key} name={c.label} stroke={c.color} strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
        <p className="text-xs text-ink-4">Модель оқу мақсатында жеңілдетілген (дискретті Лотка–Вольтерра теңдеулері).</p>
      </Card>
    </div>
  );
}

// ─── Биоалуантүрлілік ────────────────────────────────────────────
const ZONES = [
  { name: "Орманды дала", share: 4, desc: "Солтүстік: қайың шоқтары, шалғынды дала. Құнарлы қара топырақ." },
  { name: "Дала", share: 26, desc: "Бетеге мен селеу, сарышұнақ, ақбөкен, дала қыраны." },
  { name: "Шөлейт", share: 14, desc: "Жусан, қараған; ақбөкен мен қарсақ." },
  { name: "Шөл", share: 44, desc: "Сексеуіл, жүзгін; қарақұйрық, кесірткелер, жыландар." },
  { name: "Таулар", share: 12, desc: "Тянь-Шань, Алтай: шырша ормандары, ілбіс, арқар, Сиверс алмасы." },
];
function Biodiversity() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <h3 className="mb-3 font-display text-lg font-semibold text-ink">Қазақстанның табиғат зоналары</h3>
        <div className="mb-4 flex h-6 gap-0.5 overflow-hidden rounded-lg">
          {ZONES.map((z, i) => <div key={z.name} title={`${z.name}: ~${z.share}%`} style={{ width: `${z.share}%`, background: ["#17A884", "#C98A1E", "#8B7CFF", "#E0559B", "#35C6E8"][i] }} />)}
        </div>
        <ul className="space-y-3">
          {ZONES.map((z, i) => (
            <li key={z.name} className="flex gap-3">
              <span className="mt-1 h-3 w-3 shrink-0 rounded" style={{ background: ["#17A884", "#C98A1E", "#8B7CFF", "#E0559B", "#35C6E8"][i] }} />
              <div><p className="font-medium text-ink">{z.name} <span className="text-xs font-normal text-ink-4">~{z.share}% аумақ</span></p><p className="text-sm text-ink-3">{z.desc}</p></div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-4">Үлестер жуықтап берілген (оқу мақсатында).</p>
      </Card>
      <Card>
        <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink"><ShieldAlert className="h-5 w-5 text-red-400" /> Қазақстанның Қызыл кітабы</h3>
        <ul className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
          {RED_BOOK.map((r) => (
            <li key={r.name} className="rounded-xl border border-line p-3">
              <div className="flex flex-wrap items-center gap-2"><p className="font-medium text-ink">{r.name}</p><span className="text-xs italic text-ink-4">{r.latin}</span><Badge color="#94A3B8">{r.group}</Badge></div>
              <p className="mt-1 text-xs text-ink-3">📍 {r.where}</p>
              <p className="mt-1 text-sm text-ink-2">{r.note}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

// ─── Экологиялық мәселелер ───────────────────────────────────────
function Challenges() {
  const { claimChallenge, data } = useStore();
  const [ans, setAns] = useState<Record<string, number>>({});
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {CHALLENGES.map((c) => {
        const key = `eco:${c.id}`;
        const done = data.points.some((p) => p.key === key);
        const a = ans[c.id];
        return (
          <Card key={c.id} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink"><Icon name={c.icon} className="h-5 w-5 text-cyan" /> {c.title}</h3>
              {done ? <Badge color="#20C997">+40 алынды</Badge> : <Badge color="#94A3B8">+40</Badge>}
            </div>
            <p className="text-sm text-ink-2"><b className="text-amber-300">Себебі:</b> {c.cause}</p>
            <p className="text-sm text-ink-2"><b className="text-red-300">Салдары:</b> {c.effect}</p>
            <p className="text-sm text-ink-2"><b className="text-brand">Шешімі:</b> {c.action}</p>
            <div className="rounded-xl bg-bg2 p-3">
              <p className="mb-2 text-sm font-medium text-ink">{c.quiz.prompt}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {c.quiz.options.map((o, i) => (
                  <button key={o} disabled={a !== undefined && a === c.quiz.answer}
                    onClick={() => { setAns({ ...ans, [c.id]: i }); if (i === c.quiz.answer) claimChallenge(key, `Эко-мәселе: ${c.title}`); }}
                    className={cn("rounded-lg border px-2 py-1.5 text-left text-sm", a === i ? (i === c.quiz.answer ? "border-brand bg-brand/15 text-ink" : "border-red-400 bg-red-400/10 text-ink") : "border-line text-ink-3 hover:text-ink")}>
                    {o}
                  </button>
                ))}
              </div>
              {a !== undefined && a !== c.quiz.answer && <p className="mt-2 text-xs text-red-300">Қате — мәтінді қайта оқып, тағы байқап көріңіз.</p>}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function Reserves() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[...RESERVES].sort((a, b) => a.year - b.year).map((r) => (
        <Card key={r.name}>
          <Trees className="h-6 w-6 text-brand" />
          <h3 className="mt-2 font-display text-lg font-semibold text-ink">{r.name}</h3>
          <p className="text-xs text-ink-4">{r.year} жылы құрылған · {r.region}</p>
          <p className="mt-2 text-sm text-ink-2">{r.note}</p>
        </Card>
      ))}
    </div>
  );
}

export default function EcoWorldPage() {
  const [tab, setTab] = useState<Tab>("chain");
  return (
    <div>
      <PageHeader title="ECO WORLD" subtitle="Қазақстан экожүйелері: қоректік тізбектер мен торлар, популяциялар динамикасы, биоалуантүрлілік, экологиялық мәселелер, қорықтар" icon={<Leaf className="h-7 w-7" />} color="#20C997" />
      <Tabs className="mb-5" value={tab} onChange={setTab} tabs={[
        { id: "chain", label: "Қоректік тізбек", icon: <Leaf className="h-4 w-4" /> },
        { id: "web", label: "Қоректік тор", icon: <Network className="h-4 w-4" /> },
        { id: "sim", label: "Экожүйе симуляторы", icon: <CloudRain className="h-4 w-4" /> },
        { id: "bio", label: "Биоалуантүрлілік", icon: <ShieldAlert className="h-4 w-4" /> },
        { id: "challenges", label: "Эко-мәселелер", icon: <AlertTriangle className="h-4 w-4" /> },
        { id: "reserves", label: "Қорықтар", icon: <Landmark className="h-4 w-4" /> },
      ]} />
      {tab === "chain" && <ChainBuilder />}
      {tab === "web" && <FoodWeb />}
      {tab === "sim" && <Simulator />}
      {tab === "bio" && <Biodiversity />}
      {tab === "challenges" && <Challenges />}
      {tab === "reserves" && <Reserves />}
    </div>
  );
}
