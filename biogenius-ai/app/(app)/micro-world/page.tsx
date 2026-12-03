"use client";
import { useState } from "react";
import { Microscope, MousePointerClick } from "lucide-react";
import { MICRO_TABS, PART_INFO } from "@/data/micro";
import { cn } from "@/lib/utils";
import { Card, PageHeader } from "@/components/ui";
import { AnimalCell, Bacterium, Fungi, Neuron, PlantCell, Protists, Tissues, Virus, type FigureProps } from "@/components/figures";

const COMP: Record<string, (p: FigureProps) => React.JSX.Element> = {
  "animal-cell": AnimalCell, "plant-cell": PlantCell, bacterium: Bacterium, virus: Virus, protists: Protists, fungi: Fungi, tissues: Tissues, neuron: Neuron,
};

export default function MicroWorldPage() {
  const [tab, setTab] = useState(MICRO_TABS[0].id);
  const [active, setActive] = useState<string | null>(null);
  const [seen, setSeen] = useState<Record<string, string[]>>({});
  const t = MICRO_TABS.find((x) => x.id === tab)!;
  const info = PART_INFO[t.figure] ?? {};
  const F = COMP[t.figure];
  const found = seen[tab] ?? [];
  const pick = (id: string) => {
    setActive(id);
    if (!found.includes(id)) setSeen({ ...seen, [tab]: [...found, id] });
  };

  return (
    <div>
      <PageHeader title="MICRO WORLD" subtitle="Микроскопиялық әлем: жасушалар, бактериялар, вирустар, қарапайымдар, саңырауқұлақтар және ұлпалар" icon={<Microscope className="h-7 w-7" />} color="#35C6E8" />
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {MICRO_TABS.map((m) => (
          <button key={m.id} onClick={() => { setTab(m.id); setActive(null); }} className={cn("shrink-0 rounded-xl border px-4 py-2 text-sm transition", tab === m.id ? "border-cyan bg-cyan/15 text-ink" : "border-line text-ink-3 hover:text-ink")}>
            {m.title}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card>
          <div className="mx-auto max-w-xl rounded-2xl bg-bg2 p-4">
            <F active={active} onPart={pick} found={found} className="w-full" />
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-4"><MousePointerClick className="h-3.5 w-3.5" /> Бөліктерді басып зерттеңіз · {found.length} / {Object.keys(info).length}</p>
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="font-display text-xl font-semibold text-ink">{t.title}</h2>
            <p className="mt-1 text-sm text-ink-2">{t.info}</p>
          </Card>
          <Card>
            {active && info[active] ? (
              <>
                <p className="text-xs text-ink-4">Таңдалған бөлік</p>
                <h3 className="font-display text-lg font-semibold text-cyan">{info[active].name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{info[active].text}</p>
              </>
            ) : <p className="text-sm text-ink-3">Сызбадағы бөлікті немесе төмендегі атауды басыңыз.</p>}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {Object.entries(info).map(([id, p]) => (
                <button key={id} onClick={() => pick(id)} className={cn("rounded-lg border px-2 py-1 text-xs", active === id ? "border-cyan text-ink" : found.includes(id) ? "border-brand/40 text-brand" : "border-line text-ink-3")}>{p.name}</button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
