"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { LabMeta } from "@/data/labs";
import { PART_INFO } from "@/data/micro";
import {
  ACTIVITY_LABEL, ENZYMES, OBJECTIVES, breathingRate, enzymeActivity, heartRate, microscopeClarity, microscopeOptimalFocus,
  osmosisMassChange, osmosisState, photosynthesisRate, totalMagnification, yeastCO2,
  type ActivityLevel, type EnzymeId, type PhotoParams,
} from "@/lib/sims";
import { cn, round } from "@/lib/utils";
import { Button, Select } from "@/components/ui";
import { AnimalCell, PlantCell } from "@/components/figures";
import { LabShell, Slider, type Row } from "./lab-shell";

function RecordButton({ onClick, label = "Нәтижені жазу" }: { onClick: () => void; label?: string }) {
  return <Button onClick={onClick}><Plus className="h-4 w-4" /> {label}</Button>;
}
function Readout({ label, value, color = "#20C997" }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-xl border border-line bg-bg2 p-3 text-center">
      <p className="text-xs text-ink-4">{label}</p>
      <p className="font-display text-2xl font-bold tabular-nums" style={{ color }}>{value}</p>
    </div>
  );
}

// ─── 1. Микроскоп ────────────────────────────────────────────────
const SPECIMENS = {
  onion: { name: "Пияз қабықшасы", kind: "plant" },
  cheek: { name: "Ұрт эпителийі", kind: "animal" },
  elodea: { name: "Элодея жапырағы", kind: "plant" },
  blood: { name: "Бақа қаны", kind: "blood" },
} as const;
type SpecimenId = keyof typeof SPECIMENS;

function Specimen({ id }: { id: SpecimenId }) {
  if (id === "blood")
    return (
      <svg viewBox="0 0 200 200" className="h-full w-full">
        {Array.from({ length: 22 }, (_, i) => {
          const x = 20 + ((i * 53) % 160), y = 20 + ((i * 37) % 160);
          return <g key={i}><ellipse cx={x} cy={y} rx="14" ry="9" fill="#F87171" opacity="0.85" transform={`rotate(${i * 23} ${x} ${y})`} /><ellipse cx={x} cy={y} rx="4" ry="3" fill="#7F1D1D" /></g>;
        })}
      </svg>
    );
  return SPECIMENS[id].kind === "plant" ? <PlantCell className="h-full w-full" /> : <AnimalCell className="h-full w-full" />;
}

export function MicroscopeLab({ lab }: { lab: LabMeta }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [spec, setSpec] = useState<SpecimenId>("onion");
  const [obj, setObj] = useState<(typeof OBJECTIVES)[number]>(4);
  const [focus, setFocus] = useState(20);
  const [light, setLight] = useState(60);
  const clarity = microscopeClarity(focus, obj);
  const zoom = obj === 4 ? 0.55 : obj === 10 ? 1 : 2.2;
  const brightness = 0.4 + light / 100;
  return (
    <LabShell lab={lab} rows={rows} setRows={setRows}
      columns={[{ key: "specimen", label: "Препарат" }, { key: "mag", label: "Үлкейту" }, { key: "focus", label: "Фокус" }, { key: "clarity", label: "Анықтық, %" }]}
      chart={{ x: "focus", xLabel: "Фокус бұрандасы", y: [{ key: "clarity", label: "Анықтық, %" }], yLabel: "Анықтық" }}>
      <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
        <div className="flex flex-col items-center">
          <div className="relative aspect-square w-full max-w-[300px] overflow-hidden rounded-full border-[10px] border-slate-700 bg-slate-100 shadow-[inset_0_0_40px_rgba(0,0,0,0.6)]">
            <div className="absolute inset-0 grid place-items-center transition-all duration-300" style={{ transform: `scale(${zoom})`, filter: `blur(${round((1 - clarity) * 9, 1)}px) brightness(${brightness})` }}>
              <div className="h-3/4 w-3/4"><Specimen id={spec} /></div>
            </div>
          </div>
          <p className="mt-3 text-sm text-ink-3">Жалпы үлкейту: окуляр ×10 · объектив ×{obj} = <b className="text-ink">×{totalMagnification(10, obj)}</b></p>
        </div>
        <div className="space-y-4">
          <label className="block text-sm text-ink-2">Препарат
            <Select value={spec} onChange={(e) => setSpec(e.target.value as SpecimenId)} className="mt-1">
              {Object.entries(SPECIMENS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
            </Select>
          </label>
          <div>
            <p className="mb-1 text-sm text-ink-2">Объектив</p>
            <div className="flex gap-2">
              {OBJECTIVES.map((o) => (
                <button key={o} onClick={() => setObj(o)} className={cn("flex-1 rounded-xl border px-3 py-2 text-sm font-semibold", obj === o ? "border-cyan bg-cyan/15 text-ink" : "border-line text-ink-3")}>×{o}</button>
              ))}
            </div>
          </div>
          <Slider label="Фокус бұрандасы" value={focus} min={0} max={100} onChange={setFocus} />
          <Slider label="Жарық" value={light} min={0} max={100} unit="%" onChange={setLight} />
          <div className="grid grid-cols-2 gap-3">
            <Readout label="Анықтық" value={`${Math.round(clarity * 100)}%`} color={clarity > 0.85 ? "#20C997" : "#F5B940"} />
            <Readout label="Үлкейту" value={`×${totalMagnification(10, obj)}`} color="#35C6E8" />
          </div>
          {clarity > 0.9 && <p className="text-sm text-brand">Кескін анық! Оптималды фокус ≈ {microscopeOptimalFocus(obj)}.</p>}
          <RecordButton onClick={() => setRows([...rows, { specimen: SPECIMENS[spec].name, mag: `×${totalMagnification(10, obj)}`, focus, clarity: Math.round(clarity * 100) }])} />
        </div>
      </div>
    </LabShell>
  );
}

// ─── 2. Жасуша құрылысы ──────────────────────────────────────────
export function CellStructureLab({ lab }: { lab: LabMeta }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [kind, setKind] = useState<"animal-cell" | "plant-cell">("plant-cell");
  const [active, setActive] = useState<string | null>(null);
  const info = PART_INFO[kind];
  const found = rows.filter((r) => r.cellId === kind).map((r) => String(r.partId));
  const pick = (id: string) => {
    setActive(id);
    if (!found.includes(id) && info[id]) setRows([...rows, { cellId: kind, partId: id, cell: kind === "plant-cell" ? "Өсімдік" : "Жануар", organelle: info[id].name }]);
  };
  const F = kind === "plant-cell" ? PlantCell : AnimalCell;
  const total = Object.keys(info).length;
  return (
    <LabShell lab={lab} rows={rows} setRows={setRows} minRows={8} hint="Сызбадағы органоидтарды басыңыз — табылғандары кестеге автоматты түрде жазылады."
      columns={[{ key: "cell", label: "Жасуша" }, { key: "organelle", label: "Органоид" }]}>
      <div className="mb-4 flex gap-2">
        {(["plant-cell", "animal-cell"] as const).map((k) => (
          <button key={k} onClick={() => { setKind(k); setActive(null); }} className={cn("rounded-xl border px-4 py-2 text-sm", kind === k ? "border-brand bg-brand/15 text-ink" : "border-line text-ink-3")}>
            {k === "plant-cell" ? "Өсімдік жасушасы" : "Жануар жасушасы"}
          </button>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-bg2 p-3"><F active={active} onPart={pick} found={found} className="w-full" /></div>
        <div>
          <p className="mb-2 text-sm text-ink-3">Табылды: <b className="text-ink">{found.length} / {total}</b></p>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-brand transition-all" style={{ width: `${(found.length / total) * 100}%` }} /></div>
          {active && info[active] ? (
            <div className="rounded-xl border border-brand/30 bg-brand/10 p-4">
              <p className="font-semibold text-ink">{info[active].name}</p>
              <p className="mt-1 text-sm text-ink-2">{info[active].text}</p>
            </div>
          ) : <p className="text-sm text-ink-3">Органоидты басыңыз.</p>}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {Object.entries(info).map(([id, p]) => (
              <button key={id} onClick={() => pick(id)} className={cn("rounded-lg border px-2 py-1 text-xs", found.includes(id) ? "border-brand/50 text-brand" : "border-line text-ink-4")}>{found.includes(id) ? "✓ " : ""}{p.name}</button>
            ))}
          </div>
          <p className="mt-4 text-xs text-ink-4">Кеңес: екі жасушаны да зерттеп, қорытындыда айырмашылықтарын (қабырға, хлоропласт, вакуоль, центриоль) жазыңыз.</p>
        </div>
      </div>
    </LabShell>
  );
}

// ─── 3. Фотосинтез ───────────────────────────────────────────────
const LIGHT_LABEL: Record<PhotoParams["lightColor"], string> = { white: "Ақ", red: "Қызыл", blue: "Көк", green: "Жасыл" };
export function PhotosynthesisLab({ lab }: { lab: LabMeta }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [p, setP] = useState<PhotoParams>({ distanceCm: 20, co2: 0.5, tempC: 25, lightColor: "white" });
  const rate = photosynthesisRate(p);
  const bubbles = Math.min(14, Math.round(rate / 4));
  const lightHex = { white: "#FEF9C3", red: "#F87171", blue: "#60A5FA", green: "#4ADE80" }[p.lightColor];
  return (
    <LabShell lab={lab} rows={rows} setRows={setRows}
      columns={[{ key: "distance", label: "Қашықтық, см" }, { key: "co2", label: "NaHCO₃, %" }, { key: "temp", label: "T, °C" }, { key: "light", label: "Жарық" }, { key: "bubbles", label: "O₂ көпіршік/мин" }]}
      chart={{ x: "distance", xLabel: "Шамға дейінгі қашықтық, см", y: [{ key: "bubbles", label: "O₂ көпіршік/мин" }], yLabel: "Көпіршіктер" }}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative flex h-72 items-end justify-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-b from-bg2 to-bg p-4">
          <div className="absolute top-6 h-10 w-10 rounded-full blur-[2px]" style={{ background: lightHex, left: `${6 + (p.distanceCm - 5) * 0.9}%`, boxShadow: `0 0 ${60 - p.distanceCm}px ${lightHex}` }} />
          <div className="relative h-52 w-24 overflow-hidden rounded-b-3xl border-2 border-white/30 bg-cyan/10">
            <div className="absolute bottom-0 left-1/2 h-40 w-3 -translate-x-1/2 rounded-full bg-green-600" />
            {[0, 1, 2, 3].map((i) => <div key={i} className="absolute h-3 w-8 rounded-full bg-green-500" style={{ bottom: 40 + i * 30, left: i % 2 ? 44 : 16, transform: `rotate(${i % 2 ? -25 : 25}deg)` }} />)}
            {Array.from({ length: bubbles }, (_, i) => (
              <span key={i} className="absolute h-2 w-2 animate-rise rounded-full border border-white/70 bg-white/30" style={{ left: 36 + ((i * 7) % 20), bottom: 150, animationDelay: `${(i * 2.4) / Math.max(1, bubbles)}s` }} />
            ))}
          </div>
          <p className="absolute bottom-2 right-3 text-xs text-ink-4">Элодея · {p.distanceCm} см</p>
        </div>
        <div className="space-y-4">
          <Slider label="Шамға дейінгі қашықтық" value={p.distanceCm} min={5} max={50} unit=" см" onChange={(v) => setP({ ...p, distanceCm: v })} />
          <Slider label="NaHCO₃ (CO₂ көзі)" value={p.co2} min={0} max={1} step={0.1} unit=" %" onChange={(v) => setP({ ...p, co2: v })} />
          <Slider label="Су температурасы" value={p.tempC} min={5} max={45} unit=" °C" onChange={(v) => setP({ ...p, tempC: v })} />
          <div>
            <p className="mb-1 text-sm text-ink-2">Жарық түсі</p>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(LIGHT_LABEL) as PhotoParams["lightColor"][]).map((c) => (
                <button key={c} onClick={() => setP({ ...p, lightColor: c })} className={cn("rounded-lg border px-2 py-1.5 text-sm", p.lightColor === c ? "border-cyan bg-cyan/15 text-ink" : "border-line text-ink-3")}>{LIGHT_LABEL[c]}</button>
              ))}
            </div>
          </div>
          <Readout label="Бөлінген O₂ көпіршіктері / мин" value={String(rate)} />
          <RecordButton onClick={() => setRows([...rows, { distance: p.distanceCm, co2: p.co2, temp: p.tempC, light: LIGHT_LABEL[p.lightColor], bubbles: rate }])} />
        </div>
      </div>
    </LabShell>
  );
}

// ─── 4. Осмос ────────────────────────────────────────────────────
export function OsmosisLab({ lab }: { lab: LabMeta }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [m, setM] = useState(0.2);
  const [minutes, setMinutes] = useState(30);
  const change = osmosisMassChange(m, minutes);
  const m0 = 5.0;
  const m1 = round(m0 * (1 + change / 100), 2);
  const state = osmosisState(m);
  const stateText = { hypotonic: "Гипотониялық ерітінді: су жасушаға кіреді, масса артады (тургор).", isotonic: "Изотониялық ерітінді: су екі бағытта тең қозғалады, масса өзгермейді.", hypertonic: "Гипертониялық ерітінді: су жасушадан шығады, масса азаяды (плазмолиз)." }[state];
  return (
    <LabShell lab={lab} rows={rows} setRows={setRows} minRows={4}
      columns={[{ key: "molarity", label: "Сахароза, М" }, { key: "minutes", label: "Уақыт, мин" }, { key: "m0", label: "m₀, г" }, { key: "m1", label: "m₁, г" }, { key: "change", label: "Өзгеріс, %" }]}
      chart={{ x: "molarity", xLabel: "Сахароза концентрациясы, М", y: [{ key: "change", label: "Масса өзгерісі, %" }], yLabel: "Масса өзгерісі" }}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex h-64 items-end justify-center gap-6 rounded-2xl bg-bg2 p-4">
          <div className="relative h-48 w-32 overflow-hidden rounded-b-2xl border-2 border-white/30">
            <div className="absolute inset-x-0 bottom-0 h-40" style={{ background: `rgba(96,165,250,${0.15 + m * 0.5})` }} />
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-md bg-amber-200 transition-all duration-500" style={{ width: 22 * (1 + change / 100), height: 90 * (1 + change / 200) }} />
          </div>
          <div className="text-sm">
            <p className="text-ink-4">Бастапқы масса</p><p className="font-semibold text-ink">{m0.toFixed(2)} г</p>
            <p className="mt-2 text-ink-4">Соңғы масса</p><p className="font-semibold text-ink">{m1.toFixed(2)} г</p>
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="Сахароза концентрациясы" value={m} min={0} max={1} step={0.1} unit=" М" onChange={(v) => setM(round(v, 1))} />
          <Slider label="Уақыт" value={minutes} min={5} max={60} step={5} unit=" мин" onChange={setMinutes} />
          <Readout label="Массаның өзгерісі" value={`${change > 0 ? "+" : ""}${change}%`} color={change > 0.5 ? "#20C997" : change < -0.5 ? "#F87171" : "#35C6E8"} />
          <p className="text-sm text-ink-2">{stateText}</p>
          <RecordButton onClick={() => setRows([...rows, { molarity: m, minutes, m0: m0.toFixed(2), m1: m1.toFixed(2), change }])} />
        </div>
      </div>
    </LabShell>
  );
}

// ─── 5. Фермент ──────────────────────────────────────────────────
export function EnzymeLab({ lab }: { lab: LabMeta }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [enzyme, setEnzyme] = useState<EnzymeId>("catalase");
  const [t, setT] = useState(37);
  const [pH, setPH] = useState(7);
  const [axis, setAxis] = useState<"temp" | "pH">("temp");
  const act = enzymeActivity(enzyme, t, pH);
  const e = ENZYMES[enzyme];
  return (
    <LabShell lab={lab} rows={rows} setRows={setRows}
      columns={[{ key: "enzyme", label: "Фермент" }, { key: "temp", label: "T, °C" }, { key: "pH", label: "pH" }, { key: "activity", label: "Белсенділік, %" }]}
      chart={{ x: axis, xLabel: axis === "temp" ? "Температура, °C" : "pH", y: [{ key: "activity", label: "Белсенділік, %" }], yLabel: "Белсенділік" }}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <label className="block text-sm text-ink-2">Фермент
            <Select value={enzyme} onChange={(ev) => { setEnzyme(ev.target.value as EnzymeId); setRows([]); }} className="mt-1">
              {(Object.keys(ENZYMES) as EnzymeId[]).map((k) => <option key={k} value={k}>{ENZYMES[k].name}</option>)}
            </Select>
          </label>
          <p className="text-sm text-ink-3">{e.substrate} → {e.product}</p>
          <div className="rounded-2xl bg-bg2 p-4">
            <p className="mb-2 text-xs text-ink-4">Өнім түзілу қарқыны</p>
            <div className="h-4 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet to-cyan transition-all" style={{ width: `${act}%` }} /></div>
            <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">{act}%</p>
            {t >= 55 && <p className="text-sm text-red-300">Жоғары температура ақуыздың құрылымын бұзды — денатурация.</p>}
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="Температура" value={t} min={0} max={80} unit=" °C" onChange={setT} />
          <Slider label="pH" value={pH} min={1} max={12} step={0.5} onChange={setPH} />
          <div>
            <p className="mb-1 text-sm text-ink-2">Графиктің x осі (тек бір айнымалыны өзгертіңіз)</p>
            <div className="flex gap-2">
              {(["temp", "pH"] as const).map((a) => <button key={a} onClick={() => setAxis(a)} className={cn("flex-1 rounded-lg border px-3 py-1.5 text-sm", axis === a ? "border-cyan bg-cyan/15 text-ink" : "border-line text-ink-3")}>{a === "temp" ? "Температура" : "pH"}</button>)}
            </div>
          </div>
          <RecordButton onClick={() => setRows([...rows, { enzyme: e.name, temp: t, pH, activity: act }])} />
          <p className="text-xs text-ink-4">Ферментті ауыстырғанда кесте тазаланады — әр фермент жеке зерттеледі.</p>
        </div>
      </div>
    </LabShell>
  );
}

// ─── 6. Жүрек соғу жиілігі ───────────────────────────────────────
const STAGES: ActivityLevel[] = ["rest", "walk", "jog", "run", "recovery"];
export function HeartRateLab({ lab }: { lab: LabMeta }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [age, setAge] = useState(14);
  const [fitness, setFitness] = useState<"low" | "mid" | "high">("mid");
  const [act, setAct] = useState<ActivityLevel>("rest");
  const hr = heartRate(act, age, fitness);
  const br = breathingRate(act);
  return (
    <LabShell lab={lab} rows={rows} setRows={setRows} minRows={4}
      columns={[{ key: "stage", label: "Кезең" }, { key: "activity", label: "Жүктеме" }, { key: "pulse", label: "Пульс, рет/мин" }, { key: "breath", label: "Тыныс, рет/мин" }]}
      chart={{ x: "stage", xLabel: "Кезең (1 — тыныштық … 5 — қалпына келу)", y: [{ key: "pulse", label: "Пульс" }, { key: "breath", label: "Тыныс алу" }], yLabel: "Жиілік, рет/мин" }}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-2xl bg-bg2 p-6">
          <div className="relative grid h-36 w-36 place-items-center">
            <span className="absolute inset-0 animate-pulseRing rounded-full border-2 border-red-400" style={{ animationDuration: `${60 / hr}s` }} />
            <span className="text-6xl" style={{ animation: `pulseRing ${60 / hr}s ease-out infinite reverse` }}>❤️</span>
          </div>
          <p className="mt-3 font-display text-4xl font-bold text-ink tabular-nums">{hr}</p>
          <p className="text-sm text-ink-3">рет/мин · тыныс {br} рет/мин</p>
          <p className="mt-1 text-xs text-ink-4">Максималды пульс ≈ 220 − {age} = {220 - age}</p>
        </div>
        <div className="space-y-4">
          <Slider label="Жасы" value={age} min={11} max={18} unit=" жас" onChange={setAge} />
          <div>
            <p className="mb-1 text-sm text-ink-2">Дайындық деңгейі</p>
            <div className="grid grid-cols-3 gap-2">
              {([["low", "Төмен"], ["mid", "Орташа"], ["high", "Жоғары"]] as const).map(([k, l]) => (
                <button key={k} onClick={() => setFitness(k)} className={cn("rounded-lg border px-2 py-1.5 text-sm", fitness === k ? "border-cyan bg-cyan/15 text-ink" : "border-line text-ink-3")}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm text-ink-2">Жүктеме</p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {STAGES.map((s) => (
                <button key={s} onClick={() => setAct(s)} className={cn("rounded-lg border px-2 py-1.5 text-left text-sm", act === s ? "border-red-400 bg-red-400/10 text-ink" : "border-line text-ink-3")}>{ACTIVITY_LABEL[s]}</button>
              ))}
            </div>
          </div>
          <RecordButton onClick={() => setRows([...rows, { stage: STAGES.indexOf(act) + 1, activity: ACTIVITY_LABEL[act], pulse: hr, breath: br }])} />
        </div>
      </div>
    </LabShell>
  );
}

// ─── 7. Ашытқы тынысы ────────────────────────────────────────────
export function RespirationLab({ lab }: { lab: LabMeta }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [t, setT] = useState(30);
  const [g, setG] = useState(5);
  const [min, setMin] = useState(20);
  const co2 = yeastCO2(t, g, min);
  const balloon = Math.min(1, co2 / 120);
  return (
    <LabShell lab={lab} rows={rows} setRows={setRows}
      columns={[{ key: "temp", label: "T, °C" }, { key: "glucose", label: "Глюкоза, %" }, { key: "minutes", label: "Уақыт, мин" }, { key: "co2", label: "CO₂, мл" }]}
      chart={{ x: "temp", xLabel: "Температура, °C", y: [{ key: "co2", label: "CO₂, мл" }], yLabel: "CO₂" }}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex h-72 flex-col items-center justify-end rounded-2xl bg-bg2 p-4">
          <div className="rounded-full bg-amber-400/80 transition-all duration-500" style={{ width: 30 + balloon * 110, height: 34 + balloon * 120 }} />
          <div className="h-6 w-6 bg-amber-500/70" />
          <div className="relative h-28 w-28 rounded-b-[40px] rounded-t-lg border-2 border-white/30 bg-amber-100/10">
            <div className="absolute inset-x-1 bottom-1 h-16 rounded-b-[36px] bg-amber-200/30" />
          </div>
          <p className="mt-2 text-xs text-ink-4">C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂</p>
        </div>
        <div className="space-y-4">
          <Slider label="Температура" value={t} min={0} max={70} unit=" °C" onChange={setT} />
          <Slider label="Глюкоза" value={g} min={0} max={20} unit=" %" onChange={setG} />
          <Slider label="Уақыт" value={min} min={0} max={40} step={5} unit=" мин" onChange={setMin} />
          <Readout label="Бөлінген CO₂" value={`${co2} мл`} color="#35C6E8" />
          {t >= 55 && <p className="text-sm text-red-300">Ашытқы жасушалары жоғары температурада тіршілігін жойды.</p>}
          <RecordButton onClick={() => setRows([...rows, { temp: t, glucose: g, minutes: min, co2 }])} />
        </div>
      </div>
    </LabShell>
  );
}

export const LAB_COMPONENTS: Record<string, (p: { lab: LabMeta }) => React.JSX.Element> = {
  microscope: MicroscopeLab,
  "cell-structure": CellStructureLab,
  photosynthesis: PhotosynthesisLab,
  osmosis: OsmosisLab,
  enzyme: EnzymeLab,
  "heart-rate": HeartRateLab,
  respiration: RespirationLab,
};
